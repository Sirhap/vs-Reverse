import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const result=await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs"),J=await import("./stock-didala-first-j.mjs");
  const entry=await R.loadOriginalArcadeSecondFighter({id:"didala",seat:2,training:true}),hooks=H.createTrainingCandidateHooks(entry),out=[];
  for(const face of [-1,1])for(const [origin,source,route,target] of [["j1",130,"u",301],["j2",148,"u",301],["j3",168,"u",301],["j1",129,"u-reject",301],["j2",148,"up",250],["j3",168,"down",215],["wj",260,"down",215],["j2",148,"dash",29],["j3",168,"dash",29],["wj",260,"dash",29],["j1",130,"up-reject",250]]){
   let w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"didala",{...pos,x:500+(pos.slot==="p1"?-160*face:0),facing:pos.slot==="p1"?face:-face}),facing:pos.slot==="p2"?face:-face,hp:1000,hpMax:1000,qi:0,energy:100,fzqi:100})});
   let fired=false,admitted=null,pre=null,sawIdle=false;
   for(let i=0;i<180;i++){
    let keys=i<18?{}:fired?{}:origin==="wj"?{up:true,attack:true}:{attack:true};
    if(w.p2.frame===source&&!fired){fired=true;pre={frame:w.p2.frame,qi:w.p2.qi,energy:w.p2.energy,grant:J.hasDidalaGroundChainGrant(w.p2.candidateJ,route.startsWith("u-")||route==="u"?"u":route==="up-reject"?"up-j":route==="up"?"up-j":route==="down"?"down-j":"dash")};keys=route==="u"||route==="u-reject"?{skill:true}:route==="dash"?{dash:true}:route==="down"?{down:true,attack:true}:{up:true,attack:true};}
    w=D.stepLocalDuel(w,[{},keys],hooks);
    if(fired&&w.p2.frame===1){sawIdle=true;break;}
    if(fired&&w.p2.frame>=target&&w.p2.frame<=target+1){admitted={frame:w.p2.frame,qi:w.p2.qi,energy:w.p2.energy,active:w.p2.active};break;}
   }
   out.push({face,origin,source,route,pre,admitted,sawIdle});
  }
  entry.dispose();return out;
 });
 for(const r of result){assert(r.pre);if(r.route.endsWith("-reject")){assert.equal(r.pre.grant,false);assert.equal(r.admitted,null);assert(r.sawIdle);continue;}assert(r.pre.grant&&r.admitted&&!r.sawIdle);if(r.route==="dash"){assert.equal(r.admitted.active,"candidate-dash");assert.equal(r.admitted.energy,80);}}
 console.log(JSON.stringify(result));
}finally{await b.close();}
