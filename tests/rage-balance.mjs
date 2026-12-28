// Run against each deck revision with the same seed range. Only emit
// aggregate game measurements, never player identities or card sequences.
import assert from 'node:assert/strict'
import {apply,createRoom,tick} from '../game/engine.ts'
import {assertInventory,checkHandIds} from '../game/integrity.ts'
import {hazardBalance} from '../game/twins.ts'
import {cards,deckVersion,defaultPacks,tableCounts} from '../game/model.ts'
import {seeded} from './simulation-tools.mjs'

const [mode='zombies',samples='250',min='2',max='10']=process.argv.slice(2)
assert(['zombies','all','classic','quick'].includes(mode))
const games=Number(samples)
assert([games,+min,+max].every(Number.isSafeInteger)&&games>0&&+min>=2&&+min<=+max&&+max<=10)

// Count the actual opening zones. The duel mat is separate from the deck
// and a face-up Imploding Puppy is the same physical card as its back.
function countDeal(r,n,totals){
 const pool=tableCounts(r,n)
 const zone=keys=>{
  const result={}
  for(const k of keys)result[k]=(result[k]??0)+1
  return result
 }
 const pile=zone(r.deck),hands=zone(r.players.flatMap(p=>p.hand.map(c=>c.k))),stash=zone(r.stash??[])
 for(const k of Object.keys(cards)){
  const copies=pool[k]??0,kept=r.supply[k]??0
  const mat=Number((k==='god'||k==='devil')&&r.packs.includes('good'))
  assert.equal(kept,(pile[k]??0)+(hands[k]??0)+(stash[k]??0),k)
  assert(kept<=copies&&(r.quick||kept===copies))
  const row=totals[k]??={copies,mat,pile:0,hands:0,stash:0,cut:0}
  assert.equal(row.copies,copies)
  row.pile+=pile[k]??0
  row.hands+=hands[k]??0
  row.stash+=stash[k]??0
  row.cut+=copies-kept
 }
}
function play(n,inventory){
 const r=createRoom('TESTABC','host',{name:'Host'},0)
 const act=(action,fields={})=>apply(r,'host',{action,step:r.step,...fields},0)
 for(let i=1;i<n;i++)act('bot')
 if(mode==='all'||mode==='quick'){
  if(mode==='quick')act('quick')
  act('extraPuppies',{v:'on'})
  act('curse')
  act('combos')
 }else for(const pack of defaultPacks)if(pack!=='zombie')act('pack',{pack})
 if(mode==='classic')act('revive')
 act('pack',{pack:'rage'})
 act('start')
 // Authenticate the host for setup, then let the ordinary bot AI drive every seat.
 r.players[0].bot=true
 countDeal(r,n,inventory)
 const cards=r.deck.length+8*n+(r.stash?.length??0)
 let ticks=0,last=0,steals=0,rage=0,traps=0
 while(r.phase==='play'){
  assert(++ticks<=2000,'Match stalled')
  tick(r,ticks*2500)
  assertInventory(r,r.supply)
  checkHandIds(r,true)
  assert(hazardBalance(r))
  if(r.attacked)assert.equal(r.chain.reduce((sum,link)=>sum+link.remaining,0),r.debt)
  for(const event of r.steals??[]){
   if(event.seq<=last)break
   if(event.result==='miss')continue
   steals++
   if(event.kind==='rage')rage++
   if(event.card==='trap')traps++
  }
  last=r.serial
 }
 assert.equal(r.phase,'end')
 const log=r.log.concat(r.earlierLog??[])
 const revivals=log.filter(e=>e.key==='zombie'&&e.actor&&e.text.includes(' revived ')).length
 const ordinary=log.filter(e=>e.key==='defuse'&&e.actor&&e.text.endsWith(' used Defuse.')).length
 const saves=r.players.reduce((sum,p)=>sum+p.saves,0)
 return {cards,ticks,turns:r.turn,steals,rage,traps,hit:Number(traps>0),revivals,ordinary,saves,ties:Number(!r.winner)}
}

for(let n=+min;n<=+max;n++){
 const rows=[],inventory={}
 for(let seed=0;seed<games;seed++){
  try{rows.push(await seeded(seed,()=>play(n,inventory)))}
  catch(e){console.error({mode,n,seed,deckVersion});throw e}
 }
 const turns=rows.map(row=>row.turns).sort((a,b)=>a-b)
 const totals=Object.fromEntries(Object.keys(rows[0]).map(k=>[k,rows.reduce((sum,row)=>sum+row[k],0)]))
 console.log(JSON.stringify({mode,n,deckVersion,games,...totals,inventory,median:turns[Math.ceil(games/2)-1],
  p90:turns[Math.ceil(games*0.9)-1],longest:turns.at(-1)}))
}
