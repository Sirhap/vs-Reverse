import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
import {observeCityPaint} from "./helpers/training-city-journey.mjs";
if(process.env.BVN_MISSING_CITY==="1"){
 const refused=Symbol("expected signed map refusal");let blocked=0;
 try{
  await withDefaultCpuFight(()=>assert.fail("Missing City foreground must not build the CPU battle"),{chooseMap:async({p,map,until,middle})=>{
   await p.route("**/assets/xianshi/front-panel.png*",r=>{blocked++;return r.abort();});
   await middle(map.board.zones.right);const city=await until(s=>s.board?.map==="xianshi","City selected");await middle(city.board.zones.center);
   for(let i=0;i<400;i++){
    const s=await p.evaluate(()=>({failed:window.bvnCharacterSelectEvidence?.events?.some(e=>e.type==="load-failed"&&e.job?.id==="xianshi"),
      fight:!!window.bvnLocalDuelEvidence}));
    assert(!s.fight);if(s.failed&&blocked){await p.clock.runFor(1000);assert(!await p.evaluate(()=>!!window.bvnLocalDuelEvidence));throw refused;}
    await p.clock.runFor(40);await new Promise(r=>setTimeout(r,6));
   }throw Error("Missing City map did not reach an explicit failed load job");
  }});
 }catch(e){if(e!==refused)throw e;}assert(blocked);console.log(JSON.stringify({blocked,refusedCity:true}));
}else await withDefaultCpuFight(async({p,live})=>{
 assert.deepEqual(live.fight.hp,[1000,1000]);await p.keyboard.down("a");await p.clock.runFor(900);await p.keyboard.up("a");
 const q=await p.evaluate(()=>window.cityFrames?.find(f=>f.actors>=2&&f.front.length===12&&f.front.some(c=>c.alpha===.5)&&f.front.some(c=>c.alpha===1)));
 assert(q,"No independently translucent foreground in ordinary Mode22");console.log(JSON.stringify({mode:22,actors:q.actors,alpha:q.front.map(c=>c.alpha)}));
},{beforeSelection:async({p})=>{
 // The default document is already alive; install the same read-only collector directly.
 await p.evaluate(observeCityPaint);
}});
