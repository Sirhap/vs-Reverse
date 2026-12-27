import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage();await p.goto(new URL("assets/stock-renji-throw2/manifest.json",url).href);
 const all=await p.evaluate(async root=>{
  const {loadOriginalArcadeSecondFighter}=await import(root+"original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import(root+"stock-training-candidate-lane.mjs"),
   {createLocalStockActor}=await import(root+"local-duel-actors.mjs"),{XIANSHI_STAGE}=await import(root+"xianshi-stage.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"renji",seat:2}),h=createTrainingCandidateHooks(e),mk=(id,slot,x,facing,qi)=>({...createLocalStockActor(id,{slot,x,y:570,facing}),qi,fzqi:100});
  const out=[];for(const [key,initial] of [["attack",0],["skill",0],["skill",295]])for(const face of [-1,1]){
   let p1=mk("ichigo","p1",500+21*face,-face,initial),p2=mk("renji","p2",500,face,initial),hits=[],freeze=0,world=0;
   for(let i=0;i<200&&hits.length<2;i++){
    if(freeze>1){freeze--;continue;}world++;
    const c={mode:40,stage:XIANSHI_STAGE,animation:world%2===0,actionEnabled:true,tick:world,outerTick:i+1,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}};
    p1=h.stepActor(p1,p2,{},c);p2=h.stepActor(p2,p1,i===0?{[face===-1?"left":"right"]:true,[key]:true}:{},c);
    ({p1,p2}=h.pushBodies(p1,p2));const pair=h.resolveContacts(p1,p2,c);({p1,p2}=pair);freeze=pair.freeze;
    if(pair.contacts.length)hits.push([pair.contacts[0].id,p1.hp,p2.qi,p1.qi,freeze,p1.vecX,p1.vecY,p1.actionState]);}
   out.push({key,initial,face,hits});}e.dispose();return out;
 },new URL("core/",url).href);
 for(const {key,initial,face,hits} of all){
  assert.deepEqual(hits[0],["sh2",1000,initial,initial,24,0*face,0,21]);const second=key==="skill";
  assert.deepEqual(hits[1],[second?"sh22":"sh12",second?850:950,Math.min(300,initial+(second?15:8.5)),Math.min(300,initial+(second?12:4)),24,(second?5:7)*face,second?-14:0,second?22:21]);
 }console.log(JSON.stringify(all));
}finally{await b.close();}
