import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const result=await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs");
  const entry=await R.loadOriginalArcadeSecondFighter({id:"didala",seat:2,training:true}),hooks=H.createTrainingCandidateHooks(entry),out=[];
  const cases=[
   ...[30,90,250,-100].map(gap=>({gap,up:false})),
   ...[30,50,70,90,120,250,-100].map(gap=>({gap,up:true})),
   {gap:40,up:true,grant:195},{gap:40,up:true,grant:229}
  ];
  for(const face of [-1,1])for(const {gap,up,grant} of cases){
   let w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"didala",{...pos,x:500+(pos.slot==="p1"?gap*face:0),facing:pos.slot==="p1"?-face:face}),facing:pos.slot==="p1"?-face:face,hp:1000,hpMax:1000,qi:0,energy:100,fzqi:100})});
   const hits=[],frames=[],shots=[];let admitted=false,cast=false;
   for(let i=0;i<370;i++){
    let keys={};
    if(gap<0&&i>=12&&i<18)keys={left:face<0,right:face>0};
    if(!cast&&i>=18){
     keys=grant&&w.p2.frame!==grant?{attack:true,down:grant===229}:{skill:true,up};
     cast=!!keys.skill;
    }
    const old=w;w=D.stepLocalDuel(w,[{},keys],hooks);
    if(w.p2.active==="candidate-j"){admitted=true;if(old.p2.frame!==w.p2.frame)frames.push([w.p2.frame,w.p2.actionState,w.p2.vecX,w.p2.qi,w.p2.candidateJ?.shadow]);}
    if(!w.freeze||w.contacts.length)for(const q of w.p2.didalaShots??[])shots.push([q.frame,q.x,q.y,q.playSound]);
    for(const h of w.contacts)hits.push({id:h.id,frame:h.sourceFrame,hp:h.hpAfter,qi:[w.p1.qi,w.p2.qi],freeze:w.freeze,raw:h.hurtVelocity,type:h.hitType});
    if(!w.p2.didalaShots?.length&&admitted&&w.p2.active==="move"&&w.p1.active==="move")break;
   }
   out.push({up,grant,shots,recovered:w.p1.active==="move"&&w.p2.active==="move",face,gap,hits,frames,final:[w.p1.hp,w.p2.hp,w.p1.qi,w.p2.qi,w.p2.energy]});
  }
  entry.dispose();return out;
 });
 for(const {up,grant,face,gap,hits,frames,shots,recovered,final} of result){
  assert(recovered);
  if(grant){
   assert.deepEqual(hits.map(h=>h.id),grant===195?["k1","k2","k3","k4","zh3"]:["kj1","zh3"]);
   assert.equal(final[0],grant===195?720:780);
   assert.equal(final[4],100);
   assert.equal(shots.filter(q=>q[3]).length,1);
   continue;
  }
  assert.equal(frames[0][0],up?380:301);
  assert.equal(frames.at(-1)[0],up?403:325);
  assert.equal(frames[0][3],up?0:5);
  if(up)assert.equal(frames[1][3],5);
  assert(shots.length>0);
  if(gap<0||up&&gap>=70){
   assert.deepEqual(hits,[]);
   assert.deepEqual(final,[1000,1000,0,5,100]);
   if(!up){
    const floor=shots.findIndex(q=>q[3]);
    assert.equal(floor,38);
    assert(shots[floor-1][2]<=570&&shots[floor][2]>570);
    assert.equal(shots[floor][0],5);
    assert.equal(shots.at(-1)[0],15);
   }else{
    assert(shots.every(q=>q[0]<4));
    assert.equal(shots[1][1]-shots[0][1],7.5*face);
    assert.equal(shots[1][2]-shots[0][2],-7.5);
   }
   continue;
  }
  assert.equal(hits.length,1);
  const {id,frame,hp,freeze,raw,type}=hits[0];
  assert.deepEqual([id,frame,hp,freeze,raw,type],up?
   ["zh3",382,860,24,{x:8*face,y:-14},7]:
   ["zh1",304,900,24,{x:8*face,y:0},7]);
  assert.deepEqual(final.map(x=>+x.toFixed(3)),up?[860,1000,11.2,19,100]:[900,1000,8,15,100]);
  assert.equal(shots.filter(q=>q[3]).length,1);
  const explosion=shots.filter(q=>q[0]>=5);
  assert.equal(explosion[0][0],5);
  assert.equal(explosion.at(-1)[0],15);
  assert(explosion.every(q=>q[1]===explosion[0][1]&&q[2]===explosion[0][2]));
  if(gap===250){
   assert.equal(shots[1][1]-shots[0][1],10*face);
   assert(Math.abs(shots[2][2]-shots[1][2]-.05)<1e-8);
  }
 }
 console.log("Didala #198/#268 flight, single impact, recovery and reverse miss passed");
}finally{await b.close();}
