// Real default Mode20, actual settings APPLY and naturally drawn original Naruto on Muyecun.
// Read only the ordinary battle witness after its own RNG calls. No seed,
// diagnostic route, mission construction, localStorage write or actor mutation.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(!url.search&&!url.hash&&["127.0.0.1","localhost"].includes(url.hostname));
const configured=Number(process.env.BVN_ARCADE_DIFFICULTY??"1");assert([1,6].includes(configured));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true});
try {
 const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"});
 const p=await context.newPage(),errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 await context.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());
 await p.addInitScript(()=>{
  const media={draws:[],cues:[]},tick=()=>window.bvnLocalDuelEvidence?.rows?.at(-1)?.tick??-1;
  const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  CanvasRenderingContext2D.prototype.drawImage=function(im,...a){
    const ret=Reflect.apply(draw,this,[im,...a]);
    if(this.canvas.id==="duel"&&a.length===8&&((im.width===54&&im.height===203)||(im.width===110&&im.height===538)))
      media.draws.push({tick:tick(),width:im.width,cell:a.slice(0,4),alpha:this.globalAlpha});
    return ret;
  };
  AudioBufferSourceNode.prototype.start=function(...a){
    const b=this.buffer,ret=Reflect.apply(start,this,a);
    if(b?.numberOfChannels===1&&b.sampleRate===22050&&b.length===17952&&!this.loop)
      media.cues.push({tick:tick(),running:this.context.state==="running",samples:b.length,rate:b.sampleRate});
    return ret;
  };
  Object.defineProperty(window,"__arcadeNarutoDashMedia",{get:()=>media});
 });
 const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);assert((await p.goto(url.href)).ok());
 const read=()=>p.evaluate(()=>{
   const e=window.bvnLocalDuelEvidence;
   return {t:window.bvnStockTitleEvidence,a:window.bvnStockArcadeEvidence,s:window.bvnCharacterSelectEvidence,
     g:e&&{scope:e.scope,mode:e.mode,scene:e.scene,playableRematch:e.playableRematch,lastReason:e.rows.at(-1)?.cpu?.reason},
     notice:document.querySelector("#asset-status")?.textContent};
 });
 async function wait(f,why,{step=20,limit=1800}={}){let r;for(let i=0;i<limit;i++){
  r=await read();assert.deepEqual(errors,[]);if(f(r))return r;await p.clock.runFor(step);await sleep(4);
 }throw Error(why+" "+JSON.stringify({phase:r?.a?.phase,title:r?.t?.phase,notice:r?.notice,scope:r?.g?.scope,reason:r?.g?.lastReason}));}
 const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();assert(r);await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};
 const mid=r=>{assert(r);return tap(r.x+r.width/2,r.y+r.height/2);};
 const row=async key=>mid((await read()).t.rows.find(r=>r.key===key));
 await wait(r=>r.t?.boot?.phase==="logo"||r.t?.boot?.button,"signed boot assets");
 let w=await wait(r=>r.t?.boot?.button&&Math.abs(r.t.boot.panelY-100)<.001,"update");await mid(w.t.boot.button);
 await p.clock.runFor(80);if((await read()).t.boot.phase==="notice")await p.keyboard.press("j");
 await wait(r=>r.t.titleInput&&r.t.boot.phase==="title","title");await tap(396,300);await wait(r=>r.t.menuInput,"menu");
 // Apply from the actual COM LEVEL row, then return to title. Never assign the
 // persisted configuration from test code.
 await row("option");await p.clock.runFor(220);await row("option");await p.clock.runFor(1150);
 const settings=()=>p.evaluate(()=>window.bvnStockTitleEvidence.settings);
 assert.equal((await settings()).values.AI_level,1);
 await p.keyboard.press("s");await p.keyboard.press("s");
 for(const k of configured===6?["a"]:["d","a"])await p.keyboard.press(k);
 await p.clock.runFor(32);assert.equal((await settings()).values.AI_level,configured);
 assert.equal(await p.evaluate(()=>localStorage.getItem("bvn33-native-com-level")),null);
 for(let i=0;i<7;i++)await p.keyboard.press("s");await p.keyboard.press("j");await p.clock.runFor(32);
 assert.equal(await p.evaluate(()=>localStorage.getItem("bvn33-native-com-level")),String(configured));
 await wait(r=>r.t?.titleInput,"APPLY returns title");await tap(396,300);await wait(r=>r.t?.menuInput,"menu after APPLY");
 await row("single");await wait(r=>r.t.section==="single"&&r.t.rows.some(x=>x.key==="arcade"),"single");
 async function arcade(){await p.clock.runFor(260);await row("arcade");await p.clock.runFor(230);if((await read()).t.phase==="ready")await row("arcade");}
 await arcade();w=await wait(r=>r.a?.phase==="tutorial"||r.t.phase==="ready"&&r.notice?.includes("再选一次"),"tutorial");
 if(!w.a){await arcade();await wait(r=>r.a?.phase==="tutorial","tutorial retry");}
 await tap(741,28);await p.clock.runFor(1020);await tap(741,28);await wait(r=>r.s?.mode===20&&r.s.stage==="fighter"&&r.s.inputReady,"Mode20 selection");
 await tap(40,125);await tap(40,125);w=await wait(r=>r.s?.stage==="assist"&&r.s.inputReady,"Ichigo choice");
 assert.deepEqual(w.s.fighterChoices,["ichigo"]);await tap(40,125);
 w=await wait(r=>r.a?.mission,"native mission initialization");
 const mission=w.a.mission;
 assert.equal(mission.aiLevel,configured);assert.equal(mission.p1.fighter,"ichigo");
 assert.equal(mission.p1.assister,"kon");assert.equal(mission.p2.assister,"sai");assert.equal(mission.map,"muyecun");
 assert(["naruto","sakura","sasuke"].includes(mission.p2.fighter));
 if(mission.p2.fighter!=="naruto"){
   console.log(JSON.stringify({status:"INCONCLUSIVE",configured,actualDraw:mission.p2.fighter,mission,
     reason:"Original random mission selected a different candidate; do not reroll or replace."}));
   throw Error("INCONCLUSIVE: real original random draw was not Naruto");
 }
 w=await wait(r=>r.a?.phase==="active"||r.a?.phase?.includes("boundary")||r.a?.phase==="loading-failed",
   "actual selected Naruto first original battle");
 if(w.a.phase!=="active"){
    console.log(JSON.stringify({status:"RED_OR_BOUNDARY",configured,mission,phase:w.a.phase,notice:w.notice,loaded:w.a.loaded,
      rendered:w.g&&{scope:w.g.scope,mode:w.g.mode,scene:w.g.scene}}));
    assert.fail("Original Naruto mission did not enter playable Mode20 at configured difficulty");
 }
 assert.equal(w.g.scope,"stock-mode20-naruto-first-stage");assert.equal(w.g.mode,20);assert.equal(w.g.scene,"muyecun");
 let last=-1,rows=[],roundEnded=false;
 async function advance(ms=16){
   await p.clock.runFor(ms);
   const trace=await p.evaluate(t=>bvnLocalDuelEvidence.rows.filter(r=>r.stage==="active"&&r.tick>t),last);
   for(const r of trace){last=r.tick;if(r.round!==1){roundEnded=true;break;}rows.push(r);}
   assert.deepEqual(errors,[]);
 }
 const fresh=r=>r.cpu?.decision?.tick===r.tick?r.cpu.decision:r.cpu?.lastDecision?.tick===r.tick?r.cpu.lastDecision:null;
 const draw=(r,key)=>fresh(r)?.draws?.find(d=>(d.id??d.key)===key);
 const pass=d=>d?.ok??d?.passed??d?.pass;
 const roll=d=>d?.roll??d?.value;
 const command=r=>fresh(r)?.commands??r.cpu?.commands??r.cpu?.lastDecision?.commands;
 const ev=(r,type)=>r.cpuDash?.receipt?.events?.find(e=>e.type===type);
 let first=null,chosen=null,enter=null,launch=null,brake=null,idle=null;
 for(let i=0;i<340&&!roundEnded;i++){
   await advance();
   first??=rows.find(r=>fresh(r)&&r.p1.actionState===0&&r.p2.actionState===0&&
     r.p1.pose==="idle"&&r.p2.pose==="idle"&&r.p1.y===r.p2.y&&draw(r,"attack"));
   if(first){
     chosen??=rows.find(r=>r.tick>=first.tick&&fresh(r)&&command(r)?.dash===true&&pass(draw(r,"dash")));
     if(configured===1)break;
   }
   if(chosen){
     enter??=rows.find(r=>r.tick>=chosen.tick&&ev(r,"dash-enter"));
     if(enter&&!launch){
       launch=rows.find(r=>r.tick>=enter.tick&&ev(r,"dash-launch"))??null;
       if(launch&&process.env.BVN_ARCADE_NARUTO_DASH_SHOT)await writeFile(process.env.BVN_ARCADE_NARUTO_DASH_SHOT,await p.screenshot(),{flag:"wx"});
     }
     if(launch)brake??=rows.find(r=>r.tick>launch.tick&&ev(r,"dash-stop"));
     if(brake)idle??=rows.find(r=>r.tick>brake.tick&&ev(r,"dash-idle"));
     if(idle)break;
   }
   const phase=(await read()).a?.phase;
   if(phase?.includes("boundary"))break;
 }
 const media=await p.evaluate(t=>{
   const m=window.__arcadeNarutoDashMedia;
   return {draws:m.draws.filter(e=>e.tick>=t-2),cues:m.cues.filter(e=>e.tick>=t-2)};
 },launch?.tick??Number.MAX_SAFE_INTEGER);
 const summarize=r=>r&&{tick:r.tick,p1:r.p1,p2:r.p2,cpu:r.cpu,cpuDash:r.cpuDash,cpuDashState:r.cpuDashState};
 const firstDraws=first&&{attack:draw(first,"attack"),dash:draw(first,"dash"),jump:draw(first,"jump")};
 const current=await read();
 const path=launch&&brake?rows.filter(r=>r.tick>=launch.tick&&r.tick<=brake.tick)
   .map(r=>({tick:r.tick,x:r.p2.x,y:r.p2.y,frame:r.p2.frame,vecX:r.cpuDashState?.vecX,
     cross:r.cpuDashState?.isCross,energy:r.p2.energy,clamp:r.cpuDash?.receipt?.wallStep})):null;
 console.log(JSON.stringify({mode:20,configured,mission,first:summarize(first),firstDraws,
   chosen:summarize(chosen),enter:summarize(enter),launch:summarize(launch),brake:summarize(brake),idle:summarize(idle),path,media,
   activePhase:current.a?.phase,roundEnded,latest:summarize(rows.at(-1))}));
 assert(first,"INCONCLUSIVE: no genuine initial Naruto idle decision");
 assert(rows.every(r=>r.p2HumanInput===false));
 assert.equal(first.cpu.level??first.cpu.sourceLevel,configured);
 assert.deepEqual([first.p1.id,first.p2.id],["ichigo","naruto"]);
 assert.equal(firstDraws.attack.threshold,configured===1?.5:10);
 const delta=Math.abs(first.p1.x-first.p2.x),opposed=first.p1.facing===-first.p2.facing;
 assert.equal(firstDraws.dash.threshold,delta>200&&first.p2.energy>=40&&opposed?(configured===1?.5:9):0);
 assert.equal(firstDraws.jump.threshold,configured===1?.01:0);
 assert(fresh(first).draws.every(d=>roll(d)>=0&&roll(d)<1&&pass(d)===(roll(d)*10<d.threshold)));
 if(configured===6){
 assert(chosen,"INCONCLUSIVE: natural source high-level dash was not selected in this trial");
 const d=draw(chosen,"dash");assert.equal(d.threshold,9);assert(pass(d)&&roll(d)<.9);
 assert(Math.abs(chosen.p1.x-chosen.p2.x)>200&&chosen.p2.energy>=40&&chosen.p1.facing===-chosen.p2.facing);
 assert(enter&&launch&&brake&&idle,"Source high-level dash was selected but signed F34/F35/F44/F49 did not complete");
 assert(enter.tick>=chosen.tick&&enter.tick<=chosen.tick+2);
 assert.equal(ev(enter,"dash-enter").frame,34);assert.equal(enter.p2.actionState,15);
 assert.equal(enter.p2.energy,chosen.p2.energy-20);assert.equal(enter.p2.energy,80);
 assert(enter.cpuDashState.energyCooldown===24||enter.cpuDashState.energyCooldown===23);
 assert.equal(enter.cpuDashState.canBeHit,false);
 assert.equal(ev(launch,"dash-launch").frame,35);
 assert.equal(launch.cpuDashState.vecX,-20);assert(launch.cpuDashState.isCross&&!launch.cpuDashState.canBeHit);
 assert(launch.cpuDash.fx.some(x=>x.symbol===386&&x.sourceFrame===1)&&launch.cpuDash.shadow.active);
 assert(Math.abs(enter.p2.x-launch.p2.x)<1e-6,"F35 launch sets velocity, not a position teleport");
 assert.equal(launch.p2.y,570);
 assert.equal(ev(brake,"dash-stop").frame,44);assert.equal(brake.p2.actionState,0);
 assert(brake.cpuDashState.canBeHit&&!brake.cpuDashState.isCross);
 assert(brake.p2.x<launch.p2.x-120);
 for(let i=1;i<path.length;i++){
   assert.equal(path[i].y,570);
   const move=path[i].x-path[i-1].x;
   assert(move<=1e-6&&move>=-10-1e-6,"Signed main-floor dash cannot teleport across callbacks");
 }
 assert.equal(ev(idle,"dash-idle").frame,49);assert.equal(idle.p2.frame,1);
 assert.equal(idle.p2.energy,80);assert.equal(idle.p1.hp,enter.p1.hp);assert(!idle.cpuDash.shadow.active);
 assert(media.draws.some(x=>x.width===54&&x.cell.join(",")==="1,1,52,45"));
 assert(media.draws.some(x=>x.width===110&&x.cell.join(",")==="1,1,40,31"));
 assert(media.cues.some(x=>x.running&&x.samples===17952&&x.rate===22050));
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();}
