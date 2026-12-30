import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const result=await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs");
  const entry=await R.loadOriginalArcadeSecondFighter({id:"didala",seat:2,training:true}),hooks=H.createTrainingCandidateHooks(entry),out=[];
  for(const face of [-1,1])for(const gap of [30,90,120,380]){
   let w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"didala",{...pos,x:500+(pos.slot==="p1"?gap*face:0),facing:pos.slot==="p1"?-face:face}),hp:1000,hpMax:1000,qi:0,energy:100,fzqi:100})});
   const hits=[],frames=[];let admitted=false;
   for(let i=0;i<370;i++){
    const keys=i===18?{down:true,skill:true}:{};
    const old=w;w=D.stepLocalDuel(w,[{},keys],hooks);
    if(w.p2.active==="candidate-j"){admitted=true;if(old.p2.frame!==w.p2.frame)frames.push([w.p2.frame,w.p2.actionState,w.p2.vecX,w.p2.qi,w.p2.candidateJ?.shadow]);}
    for(const h of w.contacts)hits.push({id:h.id,frame:h.sourceFrame,hp:h.hpAfter,qi:[w.p1.qi,w.p2.qi],freeze:w.freeze,raw:h.hurtVelocity,type:h.hitType});
    if(admitted&&w.p2.active==="move"&&w.p1.active==="move")break;
   }
   out.push({recovered:w.p1.active==="move"&&w.p2.active==="move",face,gap,hits,frames,final:[w.p1.hp,w.p2.hp,w.p1.qi,w.p2.qi,w.p2.energy]});
  }
  entry.dispose();return out;
 });
 for(const {face,gap,frames,hits,final,recovered} of result){
  assert(recovered);
  assert.deepEqual(frames.map(f=>f[0]),Array.from({length:45},(_,i)=>334+i));
  assert(frames.every(([f,state,v])=>state===(f<360?11:40)&&v===0));
  assert.equal(frames.find(r=>r[0]===339)[3],0);
  assert.equal(frames.find(r=>r[0]===340)[3],10);
  assert.equal(final[4],100);
  const expected={30:[343,355],90:[343,347,351,355],120:[347,352,356],380:[]};
  assert.deepEqual(hits.map(h=>h.frame),expected[gap]);
  if(!hits.length){assert.deepEqual(final,[1000,1000,0,10,100]);continue;}
  for(const h of hits.slice(0,-1)){
   assert.deepEqual([h.id,h.type,h.freeze,h.raw],["zh21",2,3,{x:10*face,y:0}]);
  }
  const last=hits.at(-1);
  assert.deepEqual([last.id,last.type,last.freeze,last.raw],["zh2",5,24,{x:10*face,y:-11}]);
  assert.equal(final[0],850-20*(hits.length-1));
  assert(Math.abs(final[3]-(25+3.4*(hits.length-1)))<1e-8);
 }
 console.log("Didala down U: both orientations, close, far, delayed contact and miss passed");
}finally{await b.close();}
