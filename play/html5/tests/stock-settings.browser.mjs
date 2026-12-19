// Trusted-touch OPTION proof. Run only against the integrated first-run/OPTION route.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";

const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("mode","cpu-cold");
const desktop=process.env.BVN_SETTINGS_DESKTOP==="1";
if(!desktop)url.searchParams.set("touch-menu","original");
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const context=await browser.newContext({viewport:desktop?{width:960,height:720}:{width:844,height:390},isMobile:!desktop,
    hasTouch:!desktop,deviceScaleFactor:1,serviceWorkers:"block"});
  const flash=[];
  await context.route("**/*",r=>{
    const request=new URL(r.request().url());
    if(/\.swf$/i.test(request.pathname)){flash.push(request.pathname);return r.abort();}
    return request.origin===url.origin?r.continue():r.abort();
  });
  const page=await context.newPage(), errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  const now=Date.UTC(2026,0,1);
  await page.clock.install({time:now});await page.clock.pauseAt(now+1000);
  assert((await page.goto(url.href)).ok());
  const cdp=await context.newCDPSession(page);
  const read=()=>page.evaluate(()=>({title:window.bvnStockTitleEvidence,
    select:window.bvnCharacterSelectEvidence,battle:window.bvnLocalDuelEvidence}));
  const until=async(fn,label)=>{
    for(let i=0;i<550;i++){
      if(errors.length)throw new Error(errors.join("; "));
      const state=await read();if(state.title&&fn(state.title,state))return state.title;
      await page.clock.runFor(12);await sleep(8);
    }
    throw new Error(label+" "+JSON.stringify(await read()));
  };
  const tap=async(x,y)=>{
    const r=await page.locator("#duel").boundingBox();assert(r?.height>0);
    if(desktop){await page.mouse.click(r.x+x*r.width/800,r.y+y*r.height/600);return;}
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{
      id:1,x:Math.round(r.x+x*r.width/800),y:Math.round(r.y+y*r.height/600),
    }]});
    await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  };
  const center=async row=>{
    assert(row,"No visible hit target");
    const w=row.width??row.w,h=row.height??row.h;
    assert([row.x,row.y,w,h].every(Number.isFinite)&&w>0&&h>0,"Invalid hit bounds");
    await tap(row.x+w/2,row.y+h/2);
  };
  const row=(s,key)=>s.rows.find(r=>r.key===key);
  const focusIs=(s,key)=>s.focus===key||s.rows[s.focus]?.key===key;
  const settle=()=>page.clock.runFor(80);

  const update=await until(s=>s.boot?.button&&Math.abs(s.boot.panelY-100)<0.01,"UPDATE missing");
  await center(update.boot.button);
  await until(s=>s.titleInput&&s.rootFrame===50,"Original title missing after UPDATE");
  await page.evaluate(()=>Object.defineProperty(window,"__stockSettingsSameDocument",{value:true}));
  if(desktop)await page.keyboard.press("j");else await tap(400,300);
  const menu=await until(s=>s.menuInput&&s.rootFrame===75&&row(s,"option"),"Parent menu missing OPTION");
  if(desktop){await page.keyboard.press("s");await page.keyboard.press("s");}else await center(row(menu,"option"));
  await settle();
  const focused=await until((s,w)=>focusIs(s,"option")&&!s.settings&&!w.select&&!w.battle,
    "First tap did not only focus OPTION");
  if(desktop)await page.keyboard.press("j");else await center(row(focused,"option"));
  const settings=await until((s,w)=>s.settings?.rows?.length===10&&!w.select&&!w.battle,"No original OPTION scene");
  assert.equal(await page.evaluate(()=>window.__stockSettingsSameDocument),true);
  for(const key of ["sound","bgm","apply"])assert(row(settings.settings,key),"Missing row "+key);
  const shot=process.env.BVN_SETTINGS_TOUCH_SCREENSHOT?await page.screenshot():null;
  const {sound,bgm}=settings.settings.values;
  assert([sound,bgm].every(Number.isFinite),"Settings volumes are not numeric");
  await tap(5,5);await page.keyboard.press("Escape");await settle();
  assert.deepEqual((await read()).title.settings.values,settings.settings.values,"Outside click/Escape mutated settings");
  const adjust=async(key,onBefore)=>{
    const before=(await read()).title.settings;
    const item=row(before,key);
    if(desktop){
      for(let n=before.focus;n<item.index;n++)await page.keyboard.press("s");
    }else await center(item);
    await settle();
    const focused=await until(s=>s.settings&&focusIs(s.settings,key),"Volume row failed to focus: "+key);
    if(focused.settings.values[key]===onBefore){
      // The browser has touch, but a separate trusted keyboard event also exercises the
      // classic horizontal volume binding without calling a controller action directly.
      const plus=focused.settings.values[key]<0.95;
      await page.keyboard.press(plus?"d":"a");
      await settle();
    }
    return until(s=>s.settings&&s.settings.values[key]!==onBefore,"Volume did not change: "+key);
  };
  const changedSound=await adjust("sound",sound);
  assert.equal(changedSound.settings.values.bgm,bgm,"SOUND changed BGM");
  const changedBgm=await adjust("bgm",bgm);
  assert.equal(changedBgm.settings.values.sound,changedSound.settings.values.sound,"BGM changed SOUND");
  const apply=row(changedBgm.settings,"apply");
  if(desktop){
    for(let n=changedBgm.settings.focus;n<apply.index;n++)await page.keyboard.press("s");
    await page.keyboard.press("j");
  }else{
    await center(apply);
    await page.clock.runFor(220);
    const afterTap=(await read()).title;
    if(afterTap.settings&&focusIs(afterTap.settings,"apply"))await center(row(afterTap.settings,"apply"));
  }
  const returned=await until((s,w)=>!s.settings&&s.phase==="title"&&s.rootFrame>=2&&!w.select&&!w.battle,
    "APPLY did not return to the original title");
  assert(returned.rootFrame<=3,"APPLY did not restart original title at F2");
  assert.equal(await page.evaluate(()=>window.__stockSettingsSameDocument),true);
  const persisted=await page.evaluate(()=>JSON.parse(localStorage.getItem("bvn33-native-private-volumes")));
  assert.deepEqual(persisted,{soundVolume:changedBgm.settings.values.sound,bgmVolume:changedBgm.settings.values.bgm});
  assert.deepEqual(flash,[]);
  assert.deepEqual(errors,[]);
  if(shot)await writeFile(process.env.BVN_SETTINGS_TOUCH_SCREENSHOT,shot,{flag:"wx"});
  console.log(JSON.stringify({scope:"original OPTION entry / independent volumes / APPLY",
    viewport:desktop?"960x720 Chromium keyboard":"844x390 Chromium simulated touch with trusted keyboard volume fallback",sameDocument:true,
    originalTitleRestart:true,flashRequests:0}));
}finally{await browser.close();}
