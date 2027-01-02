import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert.equal(url.hostname,"127.0.0.1");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const proof=await p.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import(location.href),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),M=await import("./original-stock-konan.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"konan",seat:2,training:true}),h=createTrainingCandidateHooks(e),mk=(id,slot,x,facing,qi)=>({...createLocalStockActor(id,{slot,x,y:570,facing}),qi,energy:100,energyMax:100,fzqi:100}),ctx=w=>({stage,mode:40,tick:w,outerTick:w,actionEnabled:true,animation:w%2===0,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}});
  const {pollKonanThrow,isKonanThrow}=await import("./stock-konan-throws.mjs");
  const cases=[],pack=e.konanThrows;if(!M.isOriginalKonanThrows(pack))throw Error("missing #561 throws");
  for(const d of [-1,1])for(const qi of [0,295])for(const kind of [1,2]){
   let p1=mk("ichigo","p1",500+18*d,-d,0),p2=mk("konan","p2",500,d,qi);
   const rows=[],contacts=[],input={left:true,attack:kind===1,skill:true};
   for(let w=1;w<=145;w++){
    const c=ctx(w);p1=h.stepActor(p1,p2,{},c);p2=h.stepActor(p2,p1,w===1?input:{},c);
    const m=h.pushBodies(p1,p2,c),r=h.resolveContacts(m.p1,m.p2,c);p1=r.p1;p2=r.p2;
    rows.push([p2.frame,p2.qi,p2.konanThrow?.qiDelta??0]);
    for(const hit of r.contacts)contacts.push([hit.id,hit.sourceFrame,hit.hpAfter,hit.hurtVelocity.x+0,hit.hurtVelocity.y+0,r.freeze]);
   }
   cases.push({d,qi,kind,contacts,end:[p2.frame,p1.frame],gains:rows.filter(r=>r[2])});
  }
  const a=mk("konan","p2",500,1,0),b=mk("ichigo","p1",518,-1,0),input={right:true,attack:true};
  const body=v=>e.movement.bodyArea(1,v.x,v.y,v.facing);
  const tryGrab=(p=pack,s=a,t=b)=>pollKonanThrow(p,s,t,input,ctx(1),body,500).next;
  const s=tryGrab(),valid=isKonanThrow(pack,s);
  const negatives=[tryGrab({...pack}),tryGrab(pack,{...a,actorSymbol:562}),tryGrab(pack,{...a,facing:-1}),tryGrab(pack,a,{...b,y:571}),
   tryGrab(pack,a,{...b,x:610}),tryGrab(pack,a,{...b,actionState:21}),tryGrab(pack,{...a,cachedBodyFrame:null}),isKonanThrow(pack,{...s})];
  e.dispose();return {cases,valid,blocked:negatives.every(x=>!x),disposed:!isKonanThrow(pack,s)};
 });
 console.log(JSON.stringify(proof));
 assert(proof.valid&&proof.blocked&&proof.disposed);
 for(const {d,qi,kind,contacts,end,gains} of proof.cases){
  assert.deepEqual(gains,[[kind===1?557:576,Math.min(300,qi+10),10]]);
  assert.deepEqual(end,[1,1]);
  assert.deepEqual(contacts,kind===1?[["sh1",557,1000,0,0,24],["sh12",562,950,d*5,0,24]]:[["sh2",576,1000,0,0,24],["sh22",582,850,d*10,-16,24]]);
 }
}finally{await browser.close();}
