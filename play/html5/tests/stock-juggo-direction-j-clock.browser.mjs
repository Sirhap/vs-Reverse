import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-juggo-direction-j.mjs",base).href);
 const r=await p.evaluate(async()=>{
  const m=await import("./original-stock-juggo.mjs"),j=await import("./stock-juggo-first-j.mjs"),d=await import("./stock-juggo-direction-j.mjs");
  const [pack,chain,j1]=await Promise.all([m.loadOriginalJuggoDirectionJ(),m.loadOriginalJuggoChain(),m.loadOriginalJuggoFirstJ()]);
  if(!pack||!chain||!j1)throw Error("missing source");
  const actor=face=>({id:"juggo",actorSymbol:505,slot:"p2",alive:true,grounded:true,inAir:false,x:500,y:570,facing:face,active:"move",pose:"idle",frame:1,actionState:0,vecX:0,vecY:0});
  const input=down=>({attack:true,[down?"down":"up"]:true});
  const enter=(face,down)=>d.enterJuggoDirectionJ(pack,actor(face),input(down));
  const step=(s,o={})=>d.stepJuggoDirectionJ(pack,s,{animation:true,...o});
  const target=(s,edge=0.125)=>{const b=pack.checkerArea(s.frame,s.x+s.vecX*.5,s.y,s.facing);if(!b)throw Error("missing checker"+s.frame);return {x:b.x+b.width-edge,y:b.y+1,width:10,height:10};};
  const seek=(s,f,rows)=>{for(let i=0;s.frame!==f&&i<120;i++){s=step(s);rows.push(s);}if(s.frame!==f)throw Error("unreachable "+f);return s;};
  const finish=(s,rows)=>{for(let i=0;s.pose!=="idle"&&i<150;i++){s=step(s);rows.push(s);}if(s.pose!=="idle")throw Error("no idle");return s;};
  const grants=["neutral-bisha","super-bisha","u","dash","j1","up-j","down-j","up-u","upper-bisha","jump"];
  const summary=rows=>({qi:rows.reduce((n,s)=>n+s.qiDelta,0),cues:rows.filter(s=>s.soundFrame).map(s=>s.soundFrame),dust:rows.filter(s=>s.dustCue).map(s=>s.frame),
   steel:rows.filter(s=>s.steelBody).map(s=>s.frame),shadow:rows.filter(s=>s.shadow).map(s=>s.frame),
   hits:rows.filter(s=>d.readJuggoDirectionJHitVO(pack,s)).map(s=>[s.frame,d.readJuggoDirectionJHitVO(pack,s)]),
   grants:rows.map(s=>[s.frame,grants.filter(k=>d.hasJuggoDirectionJGrant(pack,s,k))]).filter(q=>q[1].length),end:rows.filter(s=>s.actionState===40).map(s=>s.frame)});
  const results=[];
  for(const face of [1,-1]){
   for(const early of [true,false]){
    const birth=enter(face,true),rows=[birth];let s=step(birth,{animation:!early});rows.push(s);
    if(s.frame!==(early?195:196))throw Error("lower phase");
    const miss=step(s,{animation:false,targetBody:target(s,-.001)});
    if(miss.branch)throw Error("edge-only false branch");
    const branch=step(s,{animation:false,targetBody:target(s)});rows.push(branch);
    if(branch.frame!==221||!branch.branch||branch.checking||branch.shadow)throw Error("true checker did not branch");
    finish(branch,rows);results.push({face,kind:"lower",early,birth:[birth.frame,birth.vecX,birth.dampingX,birth.shadow],branch:[s.frame,branch.frame,branch.x-s.x,branch.vecX,branch.dampingX,branch.steelBody],...summary(rows)});
   }
   let s=enter(face,true),rows=[s];finish(s,rows);results.push({face,kind:"lower-empty",...summary(rows)});
   s=enter(face,false);rows=[s];s=seek(s,264,rows);
   const miss=step(s,{animation:false,targetBody:target(s,-.001)});if(miss.branch)throw Error("upper false branch");
   const branch=step(s,{animation:false,targetBody:target(s)});rows.push(branch);if(branch.frame!==277||!branch.branch||branch.vecX!==0)throw Error("upper branch");
   finish(branch,rows);results.push({face,kind:"upper",birth:[258,rows[0].vecX,rows[0].dampingX],branch:[s.frame,branch.frame,branch.x-s.x,branch.vecX],...summary(rows)});
   s=enter(face,false);rows=[s];finish(s,rows);results.push({face,kind:"upper-empty",...summary(rows)});
  }
  const a=actor(1),jEnter=j.enterJuggoFirstJ(a,{attack:true},{alive:true,grounded:true}),jt=(s,o={})=>j.stepJuggoFirstJ(s,{animation:true,chainPack:chain,...o});
  let first=jEnter;while(first.frame!==126)first=jt(first);
  let second=jt(first,{input:{attack:true}});while(second.frame!==147)second=jt(second);
  const active=q=>({...a,...q,active:"candidate-j",candidateJ:q});
  const up=d.enterJuggoDirectionJ(pack,active(first),input(false)),down=d.enterJuggoDirectionJ(pack,active(second),input(true)),walk={...a,pose:"walk",frame:15,vecX:7};
  const walking=d.enterJuggoDirectionJ(pack,walk,input(false)),fake={...active(first),candidateJ:{...first}};
  const deny=[
   !d.enterJuggoDirectionJ(pack,active(first),input(true)),!d.enterJuggoDirectionJ(pack,active(second),input(false)),
   !d.enterJuggoDirectionJ(pack,walk,input(true)),!d.enterJuggoDirectionJ(pack,fake,input(false)),
   !d.enterJuggoDirectionJ(j1,a,input(false)),!d.enterJuggoDirectionJ(pack,{...a,actorSymbol:435},input(true)),
   !d.enterJuggoDirectionJ(pack,{...a,slot:"p1"},input(true)),!d.enterJuggoDirectionJ(pack,{...a,grounded:false},input(true)),
   !d.enterJuggoDirectionJ(pack,{...a,alive:false},input(true)),!d.enterJuggoDirectionJ(pack,a,{attack:true,up:true,down:true}),
   !d.enterJuggoDirectionJ(pack,a,{attack:true,jump:true,down:true}),!d.enterJuggoDirectionJ(pack,a,input(false),{enabled:false}),
   !d.readJuggoDirectionJHitVO(pack,enter(1,true)),d.stepJuggoDirectionJ(pack,up,{worldRan:false,animation:true})===up,
  ];
  try{step({...up});deny.push(false);}catch{deny.push(true);}
  try{d.stepJuggoDirectionJ(j1,up);deny.push(false);}catch{deny.push(true);}
  const residualBase=step(enter(1,true)),residual=step(residualBase,{animation:false,vec2X:3,damping2X:.3});
  const out={results,deny,residual:[residual.x-residualBase.x,residual.vec2X,residual.damping2X],inherited:[up&&[up.from,up.frame,up.x-first.x,first.vecX],down&&[down.from,down.frame,down.x-second.x,second.vecX],walking&&[walking.from,walking.frame,walking.x-a.x]]};
  pack.dispose();chain.dispose();j1.dispose();return out;
 });
 const near=(a,b)=>assert(Math.abs(a-b)<1e-8,`${a} != ${b}`);
 const lower={id:"kj1",power:100,hitType:3,hitx:10,hity:0,hurtTime:600,hurtType:0,isBreakDef:false};
 const catch1={id:"kj2",power:20,hitType:11,hitx:0,hity:0,hurtTime:500,hurtType:0,isBreakDef:true};
 const catch2={id:"kj21",power:50,hitType:0,hitx:-15,hity:0,hurtTime:0,hurtType:1,isBreakDef:false};
 for(const q of r.results){
  if(q.kind==="lower"){
   assert.deepEqual(q.birth,[195,10.5*q.face,0,true]);assert.equal(q.branch[0],q.early?195:196);assert.equal(q.branch[1],221);near(q.branch[2],5.25*q.face);near(q.branch[3],10.5*q.face);near(q.branch[4],2.1);assert.equal(q.branch[5],!q.early);
   assert.equal(q.qi,q.early?5:10);assert.deepEqual(q.dust,q.early?[]:[196]);assert.deepEqual(q.cues,q.early?[223]:[223]);
   assert.deepEqual(q.hits,[[224,lower],[225,lower],[226,lower]]);assert(q.steel.every(f=>[196,221,222,223,224].includes(f)));
   assert.deepEqual(q.grants.map(x=>x[0]),[232,233,234,235,236]);assert(q.grants.every(x=>x[1].join()==="neutral-bisha,super-bisha,u,dash"));
   assert.deepEqual(q.end,[237,238,239,240,241]);
  }else if(q.kind==="lower-empty"){
   assert.equal(q.qi,5);assert.deepEqual(q.cues,[197]);assert.deepEqual(q.dust,[196]);assert(!q.hits.length&&!q.grants.length&&!q.end.length);assert(q.steel.includes(208));
  }else if(q.kind==="upper"){
   assert.deepEqual(q.birth,[258,14*q.face,1.4]);assert.deepEqual(q.branch.slice(0,2),[264,277]);assert.equal(q.branch[3],0);
   assert.equal(q.qi,10);assert.deepEqual(q.cues,[264,284,285]);assert.deepEqual(q.hits,[[277,catch1],[278,catch1],[285,catch2],[286,catch2],[287,catch2]]);
   assert.deepEqual(q.end,[290,291,292,293,294,295,296,297,298,299,300]);assert(!q.grants.length&&!q.steel.length&&!q.dust.length);
  }else{
   assert.equal(q.qi,10);assert.deepEqual(q.cues,[264]);assert(!q.hits.length&&!q.grants.length&&!q.steel.length&&!q.dust.length);assert.deepEqual(q.end,[268,269,270,271,272,273,274,275]);
  }
 }
 assert(r.deny.every(Boolean),JSON.stringify(r.deny));near(r.residual[0],6.75);near(r.residual[1],2.7);near(r.residual[2],.3);assert.deepEqual(r.inherited.map(x=>x.slice(0,2)),[["砍1",258],["砍2",195],["walk",258]]);
 near(r.inherited[0][2],r.inherited[0][3]*.5);near(r.inherited[1][2],r.inherited[1][3]*.5);near(r.inherited[2][2],3.5);
 console.log(JSON.stringify({paths:r.results.length,denied:r.deny.length,rows:r.results.map(q=>({face:q.face,kind:q.kind,early:q.early,branch:q.branch,qi:q.qi,cues:q.cues,dust:q.dust,hit:q.hits.map(v=>[v[0],v[1].id]),steel:q.steel,grants:q.grants.map(v=>v[0])})),inherited:r.inherited}));
}finally{await browser.close();}
