'use client'
import {useLayoutEffect,useRef} from 'react'
import type {Cue,View} from '../game/model'
import {Back} from './ui'

// Only resolved, public actions drive the backs. A play cue can still be
// Noped, be part of a combo, or have been discarded without taking effect.
export function deckAction(fresh:Cue[]){
 const action=fresh.findLast(c=>c.kind==='shuffle'||c.kind==='deck')
 if(action)return action.kind==='shuffle'?action.k==='puptomic'?'blast':'shuffle':action.k
 const move=fresh.findLast(c=>c.kind==='move'&&(c.to==='pile'||c.from==='pile'))
 if(move?.to==='pile')return move.from==='discard'?'recover':'return'
}

// Percentages are relative to a single card, so the same paths fit both
// the spectator pile and the compact phone table. Never move the hit area.
export function animateDeck(layer:HTMLElement,action:ReturnType<typeof deckAction>,pile:number,tier?:number,movement=true,uiMotion=true){
 if(!action||!pile)return
 const speed=tier===3 ? .32 : tier ? .75 : 1
 // Leave room for the tilted corners along the left edge of narrow phones.
 const reach=layer.clientWidth<100 ? .58 : 1
 const pose=(x=0,y=0,angle=0,scale=1,tilt=0)=>
  'perspective(500px) translate3d('+x*reach+'%,'+y*reach+'%,0) rotate('+angle*reach+'deg) rotateX('+tilt+'deg) scale('+scale+')'
 const animations:Animation[]=[]
 const cancel=()=>animations.forEach(a=>a.cancel())
 const run=(target:number|Element,duration:number,frames:Keyframe[],delay=0)=>{
  const el=typeof target==='number'?layer.children[target]:target
  animations.push(el.animate(frames,{duration:duration*speed,delay:delay*speed,easing:'ease-in-out'}))
 }
 const rest={transform:pose(),opacity:1}
 const end={transform:pose(),opacity:0}
 const count=Math.min(pile,4)
 // The blast ring is independent of the moving packets.
 if(action==='blast'&&uiMotion){
  run(layer.lastElementChild!,320,[{opacity:0,transform:'scale(.65)'},{opacity:1,offset:.25},
   {opacity:0,transform:'scale(1.22)'}],movement?580:0)
 }
 if(!movement)return cancel
 switch(action){
  case 'shuffle':case 'blast':{
   // The two packets open together, then alternating backs riffle home.
   const blast=action==='blast'
   for(let i=0;i<count;i++){
    const side=i%2?1:-1
    const spread=i<2?30:22
    run(i,blast?460:540,[
     rest,
     {transform:pose(side*spread,-5-i*2,side*13,1.02,-9),offset:.32},
     {transform:pose(side*spread,-9-i*2,side*9,1.03,9),offset:.44+i*.09},
     {...rest,offset:.68+i*.09},end
    ])
   }
   if(blast){
    run(0,340,[rest,{transform:pose(0,-20,-6,1.06),offset:.35},
     {transform:pose(0,3,2,.97),offset:.72},end],460)
   }
   break
  }
  case 'flip4':{
   // Rotate a back away and land the actual public top, including when
   // the card turns face down. A stationary back fills the pile below.
   const surface=layer.previousElementSibling
   const top=surface?.matches('button')?surface.firstElementChild:surface
   run(0,480,[rest,{...rest,offset:.94},end])
   run(1,240,[rest,{transform:pose(0,-9,3,1.04,90),opacity:0}])
   if(top){
    run(layer,480,[{zIndex:-1},{zIndex:-1}])
    run(top,480,[{transform:pose(0,-9,3,1.04,-90),opacity:0},
     {transform:pose(0,-9,3,1.04,-90),opacity:1,offset:.5},rest])
   }
   break
  }
  case 'swap':
   for(const side of [-1,1]){
    run(side===1?1:0,490,[rest,{transform:pose(side*34,side*7,side*12),offset:.34},
     {transform:pose(side*28,-side*10,-side*6),offset:.64},rest,end])
   }
   break
  case 'bottom':case 'heck':
   run(layer,400,[{zIndex:-1},{zIndex:-1}])
   run(0,400,[{transform:pose(0,4),opacity:0},{transform:pose(-22,11,-7),opacity:1},
    {transform:pose(-28,-7,-13),opacity:1},end])
   break
  case 'see':case 'see5':case 'peekOne':case 'dig':
  case 'alter':case 'alter5':case 'alterNow':case 'share':{
   const order=['alter','alter5','alterNow','share'].includes(action)
   const n=Math.min(pile,action==='peekOne'?1:action==='dig'?2:action.endsWith('5')?5:3)
   for(let i=0;i<n;i++){
    const angle=n===1?-.4:2*i/(n-1)-1
    const fan=pose(angle*21,-13+Math.abs(angle)*4,angle*15)
    run(i,order?510:390,[rest,{transform:fan,offset:.32},
     {transform:order?pose(-angle*19,-10,angle*-10):fan,offset:.68},rest,end],i*24)
   }
   break
  }
  case 'recover':case 'return':
   // The flight already carries the returning card. Lift the pack to
   // receive it without indicating the chosen slot.
   const lift=action==='recover'?pose(-12,-8,-8):pose(7,-6,5)
   run(0,270,[rest,{transform:lift,offset:.48},end],180)
   break
 }
 return cancel
}

export function DeckMotion({r,paused,movement,uiMotion}:{r:View;paused:boolean;movement:boolean;uiMotion:boolean}){
 const layer=useRef<HTMLSpanElement>(null)
 const seen=useRef(r.cues?.at(-1)?.seq??0)
 const stop=useRef<(()=>void)|undefined>(undefined)
 useLayoutEffect(()=>{
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const cancel=()=>{stop.current?.();stop.current=undefined}
  reduced.addEventListener?.('change',cancel)
  document.addEventListener('visibilitychange',cancel)
  return ()=>{
   cancel()
   reduced.removeEventListener?.('change',cancel)
   document.removeEventListener('visibilitychange',cancel)
  }
 },[paused,r.botTier,movement,uiMotion])
 useLayoutEffect(()=>{
  const node=layer.current!
  const fresh=r.cues?.filter(c=>c.seq>seen.current)??[]
  if(!fresh.length)return
  seen.current=fresh.at(-1)!.seq
  if(!fresh.some(c=>c.to==='pile'||c.from==='pile'))return
  stop.current?.()
  stop.current=undefined
  if(paused||document.hidden||!node.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const action=deckAction(fresh)
  if(movement||action==='blast')stop.current=animateDeck(node,action,r.pile,r.botTier,movement,uiMotion)
 },[r,paused,movement,uiMotion])
 return <span ref={layer} className="deckMotion" aria-hidden="true">
  {movement&&[0,1,2,3,4].map(i=><Back key={i}/>)}
  {uiMotion&&<span className="deckImpact"/>}
 </span>
}
