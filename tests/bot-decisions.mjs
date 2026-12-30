import assert from 'node:assert/strict'
import {test} from 'node:test'
import {tick,view} from '../game/engine.ts'
import {known} from '../game/memory.ts'
import {game} from './team-fixture.mjs'

const step=r=>assert(tick(r,r.time+2400))
const faces=p=>p.hand.map(c=>c.k)
function table(n=5){
 const g=game(n,true,false,true)
 const bot=g.r.players[1]
 bot.bot=true
 g.r.active=bot.id
 g.r.direction=1
 return {...g,bot}
}

for(const k of ['dig','heck'])test('A cursed '+k+' choice ignores concealed Streaking Puppy',t=>{
 const {r,bot,give,id,play,act,take}=table()
 r.active=id(0)
 give(0,'curse')
 give(1,k,'dog4')
 r.deck.push(take('streak'))
 if(k==='heck')r.deck.push(take('boom'))
 r.deck.unshift(...['dog5','boom','skip'].map(take))
 r.exposed=[1]
 play(0,[0],id(1))
 act(0,'draw')
 // Pick the same blind action in both rooms. Only two unseen cards differ.
 const roll=bot.hand[0].k===k?0:0xffffffff
 t.mock.method(crypto,'getRandomValues',a=>a.fill(roll))
 const other=structuredClone(r)
 other.deck[other.deck.indexOf('streak')]='dog4'
 other.players[1].hand.find(c=>c.k==='dog4').k='streak'
 const seen=room=>view(room,bot.guest,room.time)
 for(const room of [r,other])step(room)
 assert.deepEqual(seen(other),seen(r))
 assert.equal(seen(r).prompt.kind,k)
 assert.deepEqual(seen(r).hand,[])
 for(const room of [r,other]){
  step(room)
  assert(!faces(room.players[1]).includes('boom'))
  assert.equal(!!room.players[1].cursed,k==='heck')
 }
})

test('The last armed card is not an escape from stacked turns',()=>{
 for(const cards of [['skip','skip'],['reverse']]){
  const {r,bot,give}=table()
  give(1,'bottom',...cards)
  r.attacked=true
  r.debt=2
  r.deck=['up']
  for(const k of cards){
   step(r)
   assert.equal(r.discard.at(-1),k)
   assert(!bot.dead)
  }
  assert.equal(r.debt,1)
  assert.deepEqual(faces(bot),['bottom'])
 }
})

test('Cover both owed turns before gambling on an unseen bottom card (seed 34838)',()=>{
 for(const last of ['boom','skip'])for(const other of ['reverse','plusPlus']){
  const {r,bot,give}=table()
  give(1,'skip','bottom',other)
  r.attacked=true
  r.debt=2
  r.deck=['up','dog4',last]
  step(r)
  if(other==='reverse')step(r)
  assert.deepEqual(faces(bot),['bottom'])
  assert.notEqual(r.active,bot.id)
  assert.equal(bot.draws,0)
 }
})

test('Prefer Raising Heck over digging into an armed second card',()=>{
 const {r,bot,give,take}=table()
 give(1,'dig','heck')
 take('implode')
 r.deck.unshift(take('boom'),'up')
 r.deck.push(take('skip'))
 r.exposed=[0]
 step(r)
 assert.equal(r.queue[0].type,'heck')
 step(r)
 assert(!bot.dead)
 assert.deepEqual(faces(bot),['dig','skip'])
})

test('Dig Deeper compares known draws without looking at hidden positions',()=>{
 for(const [second,visible,claim] of [['up',true,false],['boom',false,false],['skip',false,false],['up',true,true]]){
  const {r,bot,give,id}=table()
  give(1,'dig','zombie')
  r.deck=['boom',second,'dog4']
  if(claim)bot.claim={by:id(0),card:'take'}
  step(r)
  assert.equal(r.queue[0].type,'dig')
  step(r)
  assert(!bot.dead)
  assert.equal(r.deck[0],visible?second:'boom')
  if(claim)assert.equal(r.players[0].dead,true)
 }
})

test('Future and Flip only spend modifiers that reach additional cards, physical boosts first',()=>{
 for(const [action,base] of [['see5',5],['see',3],['alter5',5],['alter',3],['share',3],['flip4',4]]){
  for(let extra=0;extra<=3;extra++){
   const {r,bot,give}=table(8)
   give(1,'plusPlus','plusPlus')
   bot.hand.unshift({k:action,id:crypto.randomUUID()})
   bot.hand.push({k:'god',id:crypto.randomUUID()})
   r.deck=Array(base+extra).fill('dog5')
   step(r)
   assert.deepEqual(faces(bot),['plusPlus','plusPlus','god'].slice(extra),action)
   if(action==='flip4')assert.equal(r.exposed.length,r.deck.length)
   else assert.equal(r.queue[0].seq.length,r.deck.length)
  }
 }
})

