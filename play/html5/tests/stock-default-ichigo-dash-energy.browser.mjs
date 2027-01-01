// P0-01c default (no query), both keyboard seats, signed city asset route.
// Copy into play/html5/tests/ alongside helpers/verify-dash-energy.mjs.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {verifyDashEnergy} from "./helpers/verify-dash-energy.mjs";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname)&&!url.search&&!url.hash,"default entry only");
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"});
  const p=await c.newPage(),errors=[],external=[];
  p.on("pageerror",e=>errors.push(e.message));
  await c.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():(external.push(r.request().url()),r.abort()));
  await c.addInitScript(()=>{
    const voices=[],start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      const result=Reflect.apply(start,this,args),a=this.buffer;
      if(a&&!this.loop&&a.length===17952&&a.sampleRate===22050&&a.numberOfChannels===1)
        voices.push(["start","dash-air",this.context.state]);
      return result;
    };
    Object.defineProperty(window,"__bvnTitleAudioProof",{get:()=>voices.slice()});
  });
  const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,
    admitted:window.bvnStockTrainingFightEvidence?.combatAdmission,
    returned:window.bvnStockTrainingFightEvidence?.returnedToTitle,
    pause:window.bvnStockTrainingFightEvidence?.pause,notice:document.querySelector("#asset-status")?.textContent}));
  const wait=async(fn,label,stepMs=18)=>{
    for(let i=0;i<1800;i++){const w=await read();if(errors.length)throw Error(errors.join(";"));
      if(fn(w))return w;await p.clock.runFor(stepMs);await sleep(6);}
    const w=await read();throw Error(label+" "+JSON.stringify({notice:w.notice,stage:w.s?.stage,pause:w.pause,admitted:w.admitted}));
  };
  const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();assert(r?.width>0);
    await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};
  const mid=z=>tap(z.x+z.width/2,z.y+z.height/2);
  const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);await p.goto(url.href);
  let w=await wait(v=>v.t?.boot?.button&&Math.abs(v.t.boot.panelY-100)<.001,"UPDATE");await mid(w.t.boot.button);
  const generation=(await wait(v=>v.t?.titleInput,"title")).t.generation;
  await tap(396,300);w=await wait(v=>v.t?.menuInput,"menu");
  let row=w.t.rows.find(r=>r.key==="training");await mid(row);await p.clock.runFor(260);
  row=(await read()).t.rows.find(r=>r.key==="training");await mid(row);
  w=await wait(v=>v.s?.stage==="fighter"||v.t?.menuInput&&v.notice?.startsWith("练习素材已准备好"),"practice package");
  if(!w.s)await mid(w.t.rows.find(r=>r.key==="training"));
  await wait(v=>v.s?.stage==="fighter"&&v.s.inputReady,"fighters");
  await tap(40,125);await wait(v=>v.s.seats[0].frame===13&&!v.s.seats[1].hidden,"P1 Ichigo");
  await tap(750,125);await wait(v=>v.s.seats[1].frame===5,"P2 Naruto");
  await wait(v=>v.s.stage==="assist"&&v.s.inputReady,"assists");
  await tap(40,125);await wait(v=>v.s.seats[0].frame===13&&!v.s.seats[1].hidden,"Kon");await tap(750,125);
  w=await wait(v=>v.s.stage==="map"&&v.s.inputReady,"map");
  assert.deepEqual(w.s.fighters,["ichigo","naruto"]);assert.deepEqual(w.s.assists,["kon","garra"]);
  await mid(w.s.mapPaint.hitZones.right);w=await wait(v=>v.s.mapId==="xianshi","map");
  await p.clock.runFor(900);await mid(w.s.mapPaint.hitZones.center);
  const training=()=>p.evaluate(()=>{
    const e=window.bvnStockTrainingFightEvidence;if(!e?.rows?.length)return null;
    const {rows,...meta}=e;const native=rows.at(-1);
    // Only adapt the helper's receipt property name, never actor values/events.
    // The no-query host's authenticated P1 floor dash is receipt.ichigoDash.
    return {...meta,last:{...native,dash:native.ichigoDash}};
  });
  const waitFight=async(fn,label)=>{
    for(let i=0;i<1500;i++){const f=await training();if(errors.length)throw Error(errors.join(";"));
      if(f?.last&&fn(f.last,f))return f;await p.clock.runFor(8);await sleep(5);}
    throw Error(label+" "+JSON.stringify(await training()));
  };
  const idle=r=>r?.worldRan&&r.p1.frame===1&&r.p2.frame===1&&r.p1.active==="move"&&r.p2.active==="move"&&r.p1.actionState===0&&r.p2.actionState===0;
  const born=(await waitFight((r,e)=>e.mode===40&&e.combatAdmission&&r.actionEnabled&&r.overlayFrame===null&&idle(r)&&
    r.dash?.seat===1&&r.p1.energy===100&&r.p2.energy===100,"signed default Mode40")).last;
  assert.deepEqual([born.p1.hp,born.p2.hp],[1000,1000]);

  // FighterKeyCtrl.as:55–62: left && !right, right && !left.
  // Hold both simultaneously before advancing a single world callback.
  for(const key of ["a","d","ArrowLeft","ArrowRight"])await p.keyboard.down(key);
  let r=(await waitFight(v=>v.tick>born.tick&&v.p1.left&&v.p1.right&&v.p2.left&&v.p2.right,"both directions held")).last;
  await p.clock.runFor(84);r=(await training()).last;
  assert.deepEqual([r.p1.x,r.p2.x,r.p1.frame,r.p2.frame],[born.p1.x,born.p2.x,1,1],"opposed directions must cancel movement");
  await p.keyboard.up("a");await p.keyboard.up("ArrowRight");
  const moved=(await waitFight(v=>v.p1.right&&!v.p1.left&&v.p2.left&&!v.p2.right&&v.p1.x>r.p1.x&&v.p2.x<r.p2.x,
    "single remaining directions actually move inward")).last;
  await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");
  await waitFight(v=>idle(v)&&!v.p1.left&&!v.p1.right&&!v.p2.left&&!v.p2.right,"release both seats");
  const settled=(await training()).last;await p.clock.runFor(100);
  const stopped=(await training()).last;
  assert.deepEqual([settled.p1.x,settled.p2.x],[stopped.p1.x,stopped.p2.x]);
  console.log(JSON.stringify({directions:true,from:[born.p1.x,born.p2.x],opposed:[r.p1.x,r.p2.x],
    walked:[moved.p1.x,moved.p2.x],stopped:[stopped.p1.x,stopped.p2.x]}));

  // Reuse repository verifier unchanged: 6 separate real L, exact zero vs
  // overdraft, HUD caption 2/1 matched to registered pixel assets, +.6 and
  // >30 release, 6 true signed dash-audio starts, no state injection.
  await verifyDashEnergy(p,waitFight);
  const end=(await training()).last;
  assert.deepEqual([end.p1.hp,end.p2.hp],[1000,1000]);assert(!end.contacts?.length);
  await p.keyboard.down("Escape");w=await wait(v=>v.pause?.open,"pause");await p.keyboard.up("Escape");
  const title=w=>w.pause.paint.rows.find(r=>r.key==="game-title");
  await mid(title(w));w=await wait(v=>v.pause?.paint?.focus==="game-title","title focus");await mid(title(w));
  w=await wait(v=>v.pause?.titleConfirm?.tweenProgress===1,"confirm");
  const yes=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");
  await mid(yes(w));w=await wait(v=>v.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yes(w));
  await wait(v=>v.t?.generation===generation+1&&v.returned&&!v.admitted,"return title");
  assert(await p.locator("#local-duel-controls").isHidden());
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({defaultMode40:true,sourceReceipt:"ichigoDash",returned:true}));
}finally{await b.close();}
