import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage();await p.goto(new URL("assets/stock-chad-neutral-bisha/manifest.json",url).href);
 const all=await p.evaluate(async root=>{
 const {loadOriginalArcadeSecondFighter}=await import(root+"original-arcade-second-stage.mjs"),{createTrainingCandidateHooks,advanceTrainingSasukeCutIn}=await import(root+"stock-training-candidate-lane.mjs"),{createLocalStockActor}=await import(root+"local-duel-actors.mjs"),{XIANSHI_STAGE}=await import(root+"xianshi-stage.mjs");
 const e=await loadOriginalArcadeSecondFighter({id:"chad",seat:2,training:true}),h=createTrainingCandidateHooks(e),mk=(id,slot,x,facing,qi)=>({...createLocalStockActor(id,{slot,x,y:570,facing}),qi,fzqi:100});
 const out=[];for(const [initial,guard] of [[100,false],[295,false],[100,true]])for(const facing of [-1,1]){
 let p1=mk("ichigo","p1",500+170*facing,-facing,0),p2=mk("chad","p2",500,facing,initial),hits=[],freeze=0,world=0,frames=[],frozen=0,events=[],end=null;
 for(let i=0;i<420;i++){if(freeze>1){freeze--;continue;}const animation=i%2===0;
 const prior=advanceTrainingSasukeCutIn(e,{p1,p2,outerTick:i},{animation});if(prior){frozen++;({p1,p2}=prior);continue;}world++;
 const c={mode:40,stage:XIANSHI_STAGE,animation,actionEnabled:true,tick:world,outerTick:i+1,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}};
 p1=h.stepActor(p1,p2,guard?{down:true}:{},c);p2=h.stepActor(p2,p1,{super:i>10&&i<15},c);({p1,p2}=h.pushBodies(p1,p2));const pair=h.resolveContacts(p1,p2,c);({p1,p2}=pair);freeze=pair.freeze;if(pair.contacts.length)hits.push([pair.contacts[0],p1.hp,p2.qi,p1.qi,freeze,p1.energy]);if(hits.length){frames.push(p1.frame);events.push(...(p1.zhao3Events??[]).map(x=>[x.type,x.symbol??null,x.soundId]));if(p2.pose==="idle"&&(guard||p1.pose==="idle")){end=[p1.frame,p1.y,p1.hp,p2.frame];break;}}
 }out.push({initial,guard,facing,hits,frozen,frames:[...new Set(frames)],events,end});}e.dispose();return out;
 },new URL("core/",url).href);console.log(JSON.stringify(all));
 for(const v of all){assert.equal(v.frozen,26);assert.equal(v.hits.length,1);const [hit,hp,qi,p1qi,freeze,energy]=v.hits[0];assert.equal(hit.id,"bs");assert.equal(freeze,24);assert.equal(qi,v.initial-100+29);assert.equal(hp,v.guard?985.5:710);assert.equal(p1qi,20);if(v.guard){assert.equal(energy,50);assert.equal(hit.kind,"block");}else{assert.equal(hit.kind,"hit");for(const f of [777,790,795,805,814,823,1])assert(v.frames.includes(f),String(f));}}
}finally{await b.close()}
