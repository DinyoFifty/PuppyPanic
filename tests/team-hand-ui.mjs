import assert from 'node:assert/strict'
import {test} from 'node:test'
import {act,createElement} from 'react'
import {createRoot} from 'react-dom/client'
import {renderToStaticMarkup} from 'react-dom/server'
import {tsImport} from 'tsx/esm/api'
import {editOrder,finishOrder,moveSlot,orderStatus} from '../app/hand-order.ts'
import {packList} from '../game/model.ts'
import {bindHandDrag} from '../app/hand-drag.ts'

const {Board}=await tsImport('../app/play.tsx',import.meta.url)
const {useHandOrder}=await tsImport('../app/use-hand-order.ts',import.meta.url)
const hand=[{id:'a',k:'defuse'},{id:'b',k:'skip'},{id:'c',k:'attack'}]
const dealt=hand.map(c=>c.id)
const moved=moveSlot(dealt,0,2)
const sortedIds=['c','a','b']

function board(layout,layoutVersion,sorted){
 const player={id:'me',name:'Pup',dog:0,bot:false,dead:false,marks:[],count:3}
 const r={phase:'play',host:'me',me:'me',match:'round',active:'other',first:'me',
  players:[player,{...player,id:'other',dog:1,name:'Teammate'}],packs:packList,revive:true,
  balanced:true,hand,legal:hand.map(()=>false),steals:[],log:[],direction:1,debt:1,untimed:true,
  turn:6,pile:20,discard:3,top:'skip',godFree:true,layout,layoutVersion}
 const html=renderToStaticMarkup(createElement(Board,{r,sorted}))
 return {ids:[...html.matchAll(/data-card-id="(\w+)"/g)].map(m=>m[1]),html}
}

test('Teammates see the same order off turn regardless of personal sort preferences, including revision zero',()=>{
 for(const sorted of [false,true]){
  const {ids,html}=board(moved,0,sorted)
  assert.deepEqual(ids,moved)
  assert.match(html,/Sort hand/)
  assert.match(html,/Reset order/)
  const reset=board(dealt,1,sorted)
  assert.deepEqual(reset.ids,dealt)
  assert.doesNotMatch(reset.html,/Reset order/)
 }
 assert.deepEqual(board(moved,undefined,true).ids,sortedIds)
 assert.deepEqual(board(moved,undefined,false).ids,moved)
})

test('Rapid drags wait for the exact acknowledged order and never overwrite a different teammate edit',()=>{
 const first=editOrder(moved,0,undefined,dealt)
 assert.equal(orderStatus(first,0,dealt),'ready')
 const second=editOrder(moveSlot(moved,1,0),0,first,dealt)
 assert.equal(orderStatus(second,0,dealt),'waiting')
 const next=finishOrder(first,second,true)
 assert.equal(orderStatus(next,1,moved),'ready')
 assert.equal(next.layoutVersion,1)
 assert.equal(orderStatus(next,1,sortedIds),undefined)
 assert.equal(orderStatus(next,2,moved),undefined)
 assert.equal(orderStatus(next,1,[...moved,'d']),undefined)
 assert.equal(finishOrder(first,second,false),undefined)
 assert.equal(finishOrder(first,first,true),undefined)
})

test('A pending solo layout cannot enter a team or roll back a newer shared order',()=>{
 const solo=editOrder(moved,undefined,undefined,dealt)
 assert.equal(orderStatus(solo,0,dealt),undefined)
 const reset=editOrder([],3,solo,dealt)
 assert.equal(orderStatus(reset,undefined,undefined),undefined)
 assert.equal(orderStatus(reset,3,moved),'ready')
 const follow=editOrder(sortedIds,3,reset,dealt)
 assert.equal(orderStatus(follow,4,dealt),'ready')
 assert.equal(orderStatus(follow,4,moved),undefined)
 const independent=editOrder(moved,4,reset,dealt)
 assert.deepEqual(finishOrder(reset,independent,false),independent)
 assert.equal(orderStatus(independent,4,sortedIds),'ready')
})

