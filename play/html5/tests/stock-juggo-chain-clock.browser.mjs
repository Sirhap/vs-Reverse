import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const base=new URL(process.env.BVN_PREVIEW_URL);
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});await page.goto(new URL("core/stock-juggo-first-j.mjs",base).href);
 const r=await page.evaluate(async()=>{
  const {loadOriginalJuggoChain,loadOriginalJuggoFirstJ}=await import("./original-stock-juggo.mjs"),j=await import("./stock-juggo-first-j.mjs");
  const [pack,j1]=await Promise.all([loadOriginalJuggoChain(),loadOriginalJuggoFirstJ()]);
  if(!pack||!j1)throw Error("unsigned");
  const options={alive:true,grounded:true},input={attack:true};
  const actor=face=>({id:"juggo",actorSymbol:505,pose:"idle",frame:1,vecX:0,vecY:0,x:500,y:570,facing:face});
  const enter=face=>j.enterJuggoFirstJ(actor(face),input,options),advance=(s,o={})=>j.stepJuggoFirstJ(s,{animation:true,chainPack:pack,...o});
  const seek=(s,f,trail=[])=>{for(let n=0;s.frame!==f&&n<100;n++){s=advance(s);trail.push(s);}if(s.frame!==f)throw Error("frame unavailable "+f);return s;};
  const grants=["j2","j3","j4","down-j","up-j","u","down-u","up-u","neutral-bisha","upper-bisha","super-bisha","dash","jump","throw"];
  const allowed=s=>grants.filter(g=>j.hasJuggoChainGrant(s,g));
  const rows=[];
  for(const face of [1,-1])for(const parity of [false,true]){
   const first=seek(enter(face),126),j2=advance(first,{animation:parity,input}),after2=advance(j2,{animation:false});
   const j2rows=[j2,after2],j2grant=seek(after2,147,j2rows),j3=advance(j2grant,{animation:parity,input}),after3=advance(j3,{animation:false});
   const j3rows=[j3,after3],j3grant=seek(after3,174,j3rows);let last=j3grant;while(last.pose!=="idle"){last=advance(last);j3rows.push(last);}
   const pick=(arr,label)=>[...new Map(arr.filter(s=>s.actionLabel===label).map(s=>[s.frame,s])).values()];
   const source=(arr,label)=>pick(arr,label).map(s=>({frame:s.frame,x:s.x,state:s.actionState,grants:allowed(s),vo:j.readJuggoChainHitVO(pack,s),hit:!!pack.attackArea(s.frame,s.x,s.y,s.facing)}));
   rows.push({face,parity,first:{x:first.x,vec:first.vecX,grants:allowed(first)},j2:{frame:j2.frame,x:j2.x,vec:j2.vecX,damp:j2.dampingX,afterX:after2.x,afterVec:after2.vecX,grantX:j2grant.x,grantVec:j2grant.vecX,cues:j2rows.filter(s=>s.soundFrame).map(s=>s.soundFrame),rows:source(j2rows,"砍2")},
      j3:{frame:j3.frame,x:j3.x,vec:j3.vecX,damp:j3.dampingX,afterX:after3.x,afterVec:after3.vecX,cues:j3rows.filter(s=>s.soundFrame).map(s=>s.soundFrame),rows:source(j3rows,"砍3"),idle:[last.frame,last.actionState,last.vecX]}});
  }
  const first=seek(enter(1),126),second=advance(first,{input}),early=seek(enter(1),125),j2early=seek(second,146),j2grant=seek(second,147),j3=advance(j2grant,{input}),j3end=seek(j3,179),j2end=seek(second,152),firstEnd=seek(first,131);
  const deny=[
   advance(early,{input}).actionLabel==="砍1",advance(j2early,{input}).actionLabel==="砍2",
   advance(first,{input,chainPack:null}).actionLabel==="砍1",advance(first,{input,chainPack:j1}).actionLabel==="砍1",
   advance(first,{input:{attack:true,up:true}}).actionLabel==="砍1",advance(first,{input:{attack:true,down:true}}).actionLabel==="砍1",
   advance(first,{input:{attack:true,jump:true}}).actionLabel==="砍1",advance(first,{input,preempted:true}).actionLabel==="砍1",
   advance(firstEnd,{input}).actionLabel==="砍1",advance(j2end,{input}).actionLabel==="砍2",advance(j3end,{input}).actionLabel==="砍3",
   !j.hasJuggoChainGrant({...first},"j2"),!j.hasJuggoChainGrant({...j2grant},"j3"),j.readJuggoChainHitVO(pack,{...j3})===null,
   j.readJuggoChainHitVO(j1,j3)===null,j.readJuggoFirstJHitVO(j1,j3)===null,
   j.stepJuggoFirstJ(j3,{worldRan:false,animation:true,input,chainPack:pack})===j3,
   !j.hasJuggoChainGrant(j3end,"up-u"),!j.hasJuggoChainGrant(j3end,"dash"),!j.hasJuggoChainGrant(j3end,"j4")
  ];
  try{advance({...first},{input});deny.push(false);}catch{deny.push(true);}
  try{advance(j3,{chainPack:null});deny.push(false);}catch{deny.push(true);}
  let tail=j2end;const end=[];while(tail.pose!=="idle"){end.push([tail.frame,tail.actionState,allowed(tail)]);tail=advance(tail);}
  pack.dispose();j1.dispose();deny.push(j.readJuggoChainHitVO(pack,j3)===null);
  return {rows,deny,end};
 });
 const near=(a,b)=>assert(Math.abs(a-b)<1e-8,`${a} != ${b}`);
 for(const {face,parity,first,j2,j3} of r.rows){
  assert.deepEqual(first.grants,["j2","up-j"]);assert.equal(j2.frame,138+Number(parity));assert.equal(j3.frame,162+Number(parity));
  near(j2.x,first.x+first.vec*.5);near(j2.vec,3.5*face);near(j2.damp,.35);near(j2.afterX,j2.x+1.75*face);near(j2.afterVec,3.15*face);
  near(j3.x,j2.grantX+j2.grantVec*.5);near(j3.vec,10.5*face);near(j3.damp,.7);near(j3.afterX,j3.x+5.25*face);near(j3.afterVec,9.8*face);
  assert.deepEqual(j2.cues,[140]);assert.deepEqual(j3.cues,[164,167]);assert.deepEqual(j3.idle,[1,0,0]);
  assert.deepEqual(j2.rows.filter(x=>x.hit).map(x=>x.frame),[140,141]);assert.deepEqual(j3.rows.filter(x=>x.hit).map(x=>x.frame),[167,168,169]);
  for(const s of j2.rows){assert.deepEqual(s.vo,{id:"k2",power:40,hitType:2,hitx:6,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});assert.deepEqual(s.grants,s.frame>=147?["j3","down-j","u","neutral-bisha","super-bisha","dash"]:[]);}
  for(const s of j3.rows){assert.deepEqual(s.vo,{id:"k3",power:80,hitType:3,hitx:3,hity:-8,hurtTime:500,hurtType:0,isBreakDef:false});assert.deepEqual(s.grants,s.frame>=174&&s.frame<179?["up-u","upper-bisha","dash"]:[]);assert.equal(s.state,s.frame>=179?40:10);}
 }
 assert(r.deny.every(Boolean),JSON.stringify(r.deny));assert.deepEqual(r.end.map(q=>q[0]),[152,153,154,155,156,157,158,159,160]);assert(r.end.every(q=>q[1]===40&&!q[2].length));
 console.log(JSON.stringify({paths:r.rows.length,denied:r.deny.length,rows:r.rows.map(q=>({face:q.face,entry:[q.j2.frame,q.j2.vec,q.j3.frame,q.j3.vec],cues:[q.j2.cues,q.j3.cues],target:[q.j2.rows.filter(s=>s.hit).map(s=>s.frame),q.j3.rows.filter(s=>s.hit).map(s=>s.frame)]})),end:r.end.map(q=>q[0])}));
}finally{await browser.close();}
