import {useLayoutEffect,useRef,useState} from 'react'
import {Accessibility,ChevronLeft,ChevronRight,Copyright,FileText,ShieldCheck,Trash2} from 'lucide-react'
import {basePath} from '../game/build'
import {reconnectGraceMs} from '../game/model'
import {Modal} from './modal'
import {bindDeleteKeyboard} from './home-keyboard'

const topics=[
 {name:'Privacy Policy',hint:'What the game saves and why',Icon:ShieldCheck},
 {name:'Terms of Use',hint:'Playing and sharing rooms',Icon:FileText},
 {name:'Copyright & Credits',hint:'Game, artwork and licenses',Icon:Copyright},
 {name:'Delete My Data',hint:'Permanently erase this guest profile',Icon:Trash2},
 {name:'Accessibility',hint:'Motion, sound and keyboard controls',Icon:Accessibility},
] as const
type Topic=typeof topics[number]['name']

function Details({topic}:{topic:Topic}){
 switch(topic){
  case 'Privacy Policy':return <>
   <p>Updated December 28, 2026 · Puppy Panic by DinyoFifty</p>
   <h3>Before you play</h3>
   <p>You can browse the home page and rules without creating a guest profile. Your nickname stays in the form until you submit it. Opening an invite or entering a complete room code checks which seats are available.</p>
   <p>Your browser can save choices like sound, motion and a favorite pup. When you ask to create, join, watch or recover a room, the game uses a guest key to recognize this browser. When you return, it checks for saved games, preferences and stats.</p>
   <h3>Who sees what</h3>
   <p>GitHub Pages serves this site and logs IP addresses for security. Cloudflare runs the game server and stores guest profiles, settings, room activity, results and optional card feedback. These records let you play, reconnect and review rounds.</p>
   <p>Players and spectators can see nicknames, pups and shared game activity. Others in your match can see card ratings without guest IDs. Anyone with a room code or link can watch a match or join an open lobby.</p>
   <p>The game has no ads and does not sell player data. It uses hashed IP addresses and guest identifiers to limit abuse. If enabled, error reports use predefined events and build details and may appear in GitHub issues.</p>
   <h3>Why we use data</h3>
   <p>Where the GDPR applies, we use the data needed to provide the game and seat recovery you request under the Terms of Use. We rely on our legitimate interests in preventing abuse and keeping the game reliable for rate limits and error checks.</p>
   <h3>How long data stays</h3>
   <p>A running game closes {reconnectGraceMs/60000} minutes after the last human player disconnects. An idle lobby lasts 2 hours, a saved pause 24 hours and a finished round 48 hours.</p>
   <p>Guest profiles, preferences, results, stats and feedback have no automatic expiry. Your browser keeps keys, settings, setups and cached game data in local or tab storage until removed. Older profiles may use a recovery cookie until migration succeeds.</p>
   <h3>Your choices</h3>
   <p>Use My stats to review results. To erase your guest records and saved seats, choose Delete My Data in About &amp; Legal on the original browser before clearing site data. Clearing your browser alone can leave server records behind.</p>
   <p>Other players keep their results. Shared history and hosting logs may remain. We keep a one-way hash of the retired guest key indefinitely to block old tabs from restoring deleted data.</p>
   <p>Depending on where you live, you may have rights to access, correct, delete, restrict or transfer your data, object to processing or complain to your local data protection authority.</p>
   <div className="creditLinks"><a href="https://github.com/DinyoFifty/PuppyPanic" target="_blank" rel="noopener noreferrer">Puppy Panic on GitHub</a></div>
   <p>Use GitHub for general questions only. Issues are public. Never post personal details, room links, guest keys or recovery codes.</p>
  </>
  case 'Terms of Use':return <>
   <p>Updated December 28, 2026 · Puppy Panic is a free, independent fan game.</p>
   <h3>Play fairly</h3>
   <p>Keep personal information out of nicknames and setup titles. Offensive or hateful names, harassment, threats and impersonation are prohibited.</p>
   <p>Don’t cheat, exploit bugs, access another player’s hand or seat without permission, bypass room controls or disrupt the service. Hosts may remove players for abuse or disruption.</p>
   <h3>Protect your room</h3>
   <p>Share invites only with people you trust. Anyone with the code can watch a match. Keep your private recovery code to yourself. Hosts should verify who is asking before approving a seat transfer. Approval gives the new player control of the seat and access to its hand.</p>
   <p>If you disconnect, a bot may take over and another player may become host.</p>
   <h3>Saved games</h3>
   <p>Your browser is your guest login. Clearing site data or closing a private window can cost you access. Delete your profile here before clearing storage if you also want to remove server records.</p>
   <p>Rooms expire and the service may change or go offline. Playing does not grant permission to redistribute the game or its artwork.</p>
  </>
  case 'Copyright & Credits':return <>
   <h3>Puppy Panic</h3>
   <p>© 2026 DinyoFifty and contributors. All rights reserved in the original code and documentation.</p>
   <p>This independent fan game has no sponsorship or endorsement from the original publisher. The original game’s trademarks, text and artwork belong to their respective rights holders.</p>
   <p>The creators supplied the dog artwork and used AI tools for additional illustrations. Sound effects were made with OpenAI Sound and edited for the game.</p>
   <h3>Licenses</h3>
   <div className="creditLinks">{[
    ['Lilita One','fonts/Lilita-OFL.txt'],['Nunito','fonts/Nunito-OFL.txt'],
    ['React Bits ClickSpark','licenses/react-bits.txt'],['Lucide icons','licenses/lucide.txt'],['qrcode.react','licenses/qrcode.react.txt'],
   ].map(([name,path])=><a key={path} href={basePath+path} target="_blank" rel="noopener noreferrer">{name}</a>)}</div>
  </>
  case 'Accessibility':return <>
   <h3>Motion and sound</h3>
   <p>Open Settings on Home to turn off card or interface animation separately. Visual Effects controls both. The game also follows your device’s reduced motion setting.</p>
   <p>Adjust the volume or turn off custom sounds in Settings. The speaker button mutes or restores sound.</p>
   <h3>Controls</h3>
   <p>Use Tab or Shift + Tab to move between controls, Enter or Space to activate buttons and Escape to close optional dialogs.</p>
   <p>With automatic sorting off, focus a card and press Alt + Left or Right Arrow to move it. On touch screens, hold and drag. Find card tips and automatic sorting in Match preferences.</p>
  </>
  default:return null
 }
}

