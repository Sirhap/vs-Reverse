// Real local-mode timeout after a genuine ordinary J with positive overlap.
// Playwright controls only browser scheduling and physical inputs, never HP.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { writeFile } from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^https?:$/.test(url.protocol)&&!url.username&&!url.password);
url.searchParams.set("mode","local-duel");url.searchParams.set("opening","original");url.searchParams.set("result","original");
const p2=process.env.BVN_WINNER_SEAT==="2";
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:["--no-sandbox"]});
try{
 const context=await browser.newContext({isMobile:true,hasTouch:true,viewport:{width:844,height:390}});
 const p=await context.newPage(), errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 await p.addInitScript(()=>{
  const voices=[];Object.defineProperty(window,"__observedWinnerAudio",{get:()=>voices.slice()});
  const start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args){
   const v=start.apply(this,args);
   if(this.buffer)voices.push([this.buffer.sampleRate,this.buffer.length,this.buffer.numberOfChannels,this.context.state]);
   return v;
  };
 });
 const date=new Date("2026-12-19T03:15:00Z");
 await p.clock.install({time:date});
 await p.clock.pauseAt(new Date(+date+1000));
 await p.goto(url.href);
 await p.locator("[data-round-start]").tap({timeout:15000});
 await p.clock.runFor(2800);
 const cdp=await context.newCDPSession(p);
 const point=async(code,id)=>{
  const v=await p.locator('#local-duel-controls [data-key='+code+']').boundingBox();
  assert(v&&v.width>=36);
  return {id,x:Math.round(v.x+v.width/2),y:Math.round(v.y+v.height/2)};
 };
 const last=()=>p.evaluate(()=>window.bvnLocalDuelEvidence.rows.at(-1));
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[await point("KeyD",1),await point("ArrowLeft",2)]});
 for(let i=0;i<45;i++){
  await p.clock.runFor(17);
  const v=await last();
  if(v.p2.x-v.p1.x <= (p2?46:50)) break;
 }
 await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 await p.clock.runFor(50);
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[await point(p2?"Numpad1":"KeyJ",3)]});
 await p.clock.runFor(39);
 await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 await p.clock.runFor(600);
 const damage=await last();
 assert.equal(p2?damage.p1.hp:damage.p2.hp,p2?980:960);
 assert.equal(p2?damage.p2.hp:damage.p1.hp,1000);
 await p.clock.runFor(59600);
 let success;
 for(let i=0;i<240;i++){
  await p.clock.runFor(25);
  const out=await p.evaluate(()=>{
   const w=window.bvnLocalDuelEvidence;
   return {r:w.rows.at(-1),card:w.result,camera:w.winnerCamera,sounds:window.__observedWinnerAudio};
  });
  if(out.r.winnerPose?.frame!==(p2?1220:963)||out.card?.kind!=="winner"||out.card.frame!==56)continue;
  const seat=p2?2:1;
  assert.deepEqual([out.r.result.p1Wins,out.r.result.p2Wins],p2?[0,1]:[1,0]);
  assert.equal(out.r.winnerPose.seat,seat);
  assert.equal(out.camera.seat,seat);
  assert.equal(out.camera.zoom,3.5);
  assert(out.camera.displayedScale>2.5);
  const sound=p2?55532:58204;
  assert.deepEqual(out.sounds.filter(a=>a[1]===sound),[[22050,sound,p2?2:1,"running"]]);
  assert.deepEqual(out.sounds.filter(a=>a[1]===12960),[[11025,12960,1,"running"]]);
  assert.deepEqual(errors,[]);
  success=out;
  break;
 }
 assert(success,"missing real winner pose/card/voice");
 const screenshot=process.env.BVN_WINNER_SCREENSHOT ? await p.screenshot() : null;
 if(process.env.BVN_REQUIRE_WINNER_TRANSFER==="1"){
   let returned=false;
   for(let i=0;i<320;i++){
     await p.clock.runFor(25);
     const row=await last();
     if(row.round===2){
       const rows=await p.evaluate(()=>window.bvnLocalDuelEvidence.rows);
       assert(rows.some(a=>a.transitionFrame===10));
       assert(rows.some(a=>a.transitionFrame===26));
       assert(rows.some(a=>a.transitionFrame===45));
       assert.equal(row.p1.hp,1000);
       assert.equal(row.p2.hp,1000);
       assert.equal(row.clockTime,60);
       assert(!row.selectPending);
       returned=true;break;
     }
   }
   assert(returned,"verified original transition did not lead to next round");
 }
 if(screenshot)await writeFile(process.env.BVN_WINNER_SCREENSHOT,screenshot,{flag:"wx"});
 console.log(JSON.stringify({result:"pass",seat:p2?2:1,pose:success.r.winnerPose,card:success.card,
  focus:success.camera,sounds:success.sounds,transfer:process.env.BVN_REQUIRE_WINNER_TRANSFER==="1"}));
}finally{await browser.close();}
