import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{const p=await b.newPage();await p.goto(new URL("assets/stock-chad-throw2/manifest.json",url).href);
 const all=await p.evaluate(async root=>{
  const {loadOriginalArcadeSecondFighter}=await import(root+"original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import(root+"stock-training-candidate-lane.mjs"),
   {createLocalStockActor}=await import(root+"local-duel-actors.mjs"),{XIANSHI_STAGE}=await import(root+"xianshi-stage.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"chad",seat:2,training:true}),h=createTrainingCandidateHooks(e),mk=(id,slot,x,facing,qi)=>({...createLocalStockActor(id,{slot,x,y:570,facing}),qi,fzqi:100});
  const worldContext=(world,i)=>({mode:40,stage:XIANSHI_STAGE,animation:world%2===0,actionEnabled:true,tick:world,outerTick:i+1,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}});
  const out=[];for(const [initial,guard] of [[0,false],[295,false],[0,true]])for(const face of [-1,1]){
   let p1=mk("ichigo","p1",500+21*face,-face,initial),p2=mk("chad","p2",500,face,initial),hits=[],freeze=0,world=0,stopped=[],guarded=false,frames=[],events=[],end=null,minY=570;
   for(let i=0;i<360;i++){
    if(freeze>1){freeze--;continue;}world++;
    const c=worldContext(world,i);p1=h.stepActor(p1,p2,guard&&!hits.length?{down:true}:{},c);if(!hits.length&&p1.active==="guard"&&p1.frame===756)guarded=true;
    p2=h.stepActor(p2,p1,i<(guard?11:5)?{[face===-1?"left":"right"]:true,skill:i>=(guard?8:2)}:{},c);
    ({p1,p2}=h.pushBodies(p1,p2));const pair=h.resolveContacts(p1,p2,c);({p1,p2}=pair);freeze=pair.freeze;
    if(hits.length===1&&!pair.contacts.length)stopped.push(p1.frame);
    if(pair.contacts.length)hits.push([pair.contacts[0].id,pair.contacts[0].sourceFrame,p1.hp,p2.qi,p1.qi,freeze,p1.vecX,p1.vecY,p1.actionState,p1.currentHurtDamage]);
    if(hits.length===2){frames.push(p1.frame);minY=Math.min(minY,p1.y);events.push(...(p1.zhao3Events??[]).map(x=>[x.type,x.symbol??null,x.soundId]));if(p1.active==="move"&&p1.pose==="idle"&&p2.pose==="idle"){end=[p1.frame,p1.y,p1.hp,p2.frame];break;}}
   }out.push({initial,guard,guarded,face,hits,stopped,frames:[...new Set(frames)],events,minY,end});}
  const far=[-1,1].map(face=>{
   const p1=mk("ichigo","p1",500+145*face,-face,0),p2=mk("chad","p2",500,face,0),c=worldContext(2,0);
   const n=h.stepActor(p2,p1,{[face===-1?"left":"right"]:true,skill:true},c);return [n.active,n.frame,n.actionLabel,n.chadThrow??null];
  });
  let p1=mk("ichigo","p1",521,-1,0),p2=mk("chad","p2",500,1,0),priority=null;
  for(let i=0;i<5;i++){const c=worldContext(i+1,i);p1=h.stepActor(p1,p2,{},c);p2=h.stepActor(p2,p1,{right:true,attack:i>=2,skill:i>=2},c);({p1,p2}=h.pushBodies(p1,p2));if(p2.chadThrow){priority=[p2.chadThrow.throwKind,p2.actionLabel];break;}}
  e.dispose();return {out,far,priority};
 },new URL("core/",url).href);
 console.log(JSON.stringify(all));assert.deepEqual(all.far,[["chad-ground-u",315,"招1",null],["chad-ground-u",315,"招1",null]]);assert.deepEqual(all.priority,[1,"摔1"]);
 for(const {initial,guard,guarded,face,hits,stopped,frames,events,minY,end} of all.out){assert.equal(guarded,guard);
  assert.deepEqual(hits[0],["sh2",531,1000,Math.min(300,initial+20),initial,24,0*face,0,21,0]);assert.deepEqual(hits[1],["sh22",536,850,Math.min(300,initial+35),Math.min(300,initial+12),0,-5*face,-16,22,150]);assert(stopped.length&&stopped.every(f=>f===777));
  for(const f of [777,790,795,805,814,823,1])assert(frames.includes(f),String(f));assert(minY<550);assert.deepEqual(events,[["victim-voice",null,2],["normal-floor",543,16],["low-floor",261,22]]);assert.deepEqual(end,[1,570,850,1]);}
}finally{await b.close();}
