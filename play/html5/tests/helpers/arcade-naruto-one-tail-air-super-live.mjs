import assert from "node:assert/strict";
export async function trialOneTailAirSuper(p,{read,run}){
 let r=await read();const take=async(key,test,ms=8,max=500)=>{await p.keyboard.down(key);for(let i=0;i<max&&!test(r);i++)r=await run(ms);await p.keyboard.up(key);assert(test(r),JSON.stringify({key,frame:r.frame,phase:r.phase,y:r.y,qi:r.qi}));};
 const landed=async()=>{for(let i=0;i<350&&r.phase!=="naruto-yw-move";i++)r=await run(12);assert(r.phase==="naruto-yw-move"&&r.frame===1&&!r.air);};
 const jump=()=>take("k",v=>v.phase==="naruto-yw-jump"&&v.air&&v.y<v.vyPos-10);
 assert.equal(r.qi,0);await jump();await p.keyboard.down("i");r=await run(65);await p.keyboard.up("i");assert(r.phase==="naruto-yw-jump"&&r.air&&r.qi===0);await landed();
 await p.keyboard.down("s");await p.keyboard.down("u");for(let i=0;i<1200&&r.qi<240;i++)r=await run(110);await p.keyboard.up("u");await p.keyboard.up("s");for(let i=0;i<200&&(r.phase!=="naruto-yw-move"||r.vpose!=="idle");i++)r=await run(12);
 const key=r.vx>r.x?"d":"a";await p.keyboard.down(key);for(let i=0;i<500&&Math.abs(r.vx-r.x)>55;i++)r=await run(8);await p.keyboard.up(key);r=await run(35);assert(Math.abs(r.vx-r.x)<70);
 const qi=r.qi,hp=r.vhp;await jump();assert.equal(r.jumpTimes,1);const audio=await p.evaluate(()=>window.bleachSound.length),draw=await p.evaluate(()=>({...window.wankaiDraw})),start=r.tick;
 let entered=false,face=false,released=false,fall=false,secondJump=false,frames=new Set(),suspension=new Set(),freeze=new Set(),steel=new Set(),hits=new Map();
 await p.keyboard.down("i");for(let i=0;i<900;i++){
  r=await run(7);
  if(r.phase==="naruto-yw-air-i"){
   if(!entered){assert(r.frame===591||r.frame===592);assert(r.y<r.vyPos-5&&r.qi===qi-100);entered=true;await p.keyboard.up("i");}
   assert(r.air&&r.pose==="attack");frames.add(r.frame);if(r.frame>=593)suspension.add(r.y);
   if(r.cut)freeze.add([r.tick,r.vx,r.vframe,r.vhp].join(":"));face||=r.face>=2;released||=r.frame===609&&!r.cut;
   if(r.steel)steel.add(r.frame);
  }
  for(const h of r.contacts)if(h.tick>start&&h.attacker==="p1")hits.set(h.tick,h);
  if(entered&&r.phase==="naruto-yw-jump"&&r.frame===70){fall=true;break;}
 }
 assert(entered&&face&&released&&fall&&freeze.size===1&&suspension.size===1&&steel.size===20&&frames.has(638)&&r.jumpTimes===1);
 // At least 100 Qi remains. A second airborne I must not consume it; the
 // first cast spent the air action, not the separately remaining jump.
 const after=r.qi;await p.keyboard.down("i");r=await run(16);await p.keyboard.up("i");assert(r.air&&r.phase==="naruto-yw-jump"&&r.qi===after);
 await p.keyboard.down("k");for(let i=0;i<45;i++){r=await run(6);if(r.jumpTimes===0&&r.air&&r.vy<0){secondJump=true;break;}}await p.keyboard.up("k");assert(secondJump);await landed();
 const pcm=await p.evaluate(n=>window.bleachSound.slice(n).map(x=>x[0]),audio),art=await p.evaluate(()=>({...window.wankaiDraw})),hs=[...hits.values()];
 assert(r.vhp===hp-350&&hs.length===1&&hs[0].frame>=614&&hs[0].frame<=619&&hs[0].hitType===3&&pcm.filter(n=>n===25808).length===1&&art.oneWI>draw.oneWI+15&&art.oneWIFace>draw.oneWIFace+2);
 console.log(JSON.stringify({entered,fall,secondJump,ground:r.frame,qi,after,hp,endHp:r.vhp,hit:hs[0],suspension:[...suspension],frozen:[...freeze],frames:[...frames],steel:[...steel],pcm,actorDraws:art.oneWI-draw.oneWI,faceDraws:art.oneWIFace-draw.oneWIFace}));
}
