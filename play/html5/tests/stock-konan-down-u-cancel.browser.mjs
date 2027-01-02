import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert.equal(url.hostname,"127.0.0.1");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const proof=await p.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import(location.href),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),K=await import("./stock-konan-first-j.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"konan",seat:2,training:true}),h=createTrainingCandidateHooks(e),mk=(id,slot,x,facing,qi)=>({...createLocalStockActor(id,{slot,x,y:570,facing}),qi,energy:100,energyMax:100,fzqi:100}),ctx=w=>({stage,mode:40,tick:w,outerTick:w,actionEnabled:true,animation:w%2===0,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}}),DU={down:true,skill:true},UP={up:true,attack:true},U={skill:true};
  const {konanDownU:downUPack,konanUpJ:upPack,konanGroundU:uPack,konanDownJ:downPack}=e,options={alive:true,grounded:true,downUPack},opts={downUPack,upPack,uPack};
  const state=f=>{let s=K.enterKonanFirstJ({id:"konan",actorSymbol:561,x:100,y:570,facing:1,pose:"idle",frame:1,vecX:0,vecY:0},DU,options);while(s.frame<f)s=K.stepKonanFirstJ(s,{animation:true});return s;};
  const windows=[456,457,465,466].map(f=>[UP,U].map(input=>K.stepKonanFirstJ(state(f),{...opts,input}).frame));
  const s=state(457),negative=[{input:{...UP,down:true}},{input:{...UP,jump:true}},{input:{...U,up:true}},{input:DU},{input:UP,upPack:downPack},{input:U,uPack:downPack},{input:UP,downUPack:downPack},{input:U,downUPack:downPack},{input:UP,worldRan:false},{input:U,worldRan:false}].every(o=>K.stepKonanFirstJ(s,{...opts,...o})?.frame===457);
  const primary=K.stepKonanFirstJ(s,{...opts,input:{...UP,skill:true},animation:true}),gainU=K.stepKonanFirstJ(s,{...opts,input:U,animation:true});
  const paths=[];
  for(const d of [-1,1])for(const [input,entry,qiDelta] of [[UP,329,10],[U,390,5]])for(const qi of [0,295]){
   const target=mk("ichigo","p1",500+200*d,-d,0);let a=mk("konan","p2",500,d,qi),rows=[],issued=false;
   for(let world=1;world<180;world++){
    const issue=!issued&&a.frame===457;issued||=issue;
    a=h.stepActor(a,target,world===1?DU:issue?input:{},ctx(world));rows.push({frame:a.frame,qi:a.qi,delta:a.candidateJ?.qiDelta??0,child:a.konanDownUChildren?.[0]??null});
   }
   const child=rows.filter(r=>r.child),first=child[0].child,entered=rows.find(r=>r.frame===entry||r.frame===entry+1),onEnd=rows.find((r,i)=>i>0&&rows[i-1].child&&!r.child);
   paths.push({d,entry,qiDelta,qi,end:a.qi,gains:rows.filter(r=>r.delta).map(r=>[r.frame,r.qi,r.delta]),first:[first.frame,first.x,first.y,first.facing],frames:[...new Set(child.map(r=>r.child.frame))],stable:child.every(r=>r.child.id===first.id&&r.child.x===first.x&&r.child.y===first.y&&!r.child.isApplyG&&!r.child.vecX&&!r.child.vecY),atCancel:entered?.child?.frame??null,endParent:onEnd?.frame??null,endChildren:a.konanDownUChildren.length});
  }
  e.dispose();return {windows,negative,priority:[primary.frame,primary.qiDelta,gainU.frame,gainU.qiDelta],paths};
 });
 console.log(JSON.stringify(proof));
 assert.deepEqual(proof.windows,[[456,456],[329,390],[329,390],[466,466]]);
 assert(proof.negative);assert.deepEqual(proof.priority,[330,10,391,5]);
 for(const r of proof.paths){
  const first=Math.min(300,r.qi+10),end=Math.min(300,first+r.qiDelta);
  assert.deepEqual(r.gains,[[443,first,10],[r.entry+1,end,r.qiDelta]]);assert.equal(r.end,end);
  assert.deepEqual(r.first,[2,500+200*r.d,527.95,r.d]);assert.deepEqual(r.frames,Array.from({length:28},(_,i)=>i+2));
  assert(r.stable&&r.atCancel>=9&&r.atCancel<=10&&r.endParent>r.entry&&r.endParent<r.entry+30);assert.equal(r.endChildren,0);
 }
}finally{await browser.close();}