test('A same-tab rejoin releases the shared hand before an old request returns',async t=>{
 // Mount just the hook. No hand tiles, geometry or animation frames are needed.
 const noop=()=>{},window={HTMLIFrameElement:class{}}
 const doc={defaultView:window,addEventListener:noop}
 const env={window,IS_REACT_ACT_ENVIRONMENT:true,requestAnimationFrame:()=>1,cancelAnimationFrame:noop}
 for(const [key,value] of Object.entries(env)){
  const old=Object.getOwnPropertyDescriptor(globalThis,key)
  t.after(()=>{if(old)Object.defineProperty(globalThis,key,old);else delete globalThis[key]})
  globalThis[key]=value
 }
 const root=createRoot({nodeType:1,tagName:'DIV',ownerDocument:doc,addEventListener:noop,removeEventListener:noop})
 const r={hand,players:[],match:'round',me:'me',step:7,leaseEpoch:1,layout:dealt,layoutVersion:0}
 const requests=[]
 let editor
 const send=cmd=>new Promise(resolve=>requests.push({cmd,resolve}))
 function Hand({session}){
  editor=useHandOrder(r,false,noop,send,false,false,false,noop,session)
  return null
 }
 const render=session=>act(async()=>root.render(createElement(Hand,{session})))
 const move=i=>act(async()=>editor.onKey({altKey:true,key:'ArrowRight',preventDefault:noop,target:{closest:()=>({})}},i))
 try{
  await render(0)
  await move(0)
  await render(0)
  assert.deepEqual(editor.indices,[1,0,2])
  await render(1)
  assert.deepEqual(editor.indices,[0,1,2])
  await move(1)
  assert.equal(requests.length,2)
  assert.deepEqual(requests[1].cmd.layout,['a','c','b'])
  assert.equal(requests[1].cmd.layoutVersion,0)
  await act(async()=>requests[0].resolve(undefined))
  assert.deepEqual(editor.indices,[0,2,1])
  assert.equal(requests.length,2)
  r.layout=requests[1].cmd.layout
  r.layoutVersion++
  await render(2)
  await act(async()=>requests[1].resolve(undefined))
  assert.deepEqual(editor.indices,[0,2,1])
 }finally{await act(async()=>root.unmount())}
})

function dragHarness(t){
 let now=0,frame,scrolled=0,reads=0
 t.mock.method(performance,'now',()=>now)
 class Tile extends EventTarget{
  isConnected=true
  classes=new Set()
  classList={toggle(){},add:c=>this.classes.add(c),remove:(...names)=>names.forEach(c=>this.classes.delete(c))}
  dataset={}
  style={removeProperty(){}}
  children=[]
  offsetLeft=0
  offsetWidth=80
  offsetHeight=120
  offsetTop=60
  closest(q){return q==='.inhand'?this:null}
  querySelector(q){return q==='.face'?this:null}
  setAttribute(){}
  appendChild(){}
  remove(){}
  getBoundingClientRect(){reads++;return {left:0,top:0,width:360,height:3000,bottom:3000}}
 }
 const win=Object.assign(new EventTarget(),{setTimeout,clearTimeout,matchMedia:()=>({matches:false}),scrollBy:(_,y)=>{scrolled+=y}})
 const env={innerHeight:844,Element:Tile,document:Object.assign(new EventTarget(),{createElement:()=>new Tile()}),
  window:win,requestAnimationFrame:fn=>{frame=fn;return 1},cancelAnimationFrame:()=>{frame=undefined}}
 for(const [key,value] of Object.entries(env)){
  const original=Object.getOwnPropertyDescriptor(globalThis,key)
  t.after(()=>{if(original)Object.defineProperty(globalThis,key,original);else delete globalThis[key]})
  globalThis[key]=value
 }
 const render=ms=>{now+=ms;const paint=frame;frame=undefined;paint?.(now)}
 return {Tile,win,render,get reads(){return reads},get scrolled(){return scrolled},get frame(){return frame},reset(){reads=scrolled=0}}
}

test('Touch reorder lifts at 180 ms, while taps and early swipes remain native',t=>{
 t.mock.timers.enable({apis:['setTimeout']})
 const harness=dragHarness(t)
 const {Tile}=harness
 const rack=new Tile(),other=new Tile(),moves=[]
 const modes=[]
 const listen=rack.addEventListener.bind(rack)
 rack.addEventListener=(name,fn,options)=>{
  if(name==='touchmove'||name==='touchend')modes.push(options.passive)
  listen(name,fn,options)
 }
 other.offsetLeft=100
 rack.querySelectorAll=()=>[rack,other]
 const drag=bindHandDrag(rack,(...move)=>moves.push(move),()=>{},()=>{})
 function touch(kind,x=40,y=120){
  const finger={identifier:1,clientX:x,clientY:y}
  return rack.dispatchEvent(Object.assign(new Event('touch'+kind,{cancelable:true}),
   {touches:kind==='end'?[]:[finger],changedTouches:[finger]}))
 }
 try{
  touch('start')
  t.mock.timers.tick(120)
  assert(touch('end'))
  touch('start')
  t.mock.timers.tick(100)
  assert(touch('move',40,132))
  t.mock.timers.tick(180)
  assert(touch('end'))
  assert.equal(rack.dataset.arranging,undefined)
  touch('start')
  t.mock.timers.tick(179)
  assert.equal(rack.dataset.arranging,undefined)
  assert.equal(harness.reads,0)
  t.mock.timers.tick(1)
  assert(rack.classes.has('handFloat'))
  assert.equal(touch('move',140),false)
  assert.equal(touch('end',140),false)
  assert.deepEqual(moves,[[0,1]])
  assert.deepEqual(modes,[true,true,false,false,true,true])
  rack.querySelectorAll=()=>[rack]
  touch('start')
  t.mock.timers.tick(180)
  assert(rack.dispatchEvent(new Event('contextmenu',{cancelable:true})))
  assert(touch('end'))
 }finally{drag.dispose()}
})