test('Hip Bat keeps the last save over a lethal bottom draw and protects a held bomb',()=>{
 for(const [cards,discard] of [
  [['zombie','bottom'],'bottom'],[['god','bottom'],'bottom'],[['zombie','zombie','skip'],'zombie'],
  [['streak','boom','zombie','bottom'],'bottom']
 ]){
  const {r,bot,give,play,id}=table()
  r.active=id(0)
  give(0,'hipBat','skip')
  bot.hand=cards.map(k=>({k,id:crypto.randomUUID()}))
  r.deck=['boom','dog4','up']
  r.exposed=[0]
  play(0,[0],id(1))
  play(0,[0])
  step(r)
  assert.equal(r.discard.at(-1),discard)
  assert(!bot.dead)
  assert(faces(bot).some(k=>k==='zombie'||k==='god'))
 }
})

test('An armed bottom card stays visible to bots without Flip 4',()=>{
 for(const flip of [false,true]){
  const {r,bot,give}=table()
  if(!flip)r.choices=r.choices.filter(k=>k!=='flip4')
  give(1,'zombie','bottom')
  r.deck=['boom','skip','up']
  r.known={[bot.id]:{0:'boom'}}
  assert.deepEqual(view(r,null,r.time).revealed,[{at:2,k:'up'}])
  assert.equal(known(r,r.players[0]),undefined)
  assert.equal(known(r,bot,1),undefined)
  assert.equal(known(r,bot,2),'up')
  step(r)
  assert.equal(r.queue[0]?.type,'danger')
  step(r)
  assert.equal(bot.saves,1)
  assert(!bot.dead)
  assert.deepEqual(faces(bot),['bottom'])
 }
})

test('A bot facing the final Twins can trade two inactive Feed cards for a save',()=>{
 for(const special of [false,true]){
  const {r,give,play,id,take,reload}=game(3)
  r.combos=special
  give(0,'twins','skip','zombie')
  give(2,'feed','feed')
  play(0,[0],id(1))
  play(0,[0])
  reload()
  const bot=r.players[2]
  bot.bot=true
  r.deck.unshift(take('boom'))
  r.known={[bot.id]:{0:'boom'}}
  step(r)
  if(!special){
   assert.equal(r.phase,'end')
   continue
  }
  assert.equal(r.queue[0]?.type,'steal')
  step(r)
  assert.deepEqual(faces(bot),['zombie'])
  step(r)
  step(r)
  assert.equal(bot.saves,1)
  assert(!bot.dead)
  reload()
 }
})

test('Special combos allow matching actions and Clone, with escapes taking priority',()=>{
 for(const cards of [['see','see'],['see','clone'],['see','see','see'],['skip','skip']]){
  const {r,give,bot,take}=table()
  r.combos=true
  give(0,'zombie')
  give(1,...cards)
  r.deck.unshift(take('boom'))
  r.known={[bot.id]:{0:'boom'}}
  step(r)
  if(cards[0]==='skip'){
   assert.deepEqual(faces(bot),['skip'])
   assert.notEqual(r.active,bot.id)
  }else{
   assert.equal(r.queue[0]?.type,cards.length===3?'request':'steal')
   assert.deepEqual(faces(bot),[])
  }
 }
})

test('A bot keeps a usable Clone save instead of burying the Defuse with a combo',()=>{
 const {r,give,bot,take}=table()
 r.combos=true
 give(0,'dog4')
 give(1,'see','see','clone')
 r.discard.push(take('zombie'))
 r.deck.unshift(take('boom'))
 r.known={[bot.id]:{0:'boom'}}
 step(r)
 assert.equal(r.queue[0]?.type,'danger')
 step(r)
 assert.equal(bot.saves,1)
 assert.deepEqual(faces(bot),['see','see'])
})

test('Use Bottom Draw Charm over an armed top when the bottom bomb can be saved',()=>{
 for(const publicCard of [true,false]){
  const {r,bot,give}=table()
  bot.charm='bottomCharm'
  give(1,'zombie')
  r.deck=['up','skip','boom']
  if(publicCard)r.exposed=[2]
  else r.known={[bot.id]:{2:'boom'}}
  step(r)
  assert.equal(r.queue[0]?.type,'danger')
  assert.deepEqual(r.deck,['up','skip'])
  step(r)
  assert.equal(bot.saves,1)
  assert(!bot.dead)
 }
})

test('Excess keeps the bot’s Bottom Draw Charm choice through the mandatory discard',()=>{
 const {r,bot,give}=table()
 bot.charm='bottomCharm'
 bot.hex='excessCurse'
 give(1,'dog4')
 r.deck=['up','skip']
 r.exposed=[1]
 step(r)
 assert.equal(r.queue[0]?.type,'excess')
 assert.equal(r.queue[0]?.v,'bottom')
 step(r)
 assert.deepEqual(faces(bot),['skip'])
 assert.deepEqual(r.deck,['up'])
 assert(!bot.dead)
})

