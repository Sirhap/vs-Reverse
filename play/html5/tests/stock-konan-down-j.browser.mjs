import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert.equal(url.hostname,"127.0.0.1");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const proof=await p.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import(location.href),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),K=await import("./stock-konan-first-j.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"konan",seat:2,training:true}),h=createTrainingCandidateHooks(e);
  const mk=(id,slot,x,facing,qi)=>({...createLocalStockActor(id,{slot,x,y:570,facing}),qi,energy:100,energyMax:100,fzqi:100});
  const traces=[];
  for(const d of [-1,1])for(const qi of [0,295]){
   const target=mk("ichigo","p1",500+300*d,-d,0);let a=mk("konan","p2",500,d,qi);let rows=[];
   for(let world=1;world<45;world++){
    const c={stage,mode:40,tick:world,outerTick:world,actionEnabled:true,animation:world%2===0,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}};
    a=h.stepActor(a,target,{attack:world===1,down:world===1},c);rows.push([a.frame,a.qi,a.vecX,a.candidateJ?.qiDelta??0]);
   }
   traces.push({d,qi,end:a.qi,gains:rows.filter(r=>r[3]),launch:rows.find(r=>r[0]===270&&r[2]===15*d),endFrame:a.frame});
  }
  const seed={id:"konan",actorSymbol:561,x:100,y:570,facing:1,pose:"idle",frame:1,vecX:0,vecY:0};
  const opt={alive:true,grounded:true,downPack:e.konanDownJ},down={attack:true,down:true};
  const valid=K.enterKonanFirstJ(seed,down,opt),moving=K.enterKonanFirstJ({...seed,pose:"walk",frame:16,vecX:10},down,{...opt,fromWalk:true});
  const reject=[K.enterKonanFirstJ(seed,down,{...opt,downPack:e.konanJ3}),K.enterKonanFirstJ(seed,down,{...opt,grounded:false}),K.enterKonanFirstJ(seed,{...down,jump:true},opt),moving].every(q=>q===null);
  const go=f=>{let s=K.enterKonanFirstJ(seed,{attack:true},opt);while(s.frame<169)s=K.stepKonanFirstJ(s,{animation:true});s=K.stepKonanFirstJ(s,{chainPack:e.konanJ2,input:{attack:true}});while(s.frame<f)s=K.stepKonanFirstJ(s,{animation:true});return K.stepKonanFirstJ(s,{chainPack:e.konanJ2,downPack:e.konanDownJ,input:down}).frame;};
  const pins={bounds:[198,199,206,207].map(go),reject,start:valid?.frame,markers:[272,273,274,275,276].filter(f=>e.konanDownJ.attackArea(f,0,0,1)),shared:e.konanDownJ.sound(270)===e.konanJ3.sound(227)&&e.konanDownJ.sound(272)===e.konanJ3.sound(231)};
  e.dispose();return {traces,pins};
 });
 console.log(JSON.stringify(proof));
 assert.deepEqual(proof.pins,{bounds:[198,269,269,207],reject:true,start:269,markers:[273,274,275],shared:true});
 for(const t of proof.traces){assert.equal(t.end,Math.min(300,t.qi+10));assert.equal(t.endFrame,1);assert.deepEqual(t.gains,[[270,Math.min(300,t.qi+10),15*t.d,10]]);assert(t.launch);}
 const bad=await browser.newPage({serviceWorkers:"block"});await bad.route("**/stock-konan-down-j/actor.png*",r=>r.abort());await bad.goto(new URL("core/original-stock-konan.mjs",url).href);
 assert(await bad.evaluate(async()=>{const M=await import("./original-stock-konan.mjs"),first=await M.loadOriginalKonanFirstJ(),extra=await M.loadKonanTrainingExtras(undefined,first);const ok=M.isOriginalKonanSecondJ(extra.fields.konanJ2)&&M.isOriginalKonanThirdJ(extra.fields.konanJ3)&&!extra.fields.konanDownJ;extra.dispose();first.dispose();return ok;}));await bad.close();
}finally{await browser.close();}