export function About({close,erase,visitor=false}:{close:()=>void;erase:()=>Promise<boolean>;visitor?:boolean}){
 const [topic,select]=useState<Topic>()
 const [answer,type]=useState('')
 const [status,report]=useState<'ready'|'working'|'failed'|'pending'>('ready')
 const busy=status==='working'
 const lock=useRef(false)
 const body=useRef<HTMLDivElement>(null)
 const previous=useRef<Topic>(undefined)
 useLayoutEffect(()=>{
  const el=body.current
  if(!el)return
  const last=previous.current
  previous.current=topic
  if(topic){
   const box=el.closest<HTMLElement>('.modal')!
   box.scrollTop=0
   box.focus({preventScroll:true})
   const field=el.querySelector<HTMLInputElement>('#eraseConfirm')
   if(field)return bindDeleteKeyboard(box,field)
  }else if(last)el.querySelectorAll('button')[topics.findIndex(t=>t.name===last)]?.focus()
 },[topic])
 function back(){
  if(lock.current)return
  select(undefined);type('');report('ready')
 }
 async function confirm(){
  if(lock.current||answer.trim().toUpperCase()!=='DELETE')return
  lock.current=true
  report('working')
  try{
   if(!await erase())report('pending')
  }catch{report('failed')}
  finally{lock.current=false}
 }
 return <Modal title={topic??'About & Legal'} collapseTitle={topic!=='Delete My Data'} close={busy?undefined:close}>
  <div ref={body} className="aboutPanel">
   {!topic?<div className="aboutList">{topics.map(({name,hint,Icon})=>
    <button key={name} aria-label={name} className={Icon===Trash2?'eraseRow':''} onClick={()=>select(name)}>
     <Icon aria-hidden="true"/><span>{name}<small>{hint}</small></span><ChevronRight aria-hidden="true"/>
    </button>)}</div>:<>
    <button className="aboutBack" onClick={back} disabled={busy}><ChevronLeft size={18}/>About &amp; Legal</button>
    {topic==='Delete My Data'&&visitor?<p>No guest profile was found in this tab. If you played in another browser, open Delete My Data there. You can clear local preferences in your browser’s site settings.</p>:topic==='Delete My Data'?<div className="erasePanel">
     <div id="eraseNotice">
      <h3>This cannot be undone.</h3>
      <p>Delete this browser’s guest profile, preferences, setups, stats, round history, feedback and saved seats. You’ll lose access in other tabs too.</p>
      <p>Solo rooms close. In shared games a bot takes over your seat. Other players keep their own results and may have already seen your nickname.</p>
      <p>Hosting logs, prior shared history and a one-way record that blocks your old guest key may remain.</p>
     </div>
     <label htmlFor="eraseConfirm">Type DELETE to confirm</label>
     <input id="eraseConfirm" aria-describedby="eraseNotice" enterKeyHint="done" autoCapitalize="characters" autoComplete="off" autoCorrect="off" spellCheck={false} maxLength={12}
      value={answer} onChange={e=>type(e.target.value)} disabled={busy}
      onKeyDown={e=>{if(e.key==='Enter'&&!e.nativeEvent.isComposing){e.preventDefault();e.currentTarget.blur()}}}/>
     {status==='failed'&&<p role="alert">Couldn’t confirm deletion. Check your connection and try again. This browser still has your data.</p>}
     {status==='pending'&&<p role="status">Room cleanup is still in progress. Try again to confirm completion.</p>}
     <div className="eraseActions">
      <button className="big plain" onClick={back} disabled={busy}>Cancel</button>
      <button className="big eraseConfirm" disabled={busy||answer.trim().toUpperCase()!=='DELETE'} onClick={confirm}>
       {busy?'Deleting…':status==='ready'?'Delete permanently':'Try again'}
      </button>
     </div>
    </div>:<Details topic={topic}/>}
   </>}
  </div>
 </Modal>
}
