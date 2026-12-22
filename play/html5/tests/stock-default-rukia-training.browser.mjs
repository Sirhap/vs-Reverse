// From the real no-query homepage; no synthetic control, direct scene call, or replacement fighter.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost","[::1]"].includes(url.hostname)&&!url.search&&!url.hash);
const bad=process.env.BVN_RUKIA_DAMAGED==="1";
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const c=await b.newContext({hasTouch:true,isMobile:true,viewport:{width:844,height:390},serviceWorkers:"block"});
  const p=await c.newPage(),errors=[],failed=[],requests=new Set();
  p.on("pageerror",e=>errors.push(e.message));
  await c.route("**/*",route=>{
    const u=new URL(route.request().url());requests.add(u.pathname);
    if(u.origin!==url.origin||u.pathname.endsWith(".swf"))return route.abort();
    if(bad&&u.pathname.endsWith("/stock-rukia-first-j/manifest.json")){
      failed.push(u.pathname);return route.fulfill({status:200,contentType:"application/json",body:"{}"});
    }
    return route.continue();
  });
  const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);
  assert((await p.goto(url.href)).ok());
  const state=()=>p.evaluate(()=>{
    const t=window.bvnStockTitleEvidence,s=window.bvnCharacterSelectEvidence,g=window.bvnStockTrainingFightEvidence;
    return {t:t&&{phase:t.phase,gen:t.generation,boot:t.boot,frame:t.rootFrame,ready:t.titleInput,menu:t.menuInput,rows:t.rows},
      s:s&&{stage:s.stage,fighters:s.fighters,mode:s.mode,ready:s.inputReady,seats:s.seats,map:s.mapId,zones:s.mapPaint?.hitZones,
        boundary:s.trainingBoundary,loading:s.loading,events:s.events?.filter(e=>e.type==="load-complete").map(e=>e.job.id)},
      g:g&&{actors:g.actors,hud:g.hud&&{timer:g.hud.timer,scope:g.hud.scope},pause:g.pause,returned:g.returnedToTitle,
        r:g.rows?.at(-1),contacts:g.rows?.flatMap(r=>r.events??[]).filter(e=>e.type==="contact"||e.type==="hurt-resume").map(e=>[e.type,e.seat])}};
  });
  const until=async(fn,label,{step=22,n=850}={})=>{
    let s;for(let i=0;i<n;i++){assert.deepEqual(errors,[]);s=await state();if(fn(s))return s;await p.clock.runFor(step);await sleep(5);}
    throw Error(label+" "+JSON.stringify(s).slice(-2200));
  };
  const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();assert(r);await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};
  const middle=r=>{assert(r);return tap(r.x+(r.width??r.w)/2,r.y+(r.height??r.h)/2);};
  const show=await until(w=>w.t?.boot?.button&&Math.abs(w.t.boot.panelY-100)<.01&&w.t.frame===50,"UPDATE");
  await middle(show.t.boot.button);await until(w=>w.t.ready,"title");await tap(390,300);
  const menu=await until(w=>w.t.menu,"menu"),row=menu.t.rows.find(r=>r.key==="training");
  await middle(row);await p.clock.runFor(230);await middle(row);
  const board=stage=>until(w=>w.s?.mode===40&&w.s.ready&&w.s.stage===stage,stage);
  await board("fighter");await tap(116,125);await p.clock.runFor(140);await tap(116,125);
  await until(w=>w.s.seats[0].id==="rukia"&&w.s.seats[0].frame===13,"Rukia gigai chosen");
  await tap(750,125);await board("assist");await tap(40,125);
  await until(w=>w.s.seats[0].id==="kon"&&w.s.seats[0].frame===13,"Kon chosen");
  await tap(750,125);const m=await board("map");assert.deepEqual(m.s.fighters,["rukia","naruto"]);
  assert.equal(m.s.map,"xianshi");
  // The second map is admitted only for the verified Ichigo/Naruto pair.
  await middle(m.s.zones.right);
  const village=await until(w=>w.s?.stage==="map"&&w.s.map==="liuhunjie","Village selectable for browsing");
  await middle(village.s.zones.center);await p.clock.runFor(150);
  assert.equal((await state()).s.stage,"map","Unverified Rukia/Village pair must not start loading");
  await middle(village.s.zones.left);
  const city=await until(w=>w.s?.stage==="map"&&w.s.map==="xianshi","City re-selected");
  await middle(city.s.zones.center);
  if(bad){
    await until(w=>failed.length&&(!w.s.loading||w.s.loading.phase==="failed"||w.s.loading.error||w.s.boundary),
      "Invalid Rukia sheet rejected");
    await p.clock.runFor(1800);assert(!(await state()).g);
    console.log(JSON.stringify({rejectedCorruptFirstJ:true,battleCreated:false}));
  }else{
    const loaded=await until(w=>w.s.events?.length===6,"Six authentic load callbacks");
    assert.deepEqual(loaded.s.events,["rukia","naruto","kon","garra","xianshi",null]);
    const ready=await until(w=>w.g?.r?.p1?.hp===1000&&w.g.r.p2?.hp===1000,"Rukia battle");
    assert.deepEqual(ready.g.actors,["rukia","naruto"]);assert.equal(ready.g.hud.timer,"infinity");
    await p.keyboard.down("k");await until(w=>w.g.r.p1.y<570,"Rukia jumped");await p.keyboard.up("k");
    const idle=w=>w.g.r.p1.frame===1&&w.g.r.p2.frame===1&&!w.g.r.freeze;
    await until(w=>idle(w)&&w.g.r.p1.y===570,"landed");
    async function approach(){
      await p.keyboard.down("d");const close=await until(w=>w.g.r.p2.x-w.g.r.p1.x<=40,"walk into range",{step:5});
      await p.keyboard.up("d");await until(idle,"settled");assert(close.g.r.p1.x>ready.g.r.p1.x);
    }
    if(process.env.BVN_RUKIA_SHOT)await p.screenshot({path:process.env.BVN_RUKIA_SHOT});
    await approach();await p.keyboard.down("j");await until(w=>w.g.r.p1.frame>=149&&w.g.r.p1.pose==="attack","own J");await p.keyboard.up("j");
    await until(w=>w.g.r.p2.hp===970,"Rukia hit Naruto");await until(w=>idle(w)&&w.g.r.p2.hp===1000,"Naruto recovered");
    await approach();await p.keyboard.down("Numpad1");await until(w=>w.g.r.p2.pose==="attack","P2 ground J");await p.keyboard.up("Numpad1");
    await until(w=>w.g.r.p1.hp<1000&&w.g.r.p1.pose==="hurt","Rukia received a genuine hit");
    await until(w=>idle(w)&&w.g.r.p1.hp===1000,"Rukia recovered");
    await p.keyboard.down("Escape");const pause=await until(w=>w.g.pause?.open,"pause");await p.keyboard.up("Escape");
    const titleButton=()=>pause.g.pause.paint.rows.find(r=>r.key==="game-title");
    await middle(titleButton());await p.clock.runFor(80);await middle(titleButton());
    const confirm=await until(w=>w.g.pause?.titleConfirm?.tweenProgress===1,"title confirm");
    const yes=confirm.g.pause.titleConfirm.paint.rows.find(r=>r.key==="yes"||r.action==="yes");
    await middle(yes);await p.clock.runFor(80);await middle(yes);await until(w=>w.t.phase==="title"&&w.t.gen>menu.t.gen,"returned to genuine title");
    assert.equal(p.url(),url.href);assert(requests.has("/html5/assets/fight-bgm/bleach.mp3"));
    console.log(JSON.stringify({mode:40,selected:"rukia",sixVerifiedJobs:true,jumpAndWalk:true,firstJ:true,hurt:true,recovered:true,returnedToTitle:true}));
  }
  assert(![...requests].some(path=>path.endsWith(".swf")));assert.deepEqual(errors,[]);
}finally{await b.close();}
