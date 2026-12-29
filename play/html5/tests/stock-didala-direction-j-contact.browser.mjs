import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const result=await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs");
  const entry=await R.loadOriginalArcadeSecondFighter({id:"didala",seat:2,training:true}),hooks=H.createTrainingCandidateHooks(entry),out=[];
  for(const face of [-1,1])for(const [kind,gap] of [["down",50],["up",45],["follow",30],["follow-wide",85]]){
   let w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"didala",{...pos,x:500+(pos.slot==="p1"?gap*face:0),facing:pos.slot==="p1"?-face:face}),hp:1000,hpMax:1000,qi:0,energy:100,fzqi:100})});
   const hits=[],frames=[];let admitted=false,follow=false,endFollow=false;
   for(let i=0;i<370;i++){
    let keys={};
    if(i===18)keys=kind==="down"?{down:true,attack:true}:{up:true,attack:true};
    if(kind.startsWith("follow")&&w.p2.frame>=260&&w.p2.frame<266)follow=true;
    if(w.p2.frame>=182&&w.p2.frame<210)endFollow=true;
    if(follow&&!endFollow)keys={attack:true};
    const old=w;w=D.stepLocalDuel(w,[{},keys],hooks);
    if(w.p2.active==="candidate-j"){admitted=true;if(old.p2.frame!==w.p2.frame)frames.push([w.p2.frame,w.p2.actionState,w.p2.vecX,w.p2.qi,w.p2.candidateJ?.shadow]);}
    for(const h of w.contacts)hits.push({id:h.id,frame:h.sourceFrame,hp:h.hpAfter,qi:[w.p1.qi,w.p2.qi],freeze:w.freeze,raw:h.hurtVelocity,type:h.hitType});
    if(admitted&&w.p2.active==="move"&&w.p1.active==="move")break;
   }
   out.push({face,kind,gap,hits,frames,final:[w.p1.hp,w.p2.hp,w.p1.qi,w.p2.qi,w.p2.energy]});
  }
  entry.dispose();return out;
 });
 console.log(JSON.stringify(result.map(r=>({...r,frames:r.frames.filter(f=>[216,219,229,235,251,252,253,258,260,271,272,275,276,278,182,186].includes(f[0]))}))));
 for(const r of result){assert(r.frames.length>10);assert.equal(r.final[4],100);if(r.kind==="down"){const h=r.hits.find(x=>x.id==="kj1");assert(h&&h.hp===920&&h.type===3&&h.raw.y===-14);assert(Math.abs(h.qi[1]-23.6)<1e-8);}
  if(r.kind==="up"){const h=r.hits.find(x=>x.id==="kj2");assert(h&&h.hp===920&&h.type===6);assert(Math.abs(h.qi[1]-23.6)<1e-8);}
  if(r.kind.startsWith("follow")){assert.deepEqual(r.hits.map(h=>h.id),["kj2","kj21","k4"]);assert.deepEqual(r.hits.map(h=>h.hp),[920,890,840]);assert.deepEqual(r.hits.map(h=>h.freeze),[24,3,24]);assert.deepEqual(r.hits.map(h=>h.raw),[{x:6*r.face,y:0},{x:-3*r.face,y:0},{x:3*r.face,y:-13}]);assert.deepEqual(r.final.map(n=>+n.toFixed(4)),[840,1000,12.8,37.2,100]);assert(r.frames.some(f=>f[0]>=271&&f[0]<278)&&r.frames.some(f=>f[0]>=182&&f[0]<210));}
 }
}finally{await b.close();}
