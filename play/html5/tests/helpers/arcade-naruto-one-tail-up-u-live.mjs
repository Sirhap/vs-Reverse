import assert from "node:assert/strict";
export async function trialOneTailUpULive(p,{read,run,cdp}){
 let r=await read(),floor=r.y;
 async function near(gap){const key=r.vx>=r.x?"d":"a",away=key==="d"?"a":"d";
  if(Math.abs(r.vx-r.x)<gap-4){await p.keyboard.down(away);for(let n=0;n<180&&Math.abs(r.vx-r.x)<gap+8;n++)r=await run(8);await p.keyboard.up(away);}
  await p.keyboard.down(key);for(let n=0;n<200&&Math.abs(r.vx-r.x)>gap;n++)r=await run(8);await p.keyboard.up(key);r=await run(20);
 }
 for(const kind of ["far","near","cancel"]){
  let from=null,chain=[];
  if(kind!=="far")await near(kind==="near"?65:45);
  if(kind==="cancel"){
   const t0=r.tick,all=new Map();
   await p.keyboard.down("j");let fourth=false;
   for(let n=0;n<270;n++){r=await run(8);for(const h of r.contacts)if(h.tick>t0&&h.attacker==="p1")all.set(h.tick,h);if(r.phase==="naruto-yw-chain"&&r.frame>=204&&r.frame<210&&!fourth){fourth=true;await p.keyboard.up("j");}if(fourth&&r.phase==="naruto-yw-chain"&&r.frame>=210){from=r.frame;break;}}
   await p.keyboard.up("j");chain=[...all.values()];assert(from>=210&&from<220&&r.vair&&chain.length===4,JSON.stringify({r,chain}));
  }
  const hp=r.vhp,qi=r.qi,vqi=r.vqi,life=r.hp,tick=r.tick,cues=await p.evaluate(()=>window.bleachSound.length),base=await p.evaluate(()=>window.wankaiDraw.oneUpU),roots=new Set(),hits=new Map(),shines=new Set(),fall=new Set();let minY=floor,seen=false;
  if(kind==="near"){const pts=[];for(const [i,key] of ["KeyW","KeyU"].entries()){const b=await p.locator('#local-duel-controls .p1 [data-key="'+key+'"]').boundingBox();assert(b);pts.push({id:91+i,x:b.x+b.width/2,y:b.y+b.height/2});}await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:pts});}
  else {await p.keyboard.down("w");await p.keyboard.down("u");}
  for(let n=0;n<750;n++){
   r=await run(8);if(r.phase==="naruto-yw-up-u"){roots.add(r.frame);if(!seen){seen=true;if(kind==="near")await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else {await p.keyboard.up("w");await p.keyboard.up("u");}}}
   if(r.shine)shines.add(r.shine);if(r.vpose==="j4-fall")fall.add(r.vframe);minY=Math.min(minY,r.vyPos);for(const h of r.contacts)if(h.tick>tick&&h.attacker==="p1")hits.set(h.tick,h);
   if(seen&&r.phase==="naruto-yw-move"&&r.vpose==="idle")break;
  }
  await p.keyboard.up("w");await p.keyboard.up("u");
  const pcm=await p.evaluate(n=>window.bleachSound.slice(n),cues),draw=await p.evaluate(()=>window.wankaiDraw.oneUpU),hs=[...hits.values()],data={kind,r,hp,qi,vqi,life,roots:[...roots],from,chain,hits:hs,shines:[...shines],minY,fall:[...fall],pcm,draw,base};console.log(JSON.stringify(data));
  assert(seen&&r.phase==="naruto-yw-move"&&r.frame===1&&r.sym===1302&&r.hp===life&&(roots.has(403)||roots.has(404))&&roots.has(431)&&pcm.filter(x=>x[0]===8064&&x[2]===22050).length===1&&pcm.filter(x=>x[0]===8261&&x[2]===22050).length===2&&shines.has("#eed630")&&draw-base>10,JSON.stringify(data));
  assert(kind==="far"?hs.length===0&&r.vhp===hp&&r.qi===qi+5:hs.length===2&&hs[0].frame>=413&&hs[0].frame<=416&&hs[1].frame>=419&&hs[1].frame<=422&&r.vhp===hp-40&&Math.abs(r.qi-qi-11.8)<1e-7&&Math.abs(r.vqi-vqi-3.2)<1e-7&&minY<500&&fall.size&&pcm.some(x=>x[0]===3990),JSON.stringify(data));
 }
}