test('A new swipe releases a held card even if the previous touchend was lost',t=>{
 const {Tile,win}=dragHarness(t)
 const rack=new Tile(),other=new Tile()
 rack.querySelectorAll=()=>[rack,other]
 let hold
 win.setTimeout=fn=>{hold=fn;return 1}
 const drag=bindHandDrag(rack,()=>assert.fail('Interrupted drag committed'),()=>{},()=>{})
 const touch=(type,y)=>rack.dispatchEvent(Object.assign(new Event(type,{cancelable:true}),{
  touches:[{identifier:0,clientX:40,clientY:y}]
 }))
 try{
  touch('touchstart',140)
  hold()
  assert.equal(touch('touchmove',125),false)
  touch('touchstart',140)
  assert.equal(touch('touchmove',90),true)
  assert.equal(rack.dataset.arranging,undefined)
  assert(!rack.classes.has('handFloat'))
  const pointer={pointerType:'mouse',pointerId:2,isPrimary:true,buttons:1,button:0,clientX:40,clientY:120}
  rack.dispatchEvent(Object.assign(new Event('pointerdown'),pointer))
  win.dispatchEvent(Object.assign(new Event('pointermove'),pointer,{clientX:60}))
  assert(rack.classes.has('handFloat'))
  touch('touchstart',140)
  assert(!rack.classes.has('handFloat'))
  assert(touch('touchmove',90))
  touch('touchstart',140)
  hold()
  assert(rack.classes.has('handFloat'))
  rack.dispatchEvent(Object.assign(new Event('touchmove'),{touches:[{identifier:0,clientX:160,clientY:80}]}))
  assert(!rack.classes.has('handFloat'),'yield to a noncancelable native pan')
  touch('touchstart',140)
  hold()
  rack.dispatchEvent(Object.assign(new Event('pointerdown'),pointer))
  assert(!rack.classes.has('handFloat'),'a fresh mouse press clears a lost touchend')
 }finally{drag.dispose()}
})

test('A held card sleeps while stationary and scrolls the same distance across refresh rates',t=>{
 const harness=dragHarness(t)
 const {Tile,win,render}=harness
 for(const hz of [60,90,120]){
  const rack=new Tile(),other=new Tile()
  other.offsetLeft=100
  rack.querySelectorAll=()=>[rack,other]
  const drag=bindHandDrag(rack,()=>assert.fail('Canceled drag committed'),()=>{},()=>{})
  const move=y=>win.dispatchEvent(Object.assign(new Event('pointermove'),{pointerId:1,buttons:1,clientX:50,clientY:y}))
  rack.dispatchEvent(Object.assign(new Event('pointerdown'),{pointerType:'mouse',button:0,pointerId:1,isPrimary:true,clientX:50,clientY:110}))
  move(300)
  render(16)
  harness.reset()
  for(let i=0;i<hz;i++)render(1000/hz)
  assert.equal(harness.reads,0)
  move(820);move(840)
  for(let i=0;i<hz;i++)render(1000/hz)
  assert.equal(harness.reads,hz)
  assert.equal(harness.scrolled,840)
  render(1000)
  assert(harness.scrolled<=869)
  drag.dispose()
  assert.equal(harness.frame,undefined)
 }
})

