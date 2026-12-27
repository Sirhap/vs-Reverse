import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{const p=await b.newPage();await p.goto(new URL("assets/stock-chad-throw1/manifest.json",url).href);
 const all=await p.evaluate(async root=>{
  const {loadOriginalArcadeSecondFighter}=await import(root+"original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import(root+"stock-training-candidate-lane.mjs"),
   {createLocalStockActor}=await import(root+"local-duel-actors.mjs"),{XIANSHI_STAGE}=await import(root+"xianshi-stage.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"chad",seat:2,training:true}),h=createTrainingCandidateHooks(e),mk=(id,slot,x,facing,qi)=>({...createLocalStockActor(id,{slot,x,y:570,facing}),qi,fzqi:100});
  const out=[];for(const [initial,guard] of [[0,false],[295,false],[0,true]])for(const face of [-1,1]){
   let p1=mk("ichigo","p1",500+21*face,-face,initial),p2=mk("chad","p2",500,face,initial),hits=[],freeze=0,world=0,stopped=[],guarded=false;
   for(let i=0;i<230&&hits.length<2;i++){
    if(freeze>1){freeze--;continue;}world++;
    const c={mode:40,stage:XIANSHI_STAGE,animation:world%2===0,actionEnabled:true,tick:world,outerTick:i+1,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}};
    p1=h.stepActor(p1,p2,guard?{down:true}:{},c);if(!hits.length&&p1.active==="guard"&&p1.frame===756)guarded=true;p2=h.stepActor(p2,p1,i<(guard?11:5)?{[face===-1?"left":"right"]:true,attack:i>=(guard?8:2)}:{},c);
    ({p1,p2}=h.pushBodies(p1,p2));const pair=h.resolveContacts(p1,p2,c);({p1,p2}=pair);freeze=pair.freeze;
    if(hits.length===1&&!pair.contacts.length)stopped.push(p1.frame);
    if(pair.contacts.length)hits.push([pair.contacts[0].id,pair.contacts[0].sourceFrame,p1.hp,p2.qi,p1.qi,freeze,p1.vecX,p1.vecY,p1.actionState]);}
   out.push({initial,guard,guarded,face,hits,stopped});}
  const far=[-1,1].map(face=>{
   const p1=mk("ichigo","p1",500+145*face,-face,0),p2=mk("chad","p2",500,face,0),c={mode:40,stage:XIANSHI_STAGE,animation:true,actionEnabled:true,tick:2,outerTick:1,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}};
   const n=h.stepActor(p2,p1,{[face===-1?"left":"right"]:true,attack:true},c);return [n.active,n.frame,n.actionLabel,n.chadThrow??null];
  });e.dispose();return {out,far};
 },new URL("core/",url).href);
 console.log(JSON.stringify(all));assert.deepEqual(all.far,[["candidate-j",163,"砍1",null],["candidate-j",163,"砍1",null]]);for(const {initial,guard,guarded,face,hits,stopped} of all.out){assert.equal(guarded,guard);assert.deepEqual(hits[0],["sh1",506,1000,Math.min(300,initial+10),initial,24,0*face,0,21]);assert.deepEqual(hits[1],["sh12",514,950,Math.min(300,initial+18.5),Math.min(300,initial+4),24,5*face,0,21]);assert(stopped.length&&stopped.every(f=>f===777));}
}finally{await b.close();}
