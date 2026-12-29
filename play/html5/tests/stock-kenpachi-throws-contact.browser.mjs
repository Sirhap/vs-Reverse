import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{const p=await b.newPage();await p.goto(new URL("assets/stock-kenpachi-throw1/manifest.json",url).href);
 const all=await p.evaluate(async root=>{
  const {loadOriginalArcadeSecondFighter}=await import(root+"original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import(root+"stock-training-candidate-lane.mjs"),
   {createLocalStockActor}=await import(root+"local-duel-actors.mjs"),{XIANSHI_STAGE}=await import(root+"xianshi-stage.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"kenpachi",seat:2,training:true}),h=createTrainingCandidateHooks(e),mk=(id,slot,x,facing,qi)=>({...createLocalStockActor(id,{slot,x,y:570,facing}),qi,fzqi:100});
  const out=[];for(const kind of [1,2])for(const initial of [0,295])for(const face of [-1,1]){
   let p1=mk("ichigo","p1",500+21*face,-face,initial),p2=mk("kenpachi","p2",500,face,initial),hits=[],freeze=0,world=0,stopped=[];
   for(let i=0;i<230&&hits.length<(kind===1?2:4);i++){
    if(freeze>1){freeze--;continue;}world++;
    const c={mode:40,stage:XIANSHI_STAGE,animation:world%2===0,actionEnabled:true,tick:world,outerTick:i+1,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}};
    p1=h.stepActor(p1,p2,{},c);p2=h.stepActor(p2,p1,i<5?{[face===-1?"left":"right"]:true,[kind===1?"attack":"skill"]:i>=2}:{},c);
    ({p1,p2}=h.pushBodies(p1,p2));const pair=h.resolveContacts(p1,p2,c);({p1,p2}=pair);freeze=pair.freeze;
    if(hits.length===1&&!pair.contacts.length)stopped.push(p1.frame);
    if(pair.contacts.length)hits.push([pair.contacts[0].id,pair.contacts[0].sourceFrame,p1.hp,p2.qi,p1.qi,freeze,p1.vecX,p1.vecY,p1.actionState]);}
   out.push({kind,initial,face,hits,stopped});}
  const far=[-1,1].flatMap(face=>[false,true].map(skill=>{
   const p1=mk("ichigo","p1",500+145*face,-face,0),p2=mk("kenpachi","p2",500,face,0),c={mode:40,stage:XIANSHI_STAGE,animation:true,actionEnabled:true,tick:2,outerTick:1,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}};
   const n=h.stepActor(p2,p1,{[face===-1?"left":"right"]:true,[skill?"skill":"attack"]:true},c);return [n.active,n.frame,n.actionLabel,n.kenpachiThrow??null,skill];
  }));e.dispose();return {out,far};
 },new URL("core/",url).href);
 console.log(JSON.stringify(all));for(const {kind,initial,face,hits,stopped} of all.out){
   assert.deepEqual(hits.map(h=>h.slice(0,3)),kind===1?[["sh1",491,1000],["sh12",496,950]]:[["sh2",513,1000],["sh22",519,970],["sh22",524,940],["sh23",535,840]]);
   const sequence=kind===1?[0,50]:[0,30,30,100];let caster=initial,target=initial;for(const [i,power] of sequence.entries()){caster=Math.min(300,caster+Math.min(15,power*.17));target=Math.min(300,target+Math.min(20,power*.08));assert(Math.abs(hits[i][3]-caster)<1e-8&&Math.abs(hits[i][4]-target)<1e-8);};assert.equal(hits[0][5],24);assert(stopped.length>0&&stopped.every(f=>f===777));
  }assert(all.far.every(x=>x[3]===null&&x[0]!=="kenpachi-throw"));
}finally{await b.close();}