test('A drag leans with movement, commits immediately, then lands only in the expected slot',t=>{
 const {Tile,win,render}=dragHarness(t)
 for(const mode of ['normal','reduced','off','replaced','outside']){
  const rack=new Tile(),other=new Tile(),moves=[]
  other.offsetLeft=100
  const face=new Tile()
  face.cloneNode=()=>assert.fail('A drag must not clone the movie')
  rack.children=[face]
  win.matchMedia=()=>({matches:mode==='reduced'})
  rack.appendChild=()=>assert.fail('A drag must reuse the live card')
  rack.querySelectorAll=()=>[rack,other]
  rack.querySelector=q=>q==='.face'?face:null
  face.getBoundingClientRect=()=>({left:100,top:60,width:80})
  face.animate=(keys,opts)=>({keys,opts})
  rack.animate=()=>({})
  const drag=bindHandDrag(rack,(...move)=>moves.push(move),()=>{},()=>{},()=>mode!=='off')
  const pointer=(name,x)=>(name==='pointerdown'?rack:win).dispatchEvent(Object.assign(new Event(name),
   {pointerType:'mouse',button:0,buttons:1,pointerId:1,isPrimary:true,clientX:x,clientY:110}))
  pointer('pointerdown',50)
  pointer('pointermove',220)
  assert(face.classes.has('handFloat'))
  assert.equal(face.style.width,'80px')
  const decorated=mode!=='off'&&mode!=='reduced'
  assert.match(face.style.transform,decorated?/rotate\(5deg\)/:/rotate\(0deg\)/)
  pointer('pointermove',140)
  render(16)
  assert.match(face.style.transform,decorated?/rotate\(-5deg\)/:/rotate\(0deg\)/)
  pointer('pointerup',mode==='outside'?600:140)
  assert(!face.classes.has('handFloat'))
  assert.deepEqual(moves,mode==='outside'?[]:[[0,1]])
  const animations=drag.land(mode==='replaced'?[rack,other]:[other,rack])
  if(mode==='normal'){
   assert.match(animations[1].keys[0].transform,/translate3d\(-10px,-68px,0\) rotate\(-5deg\)/)
   assert(animations[1].opts.duration<=160)
  }else assert.deepEqual(animations,[])
  assert.deepEqual(drag.land([other,rack]),[])
  drag.dispose()
 }
})

test('Edge auto-scroll respects sticky HUD, reaction tray, visualViewport, and inner scroller padding',t=>{
 const harness=dragHarness(t)
 const {Tile,win,render}=harness
 let tableScrolled=0
 const nav={getBoundingClientRect:()=>({height:123,bottom:123})}
 const tray={height:120,top:620}
 const trayEl={getBoundingClientRect:()=>tray}
 let rackRect={left:0,top:-120,width:360,height:1000,bottom:880}
 const viewport=Object.assign(new EventTarget(),{offsetTop:10,height:740})
 win.visualViewport=viewport
 const oldComputed=Object.getOwnPropertyDescriptor(globalThis,'getComputedStyle')
 t.after(()=>{if(oldComputed)Object.defineProperty(globalThis,'getComputedStyle',oldComputed);else delete globalThis.getComputedStyle})
 globalThis.getComputedStyle=()=>({overflowY:'auto',paddingBottom:'180px'})
 const table=Object.assign(new Tile(),{
  scrollBy:(_,y)=>{
   // Simulate the inner scroller moving the rack up/down.
   rackRect={...rackRect,top:rackRect.top-y,bottom:rackRect.bottom-y}
   tableScrolled+=y
  },
  getBoundingClientRect:()=>({top:0,bottom:960,height:960}),
  querySelector:q=>q==='.nav'?nav:q===':scope > .reactionTray'?trayEl:null
 })
 const rack=new Tile(),other=new Tile()
 other.offsetLeft=100
 rack.closest=q=>q==='.inhand'?rack:q==='main'?table:null
 rack.getBoundingClientRect=()=>rackRect
 rack.querySelectorAll=()=>[rack,other]
 const drag=bindHandDrag(rack,()=>assert.fail('Canceled drag committed'),()=>{},()=>{})
 const move=y=>win.dispatchEvent(Object.assign(new Event('pointermove'),{pointerId:1,buttons:1,clientX:50,clientY:y}))
 try{
  // Start dragging below the HUD and move just beneath it (y=150 > old edge=64).
  rack.dispatchEvent(Object.assign(new Event('pointerdown'),{pointerType:'mouse',button:0,pointerId:1,isPrimary:true,clientX:50,clientY:220}))
  move(150)
  render(16)
  assert(tableScrolled<0,'expected auto-scroll up beneath a 123px sticky HUD')
  // Once the rack clears the HUD (top>=123), auto-scroll stops.
  rackRect={...rackRect,top:123,bottom:1123}
  const settledUp=tableScrolled
  render(16)
  assert.equal(tableScrolled,settledUp,'expected auto-scroll up to stop once rack clears the HUD')
  // Move just above the docked reaction tray (tray.top=620, so y=590 < old innerHeight-64=780).
  move(590)
  render(16)
  assert(tableScrolled>settledUp,'expected auto-scroll down above a sticky reaction tray')
  // Hide tray so Safari inner padding (960-180=780) and visualViewport (10+740=750) govern bottom.
  tray.height=0
  const beforeViewportEdge=tableScrolled
  move(710)
  render(16)
  assert(tableScrolled>beforeViewportEdge,'expected auto-scroll down above visualViewport bottom')
  // Shrink visualViewport without firing window.resize; the listener must reschedule.
  rackRect={...rackRect,top:-300,bottom:700}
  const beforeViewport=tableScrolled
  render(16)
  assert.equal(tableScrolled,beforeViewport)
  viewport.height=640
  viewport.dispatchEvent(new Event('resize'))
  render(16)
  assert(tableScrolled>beforeViewport,'expected visualViewport resize to trigger auto-scroll')
  // When visualViewport expands past innerEnd (960-180=780), Safari bottom padding still bounds scrolling.
  viewport.height=900
  rackRect={...rackRect,top:-200,bottom:810}
  const beforeInnerEnd=tableScrolled
  move(740)
  render(16)
  assert(tableScrolled>beforeInnerEnd,'expected auto-scroll down above inner scroller bottom padding')
 }finally{drag.dispose()}
})

