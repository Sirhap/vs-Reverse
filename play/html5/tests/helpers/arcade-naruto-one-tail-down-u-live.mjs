import assert from "node:assert/strict";
export async function trialOneTailDownULive(p,{read,run,cdp}){
 let r=await read();
 async function near(gap){const key=r.vx>=r.x?"d":"a",away=key==="d"?"a":"d";
  if(Math.abs(r.vx-r.x)<gap-4){await p.keyboard.down(away);for(let n=0;n<180&&Math.abs(r.vx-r.x)<gap+8;n++)r=await run(8);await p.keyboard.up(away);}
  await p.keyboard.down(key);for(let n=0;n<200&&Math.abs(r.vx-r.x)>gap;n++)r=await run(8);await p.keyboard.up(key);r=await run(20);
 }
 for(const kind of ["far","near","cancel"]){
  let from=null;
  if(kind!=="far")await near(kind==="near"?48:33);
  if(kind==="cancel"){
   await p.keyboard.down("j");let third=false;
   for(let n=0;n<220;n++){r=await run(8);if(r.phase==="naruto-yw-chain"&&r.frame>=175&&r.frame<181&&!third){third=true;await p.keyboard.up("j");}if(third&&r.phase==="naruto-yw-chain"&&r.frame>=181){from=r.frame;break;}}
   await p.keyboard.up("j");assert(from>=181&&from<191,JSON.stringify(r));
  }
  const hp=r.vhp,qi=r.qi,vqi=r.vqi,life=r.hp,tick=r.tick,cues=await p.evaluate(()=>window.bleachSound.length),base=await p.evaluate(()=>window.wankaiDraw.oneDownU),roots=new Set(),steels=new Set(),hits=new Map(),shines=new Set(),fly=new Set();
  let seen=false;
  if(kind==="near"){const pts=[];for(const [i,key] of ["KeyS","KeyU"].entries()){const b=await p.locator('#local-duel-controls .p1 [data-key="'+key+'"]').boundingBox();assert(b);pts.push({id:91+i,x:b.x+b.width/2,y:b.y+b.height/2});}await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:pts});}
  else {await p.keyboard.down("s");await p.keyboard.down("u");}
  for(let n=0;n<650;n++){
   r=await run(8);if(r.phase==="naruto-yw-down-u"){roots.add(r.frame);if(r.steel)steels.add(r.frame);
    if(!seen){seen=true;if(kind==="near")await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else {await p.keyboard.up("s");await p.keyboard.up("u");}}}
   if(r.shine)shines.add(r.shine);if(r.vpose==="bisha-fly")fly.add(r.vframe);for(const h of r.contacts)if(h.tick>tick&&h.attacker==="p1")hits.set(h.tick,h);
   if(seen&&r.phase==="naruto-yw-move"&&r.vpose==="idle")break;
  }
  await p.keyboard.up("s");await p.keyboard.up("u");
  const pcm=await p.evaluate(n=>window.bleachSound.slice(n),cues),draw=await p.evaluate(()=>window.wankaiDraw.oneDownU),hs=[...hits.values()],data={kind,r,hp,qi,vqi,life,roots:[...roots],steels:[...steels],from,hits:hs,shines:[...shines],fly:[...fly],pcm,draw,base};console.log(JSON.stringify(data));
  assert(seen&&r.phase==="naruto-yw-move"&&r.frame===1&&r.sym===1302&&r.hp===life&&(roots.has(366)||roots.has(367))&&roots.has(385)&&steels.size===9&&pcm.filter(x=>x[0]===8064&&x[2]===22050).length===1&&pcm.filter(x=>x[0]===11291&&x[2]===22050).length===1&&shines.has("#f81020")&&draw-base>8,JSON.stringify(data));
  assert(kind==="far"?hs.length===0&&r.vhp===hp&&r.qi===qi+10:hs.length===1&&hs[0].frame>=371&&hs[0].frame<=378&&hs[0].hitType===3&&r.vhp===hp-60&&Math.abs(r.qi-qi-20.2)<1e-7&&Math.abs(r.vqi-vqi-4.8)<1e-7&&fly.has(859)&&fly.has(872)&&fly.has(896)&&pcm.some(x=>x[0]===8064&&x[2]===11025),JSON.stringify(data));
 }
}
