import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(base.hostname));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});await page.goto(new URL("core/stock-byakuya-first-j.mjs",base).href);
 const result=await page.evaluate(async()=>{
  const J=await import("./stock-byakuya-first-j.mjs"),A=await import("./original-stock-byakuya.mjs"),[p,p1]=await Promise.all([A.loadOriginalByakuyaChain(),A.loadOriginalByakuyaFirstJ()]);
  if(!p||!p1)throw Error("expected authentic source");
  const attack={attack:true},go=facing=>J.enterByakuyaFirstJ({id:"byakuya",actorSymbol:640,x:500,y:570,facing,pose:"idle",frame:1,vecX:0,vecY:0},attack,{alive:true,grounded:true});
  const step=(s,options={})=>J.stepByakuyaFirstJ(s,{animation:true,chainPack:p,...options}),seek=(s,f)=>{for(let i=0;i<90;i++){if(s.frame===f)return s;s=step(s);}throw Error("unreachable "+f);};
  const gids=["j2","j3","j4","down-j","up-j","u","up-u","neutral-bisha","upper-bisha","super-bisha","dash","throw"],allowed=s=>gids.filter(id=>J.hasByakuyaChainGrant(s,id));
  const rows=[],denied=[];
  for(const face of [-1,1])for(const phase of [false,true]){
   let j1=seek(go(face),137),j2=step(j1,{animation:phase,input:attack}),j2grant=seek(j2,156),j3=step(j2grant,{animation:phase,input:attack});
   const run=(start,end,move)=>{
    const frames=[],cues=[],hits=[],grants=[],m=[];
    let s=start;
    for(let i=0;s.pose!=="idle"&&i<90;i++){
     frames.push([s.frame,s.actionState]);grants.push([s.frame,allowed(s)]);
     if(s.soundFrame!==null)cues.push([s.soundFrame,p.sound(s.soundFrame)?.length]);
     if(p.attackArea(s.frame,s.x,s.y,s.facing))hits.push([s.frame,p.attackLabel(s.frame),J.readByakuyaChainHitVO(p,s)]);
     if(s.frame===move){const next=step(s,{animation:false});m.push([s.vecX,s.dampingX,next.x-s.x,next.vecX,next.frame]);}
     s=step(s);
    }
    if(s.pose!=="idle"||frames.at(-1)?.[0]!==end)throw Error("not returned");
    return {frames,cues,hits,grants,m,idle:[s.frame,s.actionState,s.vecX,s.dampingX]};
   };
   rows.push({face,phase,j1:allowed(j1),entry:[j2.frame,j2.vecX,j2.dampingX,j2.x-j1.x,j1.vecX,j3.frame,j3.vecX,j3.x-j2grant.x,j2grant.vecX],two:run(j2,165,150),three:run(j3,188,171)});
   for(const [s,opts] of [[j1,{input:attack,chainPack:null}],[j1,{input:attack,chainPack:p1}],[seek(go(face),136),{input:attack}],[seek(j2,155),{input:attack}],[seek(j2,162),{input:attack}],[j2grant,{input:attack,preempted:true}],[j2grant,{input:{attack:true,up:true}}],[j2grant,{input:{attack:true,jump:true}}]])denied.push(step(s,opts).actionLabel===s.actionLabel);
   denied.push(step(j3,{worldRan:false,input:attack})===j3,J.readByakuyaFirstJHitVO(p1,j3)===null,J.readByakuyaChainHitVO(p1,j2)===null,J.readByakuyaChainHitVO(p,{...j2})===null,!J.hasByakuyaChainGrant({...j1},"j2"));
   try{step(j3,{chainPack:null});denied.push(false);}catch{denied.push(true);}
  }
  p.dispose();p1.dispose();return {rows,denied};
 });
 assert(result.denied.every(Boolean));const eq=assert.deepEqual,near=(a,b)=>assert(Math.abs(a-b)<1e-8);
 for(const {face,phase,j1,entry:e,two,three} of result.rows){
  eq(j1,["j2","up-j","neutral-bisha"]);eq([e[0],e[1],e[2],e[5],e[6]],[148+Number(phase),0,0,168+Number(phase),0]);near(e[3],e[4]/2);near(e[7],e[8]/2);
  for(const [obj,len,move,end,idle,grant,raw,damp,ids] of [[two,148,150,162,166,156,4,.4,["j3","down-j","super-bisha"]],[three,168,171,184,189,178,3,.3,["up-u","upper-bisha","dash"]]]){
   eq(obj.frames,Array.from({length:idle-len-Number(phase)},(_,i)=>{const f=len+Number(phase)+i;return [f,f<end?10:40];}));
   for(const [f,g] of obj.grants)eq(g,f>=grant&&f<end?ids:[]);eq(obj.idle,[1,0,0,0]);
   const [v,d,dx,n,still]=obj.m[0];near(v,face*raw);near(d,damp);near(dx,raw*face/2);near(n,(raw-damp)*face);eq(still,move);
  }
  eq(two.cues,[[152,8064]]);eq(three.cues,[[169,12672],[171,8261]]);
  for(const [obj,frames,id,power,hitType,hitx,hity,hurtTime] of [[two,[153,154],"k2",30,1,2,0,300],[three,[171,172],"k3",50,6,7,-7,600]]){
    eq(obj.hits.map(row=>row[0]),frames);
    for(const [,label,vo] of obj.hits){eq(label,id+"atm");eq(vo,{id,power,hitType,hitx,hity,hurtTime,hurtType:0,isBreakDef:false});}
  }
 }
 console.log(JSON.stringify({paths:result.rows.length,negative:result.denied.length,contacts:[[153,154],[171,172]],cues:[152,169,171],ends:[[162,166],[184,189]]}));
}finally{await browser.close();}