test('Short viewports keep neutral auto-scroll zone without conflicting edges',t=>{
 const harness=dragHarness(t)
 const {Tile,win,render}=harness
 globalThis.innerHeight=100
 const rack=new Tile(),other=new Tile()
 other.offsetLeft=100
 rack.getBoundingClientRect=()=>({left:0,top:-100,width:360,height:600,bottom:500})
 rack.querySelectorAll=()=>[rack,other]
 const drag=bindHandDrag(rack,()=>assert.fail('Canceled drag committed'),()=>{},()=>{})
 const move=y=>win.dispatchEvent(Object.assign(new Event('pointermove'),{pointerId:1,buttons:1,clientX:50,clientY:y}))
 try{
  rack.dispatchEvent(Object.assign(new Event('pointerdown'),{pointerType:'mouse',button:0,pointerId:1,isPrimary:true,clientX:50,clientY:40}))
  // Lift at midpoint (y=50) where fixed edge=64 overlaps (100-64=36 < 64).
  move(50)
  render(16)
  assert.equal(harness.scrolled,0,'expected midpoint of short viewport not to auto-scroll')
  // Inside capped top edge (100/3 = 33.3px), auto-scroll still activates.
  move(20)
  render(16)
  assert(harness.scrolled<0,'expected capped top edge to auto-scroll up')
 }finally{drag.dispose()}
})

test('Secondary mouse button release does not drop an active primary drag',t=>{
 const {Tile,win}=dragHarness(t)
 const rack=new Tile(),other=new Tile(),moves=[]
 other.offsetLeft=100
 rack.querySelectorAll=()=>[rack,other]
 const drag=bindHandDrag(rack,(...move)=>moves.push(move),()=>{},()=>{})
 const pointer=(target,name,props)=>target.dispatchEvent(Object.assign(new Event(name),
  {pointerType:'mouse',pointerId:1,isPrimary:true,button:0,buttons:1,clientX:50,clientY:110,...props}))
 try{
  pointer(rack,'pointerdown')
  pointer(win,'pointermove',{clientX:140})
  assert(rack.classes.has('handFloat'))
  // Releasing right or middle button while left button stays held must keep dragging.
  pointer(win,'pointerup',{button:2,buttons:1,clientX:140})
  assert(rack.classes.has('handFloat'),'secondary pointerup must not end active drag')
  assert.deepEqual(moves,[])
  // Releasing the primary button commits normally.
  pointer(win,'pointerup',{button:0,buttons:0,clientX:140})
  assert(!rack.classes.has('handFloat'))
  assert.deepEqual(moves,[[0,1]])
  // A mouse chord normally sends a move when the primary button releases.
  // If only the final right-button release arrives, still release the card.
  for(const moved of [false,true]){
   pointer(rack,'pointerdown')
   pointer(win,'pointermove',{clientX:140,buttons:3})
   assert(rack.classes.has('handFloat'))
   if(moved)pointer(win,'pointermove',{clientX:140,buttons:2})
   pointer(win,'pointerup',{button:2,buttons:0,clientX:140})
   assert(!rack.classes.has('handFloat'),'no buttons held after releasing the last button')
   assert.deepEqual(moves,[[0,1]])
  }
 }finally{drag.dispose()}
})
