import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{const p=await b.newPage();await p.goto(new URL("assets/stock-uryuu-throw-1/manifest.json",url).href);
 const all=await p.evaluate(async root=>{
  const {loadOriginalArcadeSecondFighter}=await import(root+"original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import(root+"stock-training-candidate-lane.mjs"),
   {createLocalStockActor}=await import(root+"local-duel-actors.mjs"),{XIANSHI_STAGE}=await import(root+"xianshi-stage.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"uryuu",seat:2,training:true}),h=createTrainingCandidateHooks(e),mk=(id,slot,x,facing,qi)=>({...createLocalStockActor(id,{slot,x,y:570,facing}),qi,fzqi:100});
  const out=[];for(const kind of [1,2])for(const initial of [0,295])for(const face of [-1,1]){
   let p1=mk("ichigo","p1",500+21*face,-face,initial),p2=mk("uryuu","p2",500,face,initial),hits=[],freeze=0,world=0,stopped=[];
   for(let i=0;i<230&&hits.length<(kind===1?2:3);i++){
    if(freeze>1){freeze--;continue;}world++;
    const c={mode:40,stage:XIANSHI_STAGE,animation:world%2===0,actionEnabled:true,tick:world,outerTick:i+1,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}};
    p1=h.stepActor(p1,p2,{},c);p2=h.stepActor(p2,p1,i<5?{[face===-1?"left":"right"]:true,[kind===1?"attack":"skill"]:i>=2}:{},c);
    ({p1,p2}=h.pushBodies(p1,p2));const pair=h.resolveContacts(p1,p2,c);({p1,p2}=pair);freeze=pair.freeze;
    if(hits.length===1&&!pair.contacts.length)stopped.push(p1.frame);
    if(pair.contacts.length)hits.push([pair.contacts[0].id,pair.contacts[0].sourceFrame,p1.hp,p2.qi,p1.qi,freeze,p1.vecX,p1.vecY,p1.actionState]);}
   out.push({kind,initial,face,hits,stopped});}
  const far=[-1,1].flatMap(face=>[false,true].map(skill=>{
   const p1=mk("ichigo","p1",500+145*face,-face,0),p2=mk("uryuu","p2",500,face,0),c={mode:40,stage:XIANSHI_STAGE,animation:true,actionEnabled:true,tick:2,outerTick:1,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}};
   const n=h.stepActor(p2,p1,{[face===-1?"left":"right"]:true,[skill?"skill":"attack"]:true},c);return [n.active,n.frame,n.actionLabel,n.uryuuThrow??null,skill];
  }));e.dispose();return {out,far};
 },new URL("core/",url).href);
 console.log(JSON.stringify(all));for(const {kind,initial,face,hits,stopped} of all.out){assert.equal(hits.length,kind===1?2:3);assert.deepEqual(hits[0].slice(0,6),["sh"+kind,kind===1?452:475,1000,Math.min(300,initial+15),initial,24]);assert.deepEqual(hits.map(x=>x.slice(0,3)),kind===1?[["sh1",452,1000],["sh12",457,950]]:[["sh2",475,1000],["sh22",481,980],["sh23",494,830]]);assert.deepEqual(hits.map(x=>x.slice(3).map(n=>n===0?0:n)),kind===1?[[Math.min(300,initial+15),initial,24,0,0,21],[Math.min(300,initial+23.5),Math.min(300,initial+4),24,5*face,0,21]]:[[Math.min(300,initial+15),initial,24,0,0,21],[Math.min(300,initial+18.4),Math.min(300,initial+1.6),3,-3*face,-12,21],[Math.min(300,initial+33.4),Math.min(300,initial+13.6),24,0,-18,22]]);assert(stopped.every(f=>f===777));}assert(all.far.every(x=>x[0]===(x[4]?"uryuu-ground-u":"candidate-j")&&x[2]===(x[4]?"招1":"砍1")&&x[3]===null));
}finally{await b.close();}
