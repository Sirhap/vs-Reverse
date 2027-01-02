// Controlled counterpart to the unseeded T73 defense stop. Keep the natural
// input sequence and let the real COM1 controller sample and execute the guard.
import assert from "node:assert/strict";
export async function installSasukeGuardReplay(p,lines){
 const defenseLine=lines.findIndex(l=>l.includes('sample("heldDefense"'))+1;
 const attackLine=lines.findIndex(l=>l.includes('sample("attack"'))+1;
 assert(defenseLine>0&&attackLine>0);
 await p.addInitScript(({defenseLine,attackLine})=>{
  Error.stackTraceLimit=50;
  const native=Math.random,c={mission:0,attack:null,attempt:null};
  Math.random=()=>{
   const stack=Error().stack??"";
   if(!c.mission&&stack.includes("initSingle")){c.mission++;return .9;}
   const a=window.bvnStockArcadeEvidence,g=window.bvnStockCandidateIntro?.ground;
   if(a?.phase!=="candidate-active"||a.mission?.index!==0||a.mission.p2.fighter!=="sasuke"||!stack.includes("sampleArcadeCandidateNeutral"))return native();
   // In the natural trial Sasuke's first J was interrupted at T42.
   if(!c.attack&&g?.tick===35&&stack.includes("stock-arcade-candidate-ai.mjs:"+attackLine+":")){
    c.attack={tick:g.tick,roll:.001};return .001;
   }
   if(!c.attempt&&g?.contacts.length===1&&g.p1.frame===128&&stack.includes("stock-arcade-candidate-ai.mjs:"+defenseLine+":")){
    c.attempt={tick:g.tick,frame:g.p1.frame,roll:.001};return .001;
   }
   return .95;
  };
  Object.defineProperty(window,"__sasukeGuardControl",{get:()=>c});
 },{defenseLine,attackLine});
}
export async function replaySasukeGuard({p,read,check,boundary,save,settings,mission,stop}){
 const rows=[],keys=[];
 let state,done=false;
 const update=async ms=>{
  await p.clock.runFor(ms);state=await read();check();
  const g=state.c?.ground;
  if(!g||g.tick===rows.at(-1)?.tick)return;
  rows.push({tick:g.tick,p1:g.p1,p2:g.p2,score:g.score,freeze:g.freeze,contacts:g.contacts,
   decision:g.decisions.at(-1),fx:g.enemyGuard,reason:g.reason});
  done=g.contacts.length>=2&&g.p1.pose==="idle"&&g.p2.pose==="idle"&&g.p2.hittable&&g.p2.energy>=100&&!g.freeze;
 };
 const key=async(code,down)=>{keys.push([rows.at(-1)?.tick,code,down]);await p.keyboard[down?"down":"up"](code);};
 // Replay the observed key edges by world tick. Browser startup can shift
 // the first requestAnimationFrame relative to the Playwright clock.
 const until=async tick=>{
  for(let i=0;i<60&&(rows.at(-1)?.tick??0)<tick;i++)await update(16);
  assert.equal(rows.at(-1)?.tick,tick);
 };
 await update(0);await until(1);
 await key("KeyD",true);await until(34);await key("KeyD",false);
 await key("KeyJ",true);await until(36);await key("KeyJ",false);
 await until(66);
 await key("KeyJ",true);await until(68);await key("KeyJ",false);
 for(let i=0;i<180&&!done&&!stop()&&!boundary(state)&&!rows.at(-1)?.reason;i++){
  await update(16);
  if(process.env.BVN_SASUKE_GUARD_SHOT&&rows.at(-1)?.freeze===3&&rows.at(-1).contacts.length===2)
   await p.screenshot({path:process.env.BVN_SASUKE_GUARD_SHOT});
 }
 const {control,media}=await p.evaluate(()=>({control:window.__sasukeGuardControl,media:window.__firstNaturalMedia}));
 const reason=rows.at(-1)?.reason??stop(),status=reason||boundary(state)?"BOUNDARY":done?"PASS":"INCONCLUSIVE";
 await save({status,scope:"controlled Mode20 CPU Sasuke guard, physical D/J/J",settings,mission,control,keys,rows,reason,media});
 if(status!=="PASS"){process.exitCode=2;return;}
 assert.equal(control.mission,1);assert(control.attack&&control.attempt);
 assert.deepEqual(media.p2Inputs,[]);
 assert.deepEqual(media.keys.map(k=>[k.type,k.code]),keys.map(([,code,down])=>[down?"keydown":"keyup",code]));
 const at=tick=>rows.find(r=>r.tick===tick),guarded=at(74);
 assert.deepEqual([at(36).decision.action,at(38).p2.frame,at(40).p2.frame,at(42).p2.frame],["attack",162,163,798]);
 assert.deepEqual([at(42).p2.hp,at(70).decision.action,at(72).decision.action],[460,"defense","defense"]);
 assert(Math.abs(at(73).p1.x-484.35)<1e-6&&Math.abs(at(73).p2.x-523.85)<1e-6);
 assert.deepEqual([at(73).p1.frame,at(73).p2.frame,at(73).p2.defenseActive],[130,780,true]);
 assert.deepEqual([guarded.p2.frame,guarded.p2.guardHold,guarded.p2.hitGap,guarded.freeze],[781,5,4,3]);
 assert.deepEqual([guarded.p2.energy,guarded.p2.energyCooldown,guarded.p2.vecX,guarded.p2.dampingX],[92,24,3,1]);
 assert.deepEqual([guarded.p2.qi,guarded.score],[6.4,32]);
 assert(guarded.fx.effects.some(e=>e.source===603));
 assert(media.fx.some(e=>e.tick===74&&e.symbol===603));
 const sounds=media.audio.filter(e=>e.event==="start"&&e.tick>=72&&[13750,13824].includes(e.samples));
 assert.deepEqual(sounds.map(e=>[e.samples,e.rate,e.channels,e.running,e.loop]),[[13750,22050,1,true,false]]);
 for(const frame of [780,781,782,783,786]){
  const r=rows.find(r=>r.p2.frame===frame);assert(r);
  assert(media.guardPaint.some(e=>e.tick===r.tick&&e.source[1]===([782,783].includes(frame)?58:1)));
 }
 const end=rows.at(-1);
 assert.deepEqual([end.p1.hp,end.p2.hp,end.p2.energy,end.score,end.p2.hitGap,end.fx.effects.length],[500,458,100,32,0,0]);
 assert.deepEqual(rows.at(-1).contacts.map(h=>[h.frame,h.kind,h.hpAfter]),[[131,undefined,460],[131,"block",458]]);
}
