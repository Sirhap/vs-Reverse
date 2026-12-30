import assert from "node:assert/strict";
export async function trialOneTailNativeAir(p,{read,run}){
 let r=await read(),floor=r.y;
 const reports=[];
 await p.evaluate(()=>window.fourPull=true);await p.keyboard.down("a");for(let n=0;n<420&&r.x>1200;n++)r=await run(17);await p.keyboard.up("a");
 for(let n=0;n<420&&(r.vwall||Math.abs(r.vx-r.x)>75||r.pose!=="idle");n++)r=await run(17);await p.evaluate(()=>window.fourPull=false);
 for(const mode of ["j","j-miss","u","link","u-miss"]){
  const miss=mode.endsWith("miss"),link=mode==="link",airJ=mode.startsWith("j")||link,airU=mode==="u"||mode==="u-miss"||link;
  const dir=r.vx>=r.x?1:-1,away=dir>0?"a":"d",toward=dir>0?"d":"a",gap=miss?290:link?35:airJ?48:60;
  if(Math.abs(r.vx-r.x)<gap){await p.keyboard.down(away);for(let n=0;n<170&&Math.abs(r.vx-r.x)<gap;n++)r=await run(8);await p.keyboard.up(away);}
  if(!miss){await p.keyboard.down(toward);for(let n=0;n<170&&Math.abs(r.vx-r.x)>gap;n++)r=await run(8);await p.keyboard.up(toward);}r=await run(18);
  const hp=r.vhp,qi=r.qi,vqi=r.vqi,tick=r.tick,cues=await p.evaluate(()=>window.bleachSound.length),base=await p.evaluate(()=>({...window.wankaiDraw})),jframes=new Set(),uframes=new Set(),hits=new Map(),ys=[],raw=[],land=[],falls=new Set(),airMove=new Set(),grantFrames=new Set();
  let jump=false,second=false,j=false,u=false,seen=false,loop=false,repeat=false,last=null;
  await p.keyboard.down("k");
  for(let n=0;n<850;n++){
   r=await run(8);
   if(!jump&&r.je==="launch"){jump=true;await p.keyboard.up("k");}
   if(mode==="u-miss"&&jump&&!second&&r.phase==="naruto-yw-jump"&&r.air&&r.jumpGrant&&r.jumpTimes===1&&r.vy>=0){second=true;await p.keyboard.down("k");}
   if(second&&r.je==="air-launch")await p.keyboard.up("k");
   const height=mode==="u-miss"?195:mode==="j-miss"?100:link?42:airJ?2:30;
   if(jump&&!j&&!u&&r.phase==="naruto-yw-jump"&&r.air&&r.y<floor-height&&(mode!=="u-miss"||second&&r.jumpTimes===0&&r.vy>=0)){
    if(airJ){j=true;await p.keyboard.down("j");if(miss)await p.keyboard.down(away);}else{u=true;await p.keyboard.down("u");}
   }
   if(r.phase==="naruto-yw-air-j"){
    jframes.add(r.frame);await p.keyboard.up("j");if(link&&r.frame>=97&&r.air&&!u){u=true;await p.keyboard.down("u");}
    if(miss&&r.frame>=96)await p.keyboard.up(away);if(r.air&&r.frame>=97)grantFrames.add(r.frame);
    if(last&&last.tick!==r.tick&&last.phase===r.phase)airMove.add(r.x-last.x);
   }
   if(r.phase==="naruto-yw-air-u"){
    seen=true;uframes.add(r.frame);loop||=r.oneAirState.looped;await p.keyboard.up("u");
    if([106,107,112].includes(r.frame))raw.push([r.frame,r.vec,r.vy]);
   }
   if(jframes.size&&!airU&&r.phase==="naruto-yw-jump"&&r.frame===70){falls.add(r.child);if(miss&&r.air&&!repeat){repeat=true;await p.keyboard.down("j");}else if(repeat)await p.keyboard.up("j");}
   if(r.phase==="naruto-yw-jump"&&r.je==="land"&&(seen||jframes.size))land.push([r.frame,r.actionState,r.jumpTimes,r.y]);
   if(r.vyPos>floor)ys.push(r.vyPos);for(const h of r.contacts)if(h.tick>tick&&h.attacker==="p1")hits.set(h.tick,h);
   if((seen||jframes.size)&&r.phase==="naruto-yw-move"&&r.frame===1&&r.vpose==="idle")break;
   last=r;
  }
  for(const key of ["k","j","u",away,toward])await p.keyboard.up(key);
  const pcm=await p.evaluate(n=>window.bleachSound.slice(n),cues),art=await p.evaluate(()=>({...window.wankaiDraw})),hs=[...hits.values()],data={mode,r,hp,qi,vqi,jframes:[...jframes],uframes:[...uframes],hits:hs,ys:[...new Set(ys)],raw,land,falls:[...falls],grantFrames:[...grantFrames],airMove:[...airMove],loop,repeat,pcm,art,base};console.log(JSON.stringify(data));
  assert(jump&&r.phase==="naruto-yw-move"&&r.frame===1&&r.jumpTimes===2,mode);
  if(airJ)assert(jframes.has(94)&&pcm.filter(a=>a[0]===5286&&a[2]===44100).length===1&&art.oneAirJ-base.oneAirJ>10,mode);
  if(airU)assert(seen&&uframes.has(112)&&raw.some(x=>Math.abs(x[1])===20&&x[2]===10)&&land.length&&land.every(l=>l[1]===11&&l[2]===2)&&pcm.filter(a=>a[0]===8064&&a[2]===22050).length>=1&&pcm.filter(a=>a[0]===9792&&a[2]===11025).length===1&&art.oneAirU-base.oneAirU>7&&art.oneAirUShadow>base.oneAirUShadow,mode);
  if(miss){assert.equal(hs.length,0,mode);assert.equal(r.vhp,hp,mode);assert.equal(r.qi,qi,mode);if(airU)assert(loop,mode);else assert(repeat&&jframes.has(100)&&falls.size>=2&&grantFrames.size>=2&&[...airMove].some(dx=>Math.abs(dx)===5),mode);}
  else if(link)assert(Math.abs(r.qi-qi-23.8)<1e-7&&Math.abs(r.vqi-vqi-11.2)<1e-7&&hs.length===2&&hs[0].frame===94&&hs[0].hitType===2&&hs[1].hitType===3&&r.vhp===hp-140,mode);
  else assert(hs.length===1&&hs[0].hitType===(airJ?2:3)&&(!airJ||hs[0].frame===94)&&r.vhp===hp-(airJ?60:80)&&Math.abs(r.qi-qi-(airJ?10.2:13.6))<1e-7&&Math.abs(r.vqi-vqi-(airJ?4.8:6.4))<1e-7,mode);
  reports.push(data);
 }
 console.log(JSON.stringify({oneTailNativeAirModes:reports.map(x=>x.mode)}));
}