test('A replacement bot uses an inherited private Clairvoyance marker',()=>{
 const {r,give,id,take,act,choose,show}=game(5)
 r.active=id(0)
 r.direction=1
 give(0,'zombie')
 give(1,'watch','skip')
 r.deck.unshift(take('boom'))
 act(0,'draw')
 choose(0,show(0).prompt.options.find(o=>o.card==='zombie').v)
 choose(1,'watch')
 choose(0,'0')
 act(1,'leave')
 const bot=r.players[1]
 assert.equal(r.known?.[bot.id],undefined)
 assert.equal(known(r,bot),'boom')
 assert.equal(known(r,r.players[2]),undefined)
 // Allow the placement reveal to finish before the stalled-poll fallback.
 assert(tick(r,r.time+4800))
 assert(!bot.dead)
 assert.equal(bot.draws,0)
 assert.equal(r.discard.at(-1),'skip')
})

test('A pair, triple or Disguise avoids a marked trap, even as the only target',()=>{
 for(const count of [1,2,3])for(const alternative of [true,false]){
  const {r,bot,give,take}=table()
  if(count===1)bot.charm='disguiseCharm'
  give(1,...Array(count).fill('dog4'))
  if(alternative)give(0,'zombie')
  r.players[2].hand=[{k:'trap',mark:true,id:crypto.randomUUID()}]
  r.deck.unshift(take('skip'))
  step(r)
  if(alternative){
   assert.equal(r.queue[0]?.to,r.players[0].id)
   assert.equal(r.queue[0]?.type,count===3?'request':'steal')
  }else{
   assert.equal(r.queue.length,0)
   assert.equal(bot.hand.length,count+1)
  }
  assert(!bot.dead)
 }
})

test('Recheck the remaining steal options before countering a Nope (seed 123364)',()=>{
 for(const face of ['trap','boom','skip']){
  const {r,bot,give,choose}=table()
  give(1,'dog4','dog4','nope')
  give(0,'nope')
  r.players[0].hand.push({k:face,mark:true,id:crypto.randomUUID()})
  step(r)
  choose(0,'nope')
  step(r)
  if(face==='skip'){
   assert.equal(r.queue[0]?.type,'steal')
   assert.deepEqual(faces(bot),[])
  }else{
   assert.equal(r.queue.length,0)
   assert.deepEqual(faces(bot),['nope'])
   assert(!bot.dead)
  }
 }
})

test('Disguise can spend an inactive Feed when Special combos are on',()=>{
 for(const enabled of [false,true]){
  const {r,bot,give,take}=table()
  bot.charm='disguiseCharm'
  r.combos=enabled
  give(1,'feed')
  give(0,'zombie')
  r.deck.unshift(take('boom'))
  r.exposed=[0]
  step(r)
  if(!enabled){assert(bot.dead);continue}
  assert.equal(r.queue[0]?.type,'steal')
  step(r)
  assert.deepEqual(faces(bot),['zombie'])
  step(r)
  step(r)
  assert.equal(bot.saves,1)
 }
})

test('A safe marked steal uses a pair and leaves the third dog in hand',()=>{
 for(const marks of [['skip'],['boom','skip'],['skip','dog4']]){
  const {r,bot,give}=table()
  give(1,'dog4','dog4','dog4')
  r.players[0].hand=marks.map((k,i)=>({k,mark:i===0||k==='skip',id:crypto.randomUUID()}))
  step(r)
  assert.equal(r.queue[0].type,'steal')
  step(r)
  assert.deepEqual(faces(bot),['dog4','skip'])
  assert.equal(r.steals[0].result,'hand')
 }
})

test('An armed top makes a known safe route more valuable than an unusable save',()=>{
 for(const k of ['bottom','swap','dig']){
  const {r,bot,give,play,id}=table()
  r.active=id(0)
  give(0,'hipBat','skip')
  give(1,'zombie',k)
  r.deck=['up','dog4','skip']
  r.exposed=[1,2]
  play(0,[0],id(1))
  play(0,[0])
  step(r)
  assert.deepEqual(faces(bot),[k])
  step(r)
  if(k!=='bottom')step(r)
  assert(!bot.dead)
  assert.equal(bot.draws,1)
 }
})

test('An armed top and a defusable alternate draw are not equally dangerous',()=>{
 for(const k of ['dig','bottom','swap']){
  const {r,bot,give}=table()
  give(1,'zombie',k)
  r.deck=['up','boom']
  r.exposed=[1]
  step(r)
  if(k!=='bottom')step(r)
  assert.equal(r.queue[0]?.type,'danger')
  step(r)
  assert(!bot.dead)
  assert.equal(bot.saves,1)
 }
})

test('Hidden and Tower-protected slots stay private while a marked bomb is avoided',()=>{
 for(const tower of [false,true]){
  const {r,bot,give}=table()
  give(1,'dog4','dog4','dog4')
  give(0,'boom','streak')
  r.players[0].hand[0].mark=true
  if(tower){r.players[0].tower=1;r.stash=['skip']}
  step(r)
  if(!tower){
   assert.equal(r.queue[0]?.type,'steal')
   assert.deepEqual(view(r,bot.guest,r.time).prompt.options.map(o=>o.card),['boom',undefined])
   step(r)
   assert.equal(r.steals[0].result,'hand')
   assert.deepEqual(faces(bot),['dog4','streak'])
  }else{
   assert.equal(r.steals[0].result,'tower')
   assert.deepEqual(faces(bot),['dog4','skip'])
  }
 }
})
