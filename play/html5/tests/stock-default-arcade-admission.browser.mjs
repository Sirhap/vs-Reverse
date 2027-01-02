// Normal no-param SINGLE ACRADE selection. The mission random draw is only
// observed; its native return value is never replaced, seeded, or replayed.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {setTimeout as sleep} from 'node:timers/promises';
const {chromium}=createRequire(import.meta.url)('playwright');
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(['localhost','127.0.0.1'].includes(url.hostname)&&!url.search&&!url.hash);
const hero=process.env.BVN_ARCADE_ADMISSION_HERO??'ichigo';
assert(['ichigo','naruto'].includes(hero));
const ninja=hero==='naruto',representative=process.env.BVN_ARCADE_PROFILE==='representative';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  await context.addInitScript(()=>{
    const native=Math.random,draws=[];
    Object.defineProperty(window,'missionDrawsObserved',{get:()=>draws.slice()});
    Math.random=function(...args){
      const value=Reflect.apply(native,this,args);
      if(new Error().stack?.includes('initSingle'))draws.push(value);
      return value;
    };
  });
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const read=()=>page.evaluate(()=>({title:window.bvnStockTitleEvidence,arcade:window.bvnStockArcadeEvidence,
    selection:window.bvnCharacterSelectEvidence,draws:window.missionDrawsObserved,notice:document.querySelector('#asset-status')?.textContent}));
  async function waitFor(predicate,label){
    for(let i=0;i<1000;i++){
      if(errors.length)throw Error(errors.join('; '));
      const state=await read();if(predicate(state))return state;
      await page.clock.runFor(20);await sleep(3);
    }
    const state=await read();throw Error(`${label}: ${JSON.stringify({title:state.title?.phase,arcade:state.arcade?.phase,selection:state.selection?.stage,notice:state.notice,draws:state.draws})}`);
  }
  const tap=async(x,y)=>{const r=await page.locator('#duel').boundingBox();assert(r);await page.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};
  const mid=row=>tap(row.x+row.width/2,row.y+row.height/2);
  const press=async key=>{await page.keyboard.down(key);await page.clock.runFor(100);await page.keyboard.up(key);await page.clock.runFor(60);};
  const ready=(w,stage)=>w.selection?.mode===20&&w.selection.stage===stage&&w.selection.inputReady;
  const noMission=w=>{assert.equal(w.arcade.mission,null);assert.deepEqual(w.draws,[]);assert.equal(w.arcade.loaded,null);assert(!w.selection.qualifiedLoading);};
  const guide=page.getByRole('region',{name:'闯关选择范围'});
  const focus=guide.locator('output');
  const now=Date.UTC(2026,0,1);await page.clock.install({time:now});await page.clock.pauseAt(now+1000);await page.goto(url.href);
  let w=await waitFor(v=>v.title?.boot?.button&&Math.abs(v.title.boot.panelY-100)<.001,'UPDATE');
  await mid(w.title.boot.button);await waitFor(v=>v.title?.titleInput,'title input');await tap(396,300);
  w=await waitFor(v=>v.title?.menuInput,'menu input');await mid(w.title.rows.find(r=>r.key==='single'));
  w=await waitFor(v=>v.title?.section==='single'&&v.title.menuInput&&v.title.rows.some(r=>r.key==='arcade'),'single submenu input');
  await mid(w.title.rows.find(r=>r.key==='arcade'));
  w=await waitFor(v=>v.arcade?.phase==='tutorial'||v.title?.phase==='ready'&&v.notice?.includes('再选一次'),'arcade tutorial or prepared retry');
  if(!w.arcade){await mid(w.title.rows.find(r=>r.key==='arcade'));w=await waitFor(v=>v.arcade?.phase==='tutorial','arcade tutorial');}
  assert.equal(w.arcade.mode,20);assert.equal(w.arcade.mission,null);assert.deepEqual(w.draws,[]);
  await page.clock.runFor(1020);await tap(741,28);
  w=await waitFor(v=>ready(v,'fighter'),'original Mode20 P1 fighter input');noMission(w);
  assert.equal(w.selection.seats[1].hidden,true);
  assert.deepEqual(w.selection.roster,{slots:70,characters:48,random:3,empty:19});
  // The scope text is visible before any fighter/assist confirmation.
  assert(await guide.isVisible());
  const summary=await guide.innerText();assert.match(summary,/一护/);assert.match(summary,/鸣人/);assert.match(summary,/魂/);assert.match(summary,/首关/);assert.match(summary,/有限|部分/);assert.match(summary,/未承诺|不代表|尚未|未完成/);
  const profile=guide.getByRole("button",{name:"选择P0固定代表路线"});
  assert.equal(await profile.getAttribute("aria-pressed"),"false");
  assert.equal(w.arcade.profileSelected,false);
  await profile.evaluate(b=>b.click()); // nontrusted cannot change the source choice
  assert.equal(await profile.getAttribute("aria-pressed"),"false");noMission(await read());
  if(representative){
    await guide.locator("summary").click();
    assert(await guide.getByText(/非原版随机/).isVisible());
    await guide.locator("summary").click();
    await profile.click();assert.equal(await profile.getAttribute("aria-pressed"),"true");
    assert.equal((await read()).arcade.profileSelected,true);noMission(await read());
    await profile.click();assert.equal(await profile.getAttribute("aria-pressed"),"false");
    await profile.click();assert.equal(await profile.getAttribute("aria-pressed"),"true");
  }
  // Original roster remains browsable: Rukia (legal original slot, not a
  // supported Mode20 player yet) focuses, but physical confirm is rejected.
  await press('d');w=await waitFor(v=>ready(v,'fighter')&&v.selection.seats[0].slot===1,'browse original Rukia');
  assert.match(await focus.innerText(),/露琪亚/);assert.match(await focus.innerText(),/仅浏览|未接入|不可选/);
  await press('j');w=await waitFor(v=>ready(v,'fighter')&&v.selection.events.some(e=>e.type==='selection-boundary'),'unsupported fighter remains at chooser');
  assert.equal(w.selection.seats[0].id,null);noMission(w);
  // A second faction's original hero is also browsable and only labelled
  // as bounded, never an assertion of all-stage gameplay. Confirm one hero.
  const heroX=ninja?750:40;
  await tap(heroX,125);
  w=await waitFor(v=>ready(v,'assist')||ready(v,'fighter')&&v.selection.seats[0].slot===(ninja?9:0),'supported hero target');
  if(w.selection.stage==='fighter'){
    assert.match(await focus.innerText(),ninja?/鸣人/:/一护/);
    await press('j');w=await waitFor(v=>ready(v,'assist'),'supported hero confirmation');
  }
  assert.deepEqual(w.selection.fighterChoices,[hero]);assert.deepEqual(w.selection.roster,{slots:60,assists:34,random:3,empty:23});noMission(w);
  assert(await guide.isVisible());assert.match(await focus.innerText(),/魂/);
  await press('d');w=await waitFor(v=>ready(v,'assist')&&v.selection.seats[0].slot===1,'browse original Orihime assist');
  assert.match(await focus.innerText(),/织姬/);assert.match(await focus.innerText(),/仅浏览|未接入|不可选/);
  await press('j');w=await waitFor(v=>ready(v,'assist')&&v.selection.events.filter(e=>e.type==='selection-boundary').length>=2,'unsupported assist remains at chooser');
  assert.equal(w.selection.seats[0].id,null);noMission(w);
  await tap(40,125);
  w=await waitFor(v=>v.arcade?.mission||ready(v,'assist')&&v.selection.seats[0].slot===0,'Kon focus or confirmed');
  if(!w.arcade.mission){assert.match(await focus.innerText(),/魂/);await press('j');}
  w=await waitFor(v=>v.arcade?.mission,'original single first mission');
  assert.deepEqual(w.arcade.mission.p1,{fighter:hero,assister:'kon'});assert.equal(w.arcade.mission.index,0);
  const pool=ninja?['uryuu','chad','ichigo_zero']:['naruto','sakura','sasuke'];
  assert.deepEqual(w.arcade.mission.enemyPool,pool);
  if(representative){
    assert.equal(w.draws.length,0,"explicit representative selection does not secretly sample native RNG");
    assert.deepEqual(w.arcade.profile,{kind:"representative",comicType:ninja?1:0});
  }else{assert.equal(w.draws.length,1);assert.equal(w.arcade.profile,null);}
  assert.deepEqual(w.arcade.mission.p2,{fighter:representative?(ninja?'uryuu':'sakura'):pool[Math.floor(w.draws[0]*pool.length)],assister:ninja?'orihime':'sai'});
  assert.equal(w.arcade.mission.map,ninja?'jianchang':'muyecun');
  console.log(JSON.stringify({hero,representative,profile:w.arcade.profile,scope:summary,unsupportedFighter:'rukia',unsupportedAssist:'orihime',draws:w.draws,mission:w.arcade.mission}));
  await context.close();
}finally{await browser.close();}
