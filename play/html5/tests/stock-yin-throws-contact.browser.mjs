import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const out=await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs");
  const e=await R.loadOriginalArcadeSecondFighter({id:"yin",seat:2,training:true}),h=H.createTrainingCandidateHooks(e),out=[];
  if(!e?.yinThrows||!h)throw Error("missing signed Yin throw owner");
  for(const face of [-1,1])for(const kind of [1,2]){
   let w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"yin",{...pos,x:500+(pos.slot==="p1"?20*face:0),facing:pos.slot==="p1"?-face:face}),hp:1000,hpMax:1000,qi:0,energy:100,energyMax:100,fzqi:100})});
   const hits=[],starts=[];let before=null;
   for(let i=0;i<450;i++){
    let input={};if(i===20)input={...(face===1?{right:true}:{left:true}),...(kind===1?{attack:true}:{skill:true})};
    w=D.stepLocalDuel(w,[{},input],h);const a=w.p2;
    if(a.actionLabel!==before){starts.push([a.frame,a.actionLabel]);before=a.actionLabel;}
    for(const z of w.contacts)hits.push([z.id,z.sourceFrame,z.hitType,z.hpAfter,w.p2.qi,w.p1.qi,z.hurtVelocity.x,z.hurtVelocity.y,w.freeze]);
    if(i>180&&a.pose==="idle"&&w.p1.pose==="idle")break;
   }
   out.push({face,kind,hits,starts,final:[w.p1.hp,w.p2.hp,w.p2.qi,w.p1.qi,w.p2.energy,w.p1.energy,w.p2.frame]});
  }
  e.dispose();return out;
 });
 for(const v of out){
  console.log(JSON.stringify(v));assert.deepEqual(v.hits.map(x=>[x[0],x[1],x[2],x[3],x[6]+0,x[8]]),v.kind===1?[["sh1",536,11,1000,0,24],["sh12",541,3,950,5*v.face,24]]:[
   ["sh2",554,11,1000,0,24],["sh22",560,1,970,0,3],["sh22",564,1,940,0,3],["sh22",568,1,910,0,3],["sh22",572,1,880,0,3],["sh23",576,1,850,10*v.face,3]]);
  assert.deepEqual(v.hits.map(x=>x[7]),Array(v.hits.length).fill(0));assert(Math.abs(v.final[2]-(v.kind===1?18.5:35.5))<1e-8&&Math.abs(v.final[3]-(v.kind===1?4:12))<1e-8);assert.deepEqual(v.final.slice(4),[100,100,1]);
 }
}finally{await b.close();}
