import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const result=await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs");
  const entry=await R.loadOriginalArcadeSecondFighter({id:"didala",seat:2,training:true}),hooks=H.createTrainingCandidateHooks(entry),out=[];
  for(const face of [1,-1])for(const attack of [true,false])for(const [gap,escape] of [[15],[22],[25],[28],[35],[60],[22,true]]){
   let w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"didala",{...pos,x:500+(pos.slot==="p1"?gap*face:0),facing:pos.slot==="p1"?-face:face}),facing:pos.slot==="p1"?-face:face,hp:1000,hpMax:1000,qi:0,energy:100,fzqi:100})});
   const hits=[],frames=[];
   for(let i=0;i<240;i++){
    const key=i===18?{attack,skill:!attack,[face===1?"right":"left"]:true}:{};
    w=D.stepLocalDuel(w,[{jump:escape&&i===14},key],hooks);
    const a=w.p2;
    if(i>=17&&frames.at(-1)?.[0]!==a.frame)frames.push([a.frame,a.x,w.p1.x,a.qi,w.p1.frame]);
    for(const h of w.contacts)hits.push([h.id,h.hpAfter,h.sourceFrame,h.hurtVelocity]);
   }
   out.push({attack,face,gap,escape,frames,hits,final:[w.p1.hp,w.p2.hp,w.p1.qi,w.p2.qi,w.p2.energy,w.p1.frame,w.p2.frame]});
  }
  entry.dispose();return out;
 });
 for(const {face,attack,gap,escape,frames,hits,final} of result){
  const roots=frames.map(r=>r[0]);
  assert.deepEqual(final.slice(-3),[100,1,1]);
  if(escape||gap>=28){
   assert.equal(roots[1],attack?125:301);
   assert(!hits.some(h=>h[0].startsWith("sh")));
   continue;
  }
  const [start,capture,finish,stop]=attack?[411,412,419,427]:[433,434,448,471];
  assert.deepEqual(roots,[1,...Array.from({length:stop-start},(_,i)=>start+i),1]);
  assert.equal(frames.find(r=>r[0]===capture)[3],attack?10:20);
  assert(frames.filter(r=>r[0]>capture&&r[0]<finish).every(r=>r[4]===777));
  assert.deepEqual(hits,[
   [attack?"sh1":"sh2",1000,capture,{x:0*face,y:0}],
   [attack?"sh12":"sh22",attack?950:850,finish,{x:(attack?5:10)*face,y:attack?0:-16}]
  ]);
  assert.deepEqual(final.slice(0,4),attack?[950,1000,4,18.5]:[850,1000,12,35]);
 }
 console.log(result.length,"Didala throws, distance fallback and jump escape cases passed");
}finally{await b.close();}
