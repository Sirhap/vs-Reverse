import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert.equal(url.hostname,"127.0.0.1");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const proof=await p.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks,advanceTrainingSasukeCutIn}=await import(location.href),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),M=await import("./original-stock-konan.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"konan",seat:2,training:true}),h=createTrainingCandidateHooks(e),mk=(id,slot,x,facing,qi)=>({...createLocalStockActor(id,{slot,x,y:570,facing}),qi,energy:100,energyMax:100,fzqi:100}),ctx=w=>({stage,mode:40,tick:w,outerTick:w,actionEnabled:true,animation:w%2===0,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}});
  const {ownsKonanBisha}=await import("./stock-konan-bisha.mjs");
  const pack=e.konanBisha;
  if(!M.isOriginalKonanBisha(pack))throw Error("missing signed normal bisha");
  const cases=[];
  for(const [qi,d,dist] of [[99,-1,36],[100,-1,36],[101,1,170],[300,1,350]]){
   let p1=mk("ichigo","p1",500+d*dist,-d,0),p2=mk("konan","p2",500,d,qi);
   const hits=[],markers=[],cold=[],paid=[],frozen=[];
   let last=null;
   for(let w=1;w<=170;w++){
    const c=ctx(w);
    if(p2.konanBisha?.casterOnly){
     const b=advanceTrainingSasukeCutIn(e,{stage,p1,p2,outerTick:w-1,tick:5},c);
     if(b.p1!==p1||b.tick!==5||b.contacts.length)throw Error("cut-in advanced the world");
     p2=b.p2;frozen.push(p2.frame);
    }else{
     p1=h.stepActor(p1,p2,{},c);p2=h.stepActor(p2,p1,{super:w<118},c);
     const m=h.pushBodies(p1,p2,c),r=h.resolveContacts(m.p1,m.p2,c);
     p1=r.p1;p2=r.p2;
     for(const q of r.contacts)hits.push([q.id,q.sourceFrame,q.hpAfter,q.hurtVelocity.x,q.hurtVelocity.y]);
    }
    if(ownsKonanBisha(e,p2)){
     if(p2.frame===last)continue;
     if(p2.frame===601)paid.push(p2.qi);
     if(p2.frame===627&&p2.actionState!==40)throw Error("endAct missing");
     if(p2.cachedBodyFrame===null)cold.push(p2.frame);
     if(pack.attackArea(p2.frame,p2.x,p2.y,d))markers.push(p2.frame);
     if(ownsKonanBisha(e,{...p2,konanBisha:{...p2.konanBisha}}))throw Error("copied clock");
    }
    last=p2.frame;
   }
   cases.push({qi,d,dist,hits,cold,markers,paid,exclusive:frozen.length,end:[p2.frame,p2.qi]});
  }
  e.dispose();return cases;
 });
 console.log(JSON.stringify(proof));
 for(const {qi,d,dist,hits,cold,markers,paid,exclusive,end} of proof){
  const ok=qi>=100;
  assert.deepEqual(paid,ok?[qi-100]:[]);
  assert.equal(exclusive,ok?28:0);
  assert.deepEqual(end,[1,ok?qi-100:qi]);
  assert.deepEqual(cold,ok?Array.from({length:17},(_,i)=>i+599):[]);
  assert.deepEqual(markers,ok?Array.from({length:20},(_,i)=>i+616):[]);
  if(!ok||dist>300)assert.equal(hits.length,0);
  else{
   assert.equal(hits.length,1);const f=hits[0][1];
   assert(f>=616&&f<=635);assert.deepEqual(hits[0],["bs",f,700,d*15,-14]);
  }
 }
}finally{await browser.close();}
