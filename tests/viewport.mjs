// Run from the repo root with Playwright available via NODE_PATH, without changing the app dependencies.
// node tests/viewport.mjs [webkit|chromium]
import {createRequire} from 'node:module'
import {build,preview} from 'vite'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import assert from 'node:assert/strict'

const playwright=createRequire(import.meta.url)('playwright')
const sizes=[[360,800],[375,667],[390,844],[402,874],[440,956],[768,1024],[768,1366],[1080,1920]]
const outDir=mkdtempSync(join(tmpdir(),'puppy-viewports-'))
const config={configFile:false,logLevel:'warn',build:{outDir,emptyOutDir:true},
 plugins:[{name:'viewport-fixtures',transformIndexHtml:{order:'pre',handler:html=>html.replace('/app/main.tsx','/tests/viewport.jsx')}}]}
const engine=process.argv[2]||'webkit'
let browser,server
const failures=[]
try{
 await build(config)
 server=await preview({...config,preview:{host:'127.0.0.1',port:0}})
 browser=await playwright[engine].launch({executablePath:process.env.BROWSER_PATH})
 for(const mobile of [true,false]){
  const page=await browser.newPage({isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'})
  page.setDefaultTimeout(6000)
  page.on('pageerror',error=>{console.error(error.message);failures.push(error.message)})
  page.on('console',msg=>{if(msg.type()==='error')failures.push(msg.text().slice(0,220))})
  await page.goto(server.resolvedUrls.local[0])
  await page.waitForFunction(()=>window.renderFixture!==undefined)
  await recoverySearch(page,mobile)
  await openingHand(page,mobile)
  await page.evaluate(()=>window.renderFixture('charmRisk'))
  for(const slot of [0,1]){
   await page.locator('.inhand').nth(slot).click()
   assert.equal(await page.locator('.actionDock .dangerText').count(),1,'warn before spending a hidden bomb or its protector on Steal Charm')
   await page.locator('.actionDock').getByRole('button',{name:'Clear selection'}).click()
  }
  for(const width of mobile?[390]:[900,1400])await stealCharmSelection(page,width)
  if(mobile){
   await handSelection(page,'board')
   await handSelection(page,'longHand')
   await tableShortcut(page)
  }
  for(const [w,h] of mobile?sizes.slice(0,6):sizes.slice(6)){
   for(const [width,height] of [[w,h],[h,w]]){
    await page.setViewportSize({width,height})
    // Browser emulation has zero hardware insets. Exercise both flat and notched layouts.
    await page.evaluate(notch=>{
     const insets=innerWidth<innerHeight?[59,0,34,0]:[0,59,21,59]
     for(const [i,edge] of ['top','right','bottom','left'].entries()){
      document.documentElement.style.setProperty('--safe-'+edge,(notch?insets[i]:0)+'px')
     }
    },w>=390&&w<=440)
    for(const screen of ['home','join','lobby','settings','stats','board','preview','target','single']){
     const key=engine+' '+width+'x'+height+' '+screen
     try{
      await page.evaluate(async screen=>{
       window.renderFixture(screen)
       await document.fonts.ready
       await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
      },screen)
      if(screen==='preview'||screen==='board')await page.locator('.inhand').first().click()
      if(screen==='board'){
       assert.deepEqual((await page.evaluate(measure,'hand')).errors,[])
       await page.locator('.chooseTarget').click()
      }
      const result=await page.evaluate(measure,screen)
      if(screen==='target')console.log(key,result)
      assert.deepEqual(result.errors,[])
      if(screen==='board'){
       await page.locator('.targets .option').last().click()
       assert.match(await page.locator('.chooseTarget').innerText(),/Puppy 9/)
      }
      if(screen==='target'){
       if(width>=1024){
        const popup=page.locator('.modal')
        await popup.evaluate(el=>el.style.maxWidth='440px')
        const small=await page.evaluate(measure,screen)
        assert.equal(small.cols,1)
        assert.deepEqual(small.errors,[])
        await popup.evaluate(el=>el.style.removeProperty('max-width'))
       }
       const last=page.locator('.targets .option').last()
       if(mobile)await last.tap()
       else await last.click()
       await page.waitForFunction(()=>window.lastChoice?.v==='p9')
      }
     }catch(e){
      failures.push(key+' '+e.message.slice(0,230))
      console.error(failures.at(-1))
     }
    }
   }
  }
  if(mobile&&engine==='chromium'){
   await page.setViewportSize({width:360,height:800})
   // Start the pull at the top, independent of the preceding hand scroll.
   await page.evaluate(()=>{
    window.renderFixture('board')
    window.scrollTo({top:0,behavior:'instant'})
   })
   await page.waitForFunction(()=>window.scrollY===0&&document.querySelector('main').scrollTop===0)
   await gestures(page)
  }
  await page.close()
 }
}finally{
 await browser?.close()
 await server?.close()
 rmSync(outDir,{recursive:true})
}
assert.deepEqual(failures,[])
console.log(engine,'passed',sizes.length*2,'viewports')

async function tableShortcut(page){
 // A landscape notch leaves less room than the nominal viewport suggests.
 await page.setViewportSize({width:736,height:390})
 await page.evaluate(()=>{
  for(const edge of ['left','right'])document.documentElement.style.setProperty('--safe-'+edge,'59px')
  window.renderFixture('longHand')
 })
 const nav=page.locator('.nav')
 const sound=nav.locator('.sound')
 const start=await sound.boundingBox()
 await page.evaluate(()=>{
  const main=document.querySelector('main')
  const scroller=getComputedStyle(main).overflowY==='auto'?main:document.scrollingElement
  scroller.scrollTop=scroller.scrollHeight
 })
 const jump=nav.getByRole('button',{name:'Back to table'})
 await jump.waitFor()
 assert.ok(await nav.locator('button:visible').evaluateAll(buttons=>buttons.every(b=>b.scrollWidth<=b.clientWidth+1)),
  'header labels fit with the shortcut visible')
 assert.deepEqual(await sound.boundingBox(),start,'the shortcut must not shift the other controls')
 await jump.press('Enter')
 await jump.waitFor({state:'hidden'})
 assert.ok(await page.locator('.turnSlot').evaluate(el=>el===document.activeElement))
 await nav.locator('.roomid').waitFor()
}

async function recoverySearch(page,mobile){
 await page.setViewportSize(mobile?{width:360,height:710}:{width:1280,height:800})
 await page.evaluate(()=>window.renderFixture('recover'))
 const search=page.getByRole('searchbox')
 const skip=page.locator('.recoveryOptions .option').filter({hasText:'Skip'})
 await skip.click()
 await skip.click()
 await search.fill('mark')
 assert.deepEqual(await search.evaluate(el=>[el.parentElement,el].map(item=>getComputedStyle(item).outlineStyle)),
  ['solid','none'],'one focus ring surrounds the search icon and input together')
 const remove=page.getByRole('button',{name:'Remove Skip',exact:true})
 assert.equal(await remove.count(),2,'both copies stay visible when the search changes')
 await remove.first().click()
 assert.equal(await remove.count(),1)
 await page.locator('.recoveryOptions .option').filter({hasText:'Mark'}).click()
 await search.fill('missing')
 assert.equal(await page.getByRole('button',{name:'Remove Mark'}).count(),1)
 await page.getByRole('button',{name:'Recover 2 / 2'}).click()
 assert.equal(await page.evaluate(()=>window.lastChoice?.v),'skip,mark')
}

async function openingHand(page,mobile){
 for(const [width,height] of mobile?[[390,844],[430,932]]:[[1280,720],[1366,768],[1280,800],[1440,900]]){
  await page.setViewportSize({width,height})
  await page.evaluate(async()=>{window.renderFixture('board');window.scrollTo(0,0);await document.fonts.ready})
  const last=await page.locator('.inhand').last().boundingBox()
  assert.ok(last.y+last.height<=height-4,'show eight starting cards at '+width+'×'+height+', bottom '+(last.y+last.height))
 }
}

async function stealCharmSelection(page,width){
 await page.setViewportSize({width,height:820})
 await page.evaluate(async()=>{
  window.renderFixture('stealCharm')
  await document.fonts.ready
 })
 const dock=page.locator('.actionDock')
 const dogs=page.locator('.rack').getByRole('button',{name:/Pup-Kin/})
 for(const [count,action] of [[1,'Random card'],[2,'Ask by name']]){
  for(let i=0;i<count;i++)await dogs.nth(i).click()
  const title=dock.locator('h3')
  assert.equal(await title.innerText(),count===1?'Pup-Kin':'Two of a Kind')
  assert.ok(await title.evaluate(el=>el.offsetHeight<=parseFloat(getComputedStyle(el).lineHeight)+1),
   'Steal Charm squeezed the selection title at '+width+'px')
  assert.deepEqual((await page.evaluate(measure,'hand')).errors,[])
  assert.equal(await dock.locator('.chooseTarget').count(),count-1)
  await dock.getByRole('button',{name:'Steal Charm · '+action}).click()
  await dock.waitFor({state:'detached'})
  assert.deepEqual(await page.evaluate(()=>window.lastChoice),{action:'play',slots:count===1?[5]:[5,6],v:'disguise'})
 }
 await dogs.first().click()
 await dogs.last().click()
 await dock.locator('.chooseTarget').click()
 await page.locator('.targets .option').last().click()
 await dock.getByRole('button',{name:'Steal Charm · Ask by name'}).click()
 await dock.waitFor({state:'detached'})
 assert.equal(await page.evaluate(()=>window.lastChoice.target),'p9','keep the chosen rival when asking by name')
}

async function handSelection(page,screen){
 await page.setViewportSize({width:393,height:635})
 await page.evaluate(async screen=>{
  window.renderFixture(screen)
  await document.fonts.ready
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
  const main=document.querySelector('main')
  const scroller=getComputedStyle(main).overflowY==='auto'?main:document.scrollingElement
  scroller.scrollTop=scroller.scrollHeight
 },screen)
 const rack=page.locator('.rack')
 const bottom=()=>rack.evaluate(el=>el.getBoundingClientRect().bottom)
 const start=await bottom()
 assert.ok(start<=635,'hand starts inside the viewport')
 const dock=page.locator('.actionDock')
 async function checkPrompt(){
  const bounds=await dock.boundingBox()
  const hud=await page.locator('.nav').evaluate(el=>el.getBoundingClientRect().bottom)
  assert.ok(bounds.y>=hud&&bounds.y+bounds.height<=635,'prompt fits below the header')
 }
 if(screen==='longHand'){
  await rack.locator('.inhand').last().tap()
  await checkPrompt()
  await dock.getByRole('button',{name:'Clear selection'}).tap()
  await dock.waitFor({state:'detached'})
  const shift=(await bottom())-start
  assert.ok(Math.abs(shift)<2,'long hand moved by '+shift+'px after clearing')
  // Only part of row three is visible. Tap without Playwright auto-scrolling.
  const third=rack.locator('.inhand').nth(9)
  await page.emulateMedia({reducedMotion:'no-preference'})
  await third.evaluate(el=>{
   const main=el.closest('main')
   const root=getComputedStyle(main).overflowY==='auto'?main:document.scrollingElement
   root.scrollTop+=el.getBoundingClientRect().top-580
  })
  const pos=await third.boundingBox()
  assert.ok(pos.y<610&&pos.y+pos.height>635)
  await page.touchscreen.tap(pos.x+25,pos.y+22)
  await page.waitForFunction(()=>{
   const card=document.querySelector('.rack .chosen')
   return card&&card.getBoundingClientRect().bottom<innerHeight
  })
  await page.waitForTimeout(420)
  const row=await third.boundingBox()
  assert.ok(row.y+row.height>=600&&row.y+row.height<=627,'third row settles just above the bottom')
  await checkPrompt()
  await page.emulateMedia({reducedMotion:'reduce'})
  const jump=page.getByRole('button',{name:'Back to table'})
  await jump.tap()
  await page.waitForFunction(()=>window.scrollY===0&&document.querySelector('main').scrollTop===0)
  await jump.waitFor({state:'hidden'})
  assert.equal(await third.getAttribute('aria-pressed'),'true')
  return
 }
 // Tap screen coordinates so Playwright cannot scroll a clipped card back into view.
 for(const [slot,open] of [[7,true],[4,true],[4,false]]){
  const button=rack.locator('.inhand').nth(slot)
  const card=await button.boundingBox()
  await page.touchscreen.tap(card.x+card.width/2,card.y+card.height/2)
  await dock.waitFor({state:open?'visible':'detached'})
  if(open)await checkPrompt()
  assert.equal(await button.getAttribute('aria-pressed'),String(open))
  const shift=(await bottom())-start
  assert.ok(Math.abs(shift)<2,'hand moved by '+shift+'px on slot '+slot)
 }
}

function measure(screen){
 const errors=[]
 const required={home:'.entry .mint',join:'#code',lobby:'.extraList',board:'.targets',
  hand:'.actionDock',preview:'.readingCard',stats:'.statgrid',settings:'.effectSettings',target:'.targets',single:'.targets'}
 const find=selector=>document.querySelector(selector)
 const all=selector=>[...document.querySelectorAll(selector)]
 if(!find(required[screen]))errors.push('missing '+required[screen])
 if(document.documentElement.scrollWidth>innerWidth+1)errors.push('page overflow')
 const modal=find('dialog[open] .modal')
 const regions=modal?'dialog[open],.modal,.options,.option,.playerLabel,.statgrid,.effectSettings':
  'main,.entry,.lobbyScroll,.roster,.rules,.extraList,.board,.hand,.rack,.actionDock,.chooseTarget'
 for(const el of all(regions)){
  if(el.scrollWidth>el.clientWidth+1)errors.push(el.className+' overflow '+(el.scrollWidth-el.clientWidth))
 }
 const inset=edge=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--safe-'+edge))
 const visible=modal?'.modal':screen==='lobby'||screen==='hand'?'.nav button':'.nav button,.entry .big,.inbox'
 const bounds=[]
 for(const el of all(visible)){
  const b=el.getBoundingClientRect()
  if(!b.width||!b.height)continue
  if(bounds.some(a=>a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1))errors.push(el.className+' overlaps')
  bounds.push(b)
  if(b.left<inset('left')-1||b.right>innerWidth-inset('right')+1||b.top<inset('top')-1||b.bottom>innerHeight-inset('bottom')+1)errors.push(el.className+' clipped '+[b.left,b.top,b.right,b.bottom].map(Math.round))
 }
 if(screen==='hand'&&innerWidth<=440){
  const cards=all('.inhand')
  const row=cards.filter(card=>card.offsetTop===cards[0].offsetTop)
  if(row.length!==(innerWidth<=370?3:4))errors.push('card row '+row.length)
 }
 const grid=find('.targets')
 if(!grid)return {errors}
 const choices=all('.targets .option')
 const cols=getComputedStyle(grid).gridTemplateColumns.split(' ').length
 const min=Math.min(...choices.map(el=>el.offsetHeight))
 if(choices.length!==(screen==='single'?1:9))errors.push('option count')
 if(cols!==(grid.clientWidth>=480?2:1))errors.push('wrong columns')
 if(innerWidth<=375&&cols!==1)errors.push('compact layout')
 if(choices.some(el=>el.scrollHeight>el.clientHeight+1))errors.push('clipped name')
 if(min<44||choices.some(el=>el.offsetWidth<44))errors.push('small targets')
 if(modal.offsetWidth>590)errors.push('popup too wide')
 if(innerWidth>=650&&!modal.style.maxWidth&&modal.offsetWidth!==590)errors.push('popup cap')
 if(screen==='single'&&choices[0].offsetWidth!==grid.clientWidth)errors.push('single target')
 return {errors,cols,min,width:grid.clientWidth,modal:modal.offsetWidth}
}

// Playwright's cross-browser touchscreen API only taps. Use Chromium's touch
// stream for diagonal pulls, sideways player scrolling and long-press reordering.
async function gestures(page){
 const session=await page.context().newCDPSession(page)
 const send=(type,x,y)=>session.send('Input.dispatchTouchEvent',{type:'touch'+type,
  touchPoints:x===undefined?[]:[{x,y,id:1}]})
 try{
  for(const travel of [-150,150,-280,280]){
   const {y,height}=await page.locator('.turnline').boundingBox()
   await page.evaluate(()=>{window.lastChoice=null})
   const x=180-travel/2
   await send('Start',x,y+height/2)
   for(let i=1;i<=10;i++)await send('Move',x+travel*i/10,y+height/2+i*19)
   await page.locator('.pullPuppy[data-pull=ready]').waitFor({state:'attached'})
   assert.equal(await page.evaluate(()=>window.lastChoice),null)
   await send('End')
   await page.waitForFunction(()=>window.lastChoice?.action==='refresh')
  }
  await page.evaluate(()=>{window.lastChoice=null})
  const row=page.locator('.tableplayers')
  const {y}=await row.boundingBox()
  await send('Start',280,y+32)
  for(let i=1;i<=9;i++)await send('Move',280-i*22,y+32+2*i)
  await send('End')
  await page.waitForFunction(()=>document.querySelector('.tableplayers').scrollLeft>20)
  assert.equal(await page.evaluate(()=>window.lastChoice),null)
  const first=page.locator('.inhand').first()
  await first.scrollIntoViewIfNeeded()
  const card=await first.boundingBox()
  await send('Start',card.x+33,card.y+35)
  await page.locator('.handFloat').waitFor()
  await send('Move',card.x+138,card.y+39)
  await send('End')
  await page.waitForFunction(()=>window.lastChoice?.action==='arrange')
  console.log('Touch gestures passed')
 }finally{
  await session.detach()
 }
}
