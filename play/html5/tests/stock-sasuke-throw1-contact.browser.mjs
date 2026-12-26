import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(root.hostname)&&!root.search);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",root).href);
 const second=process.env.BVN_SASUKE_THROW==="2";
 const out=await p.evaluate(async(second)=>{
  const {loadOriginalArcadeCandidateEntry}=await import("./original-arcade-candidate-entry.mjs"),{createTrainingCandidateHooks}=await import(location.href);
  const {createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const pack=await loadOriginalArcadeCandidateEntry({id:"sasuke",seat:2,combat:true,groundChain:true}),h=createTrainingCandidateHooks(pack);if(!h)throw Error("original candidate not admitted");
  const results=[];
  for(const dir of [-1,1])for(const escape of [false,true])for(const guarding of [false,true]){
   let a={...createLocalStockActor("ichigo",{slot:"p1",x:400+dir*(guarding?200:21),y:570,facing:-dir}),hpMax:1000,qi:0,fzqi:100};
   let s={...createLocalStockActor("sasuke",{slot:"p2",x:400,y:570,facing:dir}),hpMax:1000,qi:0,fzqi:100};
   let hold=0,stopped=0,approach=0,pressed=null;const events=[],frames=[];
   for(let wall=0;wall<300;wall++){
    if(hold>0&&--hold>0){stopped++;continue;}
    const c={stage,mode:40,tick:wall-stopped+1,outerTick:wall+1,actionEnabled:true,animation:(wall-stopped)%2===1,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}};
    const keys={},p1=h.stepActor(a,s,{down:guarding&&pressed===null},c);
    if(guarding?wall>10&&pressed===null:wall===0){
     keys[dir===1?"right":"left"]=true;
     if(!guarding||Math.abs(a.x-s.x)<45&&++approach>5){pressed=wall;keys[second?"skill":"attack"]=true;}
    }
    const p2=h.stepActor(s,p1,keys,c);
    const pair=h.pushBodies(p1,p2),n=h.resolveContacts(pair.p1,pair.p2,c);a=n.p1;s=n.p2;
    if(n.contacts.length){events.push(...n.contacts);hold=n.freeze;}
    // Separate the underlying target after an authentic capture: the second marker is not guaranteed.
    if(escape&&a.sasukeThrowHeld&&s.frame===(second?514:492))a={...a,x:s.x-dir*180};
    if(a.active==="hurt")frames.push([s.frame,a.frame,a.hitGap]);
   }
   results.push({dir,escape,guarding,events:events.map(h=>[h.id,h.sourceFrame,h.hurtVelocity.x===0?0:h.hurtVelocity.x,h.hpAfter]),hp:a.hp,qi:[a.qi,s.qi],stopped,held:frames.some(r=>r[0]===(second?514:492)&&r[1]===777&&r[2]===0),end:[a.frame,s.frame]});
  }
  pack.dispose();return results;
 },second);
 console.log(JSON.stringify(out));
 for(const r of out){const a=second?["sh2",508,0,1000]:["sh1",488,0,1000],z=second?["sh22",515,0,850]:["sh12",493,5*r.dir,950];
  assert.deepEqual(r.events,r.escape?[a]:[a,z]);assert.equal(r.stopped,r.escape?23:46);assert(r.held);assert.deepEqual(r.end,[1,1]);
  assert.equal(r.hp,r.escape?1000:z[3]);assert.deepEqual(r.qi,second?(r.escape?[0,20]:[12,35]):(r.escape?[0,10]:[4,18.5]));}

}finally{await b.close();}
