import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/stock-byakuya-ground-u.mjs",url).href);
 const {runs,checks}=await page.evaluate(async()=>{
  const U=await import("./stock-byakuya-ground-u.mjs"),M=await import("./original-stock-byakuya.mjs"),D=await import("./stock-byakuya-direction-j.mjs"),J=await import("./stock-byakuya-first-j.mjs");
  const [p,d,c]=await Promise.all([M.loadOriginalByakuyaGroundU(),M.loadOriginalByakuyaDirectionJ(),M.loadOriginalByakuyaChain()]);if(!p||!d||!c)throw Error("signature");
  const a=facing=>({id:"byakuya",slot:"p2",actorSymbol:640,active:"move",pose:"idle",frame:1,alive:true,grounded:true,inAir:false,x:410,y:570,facing,actionState:0,vecX:0,vecY:0});
  const start=(a,k,opts)=>U.enterByakuyaGroundU(p,a,{skill:true,[k]:true},{directionPack:d,...opts}),checks=[],runs=[];
  for(const facing of [-1,1])for(const kind of ["neutral","down","up"])for(const phase of [false,true]){
   let s=start(a(facing),kind);const rows=[];for(let i=0;s.phase==="acting"&&i<90;i++){
    checks.push(U.stepByakuyaGroundU(p,s,{worldRan:false,animation:true})===s);
    const old=s;s=U.stepByakuyaGroundU(p,s,{animation:(i%2===0)===phase});
    if(i&&s.phase==="acting"&&Math.abs(s.x-old.x-old.vecX/2)>1e-7)throw Error("old velocity displacement");
    rows.push({f:s.frame,x:s.x,y:s.y,air:s.inAir,phase:s.phase,raw:[s.vecX,s.vecY],d:[s.dampingX,s.dampingY],state:s.actionState,shadow:s.shadow,snd:s.soundFrames,shine:s.shine,qi:s.qiDelta,
     hit:U.readByakuyaGroundUHitVO(p,s),grants:["down-j","neutral-bisha","air-j","air-u","up-u"].filter(k=>U.hasByakuyaGroundUGrant(p,s,k))});
   }runs.push({kind,phase,facing,rows});
  }
  const ref=a(1),walk={...ref,pose:"walk",frame:13,vecX:10},fs={...ref,slot:"p1"};
  checks.push(start(walk,"neutral")?.x===415,start(walk,"up")?.x===415,!start(walk,"down"),!start({...walk,frame:27},"up"),!start(fs,"up"),!start({...ref,actorSymbol:1054},"neutral"),!start({...ref,inAir:true},"up"),!start(ref,"up",{preempted:true}),!U.enterByakuyaGroundU(d,ref,{skill:true}),!U.isByakuyaGroundU(p,{...start(ref,"neutral")}));
  const actorJ=s=>({...ref,...s,active:"candidate-j",candidateJ:s}),actorD=s=>({...ref,...s,active:"byakuya-direction-j",byakuyaDirectionJ:s});
  let dz=D.enterByakuyaDirectionJ(d,ref,{attack:true,up:true});for(;dz.frame<262;dz=D.stepByakuyaDirectionJ(d,dz,{animation:true}))if(dz.frame>=254)checks.push(!!start(actorD(dz),"up")===(dz.frame>=255),!start(actorD(dz),"neutral"));checks.push(!start(actorD(dz),"up"));
  let j=J.enterByakuyaFirstJ(ref,{attack:true},{alive:true,grounded:true});for(let i=0;j.pose!=="idle"&&i<90;i++){if(j.frame>=177&&j.frame<=184)checks.push(!!start(actorJ(j),"up")===(j.frame>=178&&j.frame<184),!start(actorJ(j),"neutral"));j=J.stepByakuyaFirstJ(j,{animation:true,input:{attack:[137,156].includes(j.frame)},chainPack:c});}
  p.dispose();c.dispose();d.dispose();return {runs,checks};
 });
 assert(checks.every(Boolean));const seq=(lo,hi)=>Array.from({length:hi-lo+1},(_,i)=>lo+i);
 for(const {kind,phase,facing,rows} of runs){
  const u=kind==="neutral",down=kind==="down",up=kind==="up",roots=u?[295,316]:down?[338,367]:[383,408],start=roots[0]+Number(phase),active=rows.filter(r=>r.phase==="acting"),uniq=active.filter((r,i)=>!i||r.f!==active[i-1].f);
  assert.deepEqual(uniq.map(r=>r.f),seq(start,roots[1]));assert.equal(rows[0].x,410);
  assert.deepEqual(active.flatMap(r=>r.snd),u?[295,296]:down?[340,348]:[387,388]);assert.deepEqual(active.filter(r=>r.shine).map(r=>[r.f,r.shine]),[[u?298:down?350:387,up?0xe78ce7:0x7dd1ec]]);assert.deepEqual(active.filter(r=>r.qi).map(r=>[r.f,r.qi]),[[u?296:down?339:384,down?10:5]]);
  for(const r of uniq){assert.equal(r.state,r.f<(u?301:down?359:400)?11:40);assert.equal(r.shadow,up);assert.deepEqual(r.grants,u&&r.f>=303&&r.f<311?["down-j"]:up&&r.f>=402?["neutral-bisha","air-j","air-u"]:[]);}
  const hits=uniq.filter(r=>r.hit).map(r=>[r.f,...["id","power","hitType","hitx","hity","hurtTime","hurtType","isBreakDef"].map(k=>r.hit[k])]);
  assert.deepEqual(hits,u?[299,300].map(f=>[f,"zh1",40,4,8,0,300,0,false]):down?seq(350,355).map(f=>[f,"zh2",100,5,12,0,0,1,true]):[...seq(387,397).map(f=>[f,"zh3",30,1,8,-6,500,0,false]),...[400,401].map(f=>[f,"zh32",50,1,8,-6,500,1,false])]);
  if(down){const f=uniq.find(r=>r.f===350);assert.deepEqual([f.raw[0],f.d[0]],[-5*facing,.5]);}
  if(up){assert.deepEqual([rows[0].raw,rows[0].d],[[10*facing,-10],[.2,.2]]);assert(active.some(r=>r.y<530&&r.air));assert(active.filter(r=>r.f===402).every(r=>r.state===40&&r.air));}
  assert.deepEqual([rows.at(-1).f,rows.at(-1).phase],[up?61:1,up?"fall":"idle"]);
 }
 console.log(JSON.stringify({runs:runs.length,checks:checks.length,roots:[295,338,383],endAct:[301,359,400],postEndGrants:[303,402]}));
}finally{await b.close();}
