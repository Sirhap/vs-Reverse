import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const out=await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),
   D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs");
  const e=await R.loadOriginalArcadeSecondFighter({id:"ikkaku",seat:2,training:true}),h=H.createTrainingCandidateHooks(e),out=[];
  for(const face of [-1,1])for(const gap of [270,300,330,360,390])for(const source of [32,35,36]){
   let w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({
    ...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"ikkaku",{...pos,x:500+(pos.slot==="p1"?gap*face:0),facing:pos.slot==="p1"?-face:face}),
    hp:1000,hpMax:1000,qi:0,energy:100,energyMax:100,fzqi:100})});
   const hit=[],receipt=[],trace=[];let launched=false,attacked=false;
   for(let i=0;i<240;i++){
    const a=w.p2,input={};if(i===5)input.jump=true;
    if(!launched&&a.pose==="jump"&&a.y<563){input.dash=true;launched=true;}
    const attack=!attacked&&a.active==="dash"&&a.frame===source;
    if(attack)attacked=true;
    w=D.stepLocalDuel(w,[{attack},input],h);
    if(w.p1.frame===131)trace.push([w.p1.x,w.p1.y,w.p2.x,w.p2.y,w.p2.frame,w.p2.isAllowBeHit]);
    for(const z of w.contacts)hit.push([z.sourceFrame,z.hpAfter,a.frame,w.p2.active,w.p2.ikkakuDashReceipt?.phase]);
    if(w.p2.ikkakuDashReceipt&&a.ikkakuDashReceipt!==w.p2.ikkakuDashReceipt&&w.p2.ikkakuDashReceipt.events.length)receipt.push([w.p2.ikkakuDashReceipt.frame,w.p2.ikkakuDashReceipt.phase]);
    if(i>35&&w.p1.pose==="idle"&&w.p2.pose==="idle"&&w.p2.y===570)break;
   }
   out.push({face,gap,source,hit,receipt,trace,endReceipt:w.p2.ikkakuDashReceipt?.phase??null,final:[w.p2.hp,w.p2.y,w.p2.pose]});
  }e.dispose();return out;
 });
 for(const row of out)console.log(JSON.stringify(row));
 assert(out.every(r=>r.receipt.some(q=>q[0]===28)&&r.receipt.some(q=>q[0]===38)));
 for(const r of out){
  const expected=r.source!==32&&r.gap<=330;
  assert.deepEqual(r.hit,expected?[[131,960,r.source===35?38:39,"candidate-hurt","hurt"]]:[]);
  assert.deepEqual(r.final,[expected?960:1000,570,"idle"]);
  assert(r.receipt.some(q=>q[1]===(expected?"hurt":"idle")));assert.equal(r.endReceipt,expected?null:"idle");
 }
}finally{await b.close();}
