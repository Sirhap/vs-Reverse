import assert from "node:assert/strict";
export async function trialOneTailUpJLive(p,{read,run,cdp}){
 let r=await read();
 async function near(gap){const key=r.vx>=r.x?"d":"a",away=key==="d"?"a":"d";if(Math.abs(r.vx-r.x)<gap-4){await p.keyboard.down(away);for(let n=0;n<180&&Math.abs(r.vx-r.x)<gap+8;n++)r=await run(8);await p.keyboard.up(away);}await p.keyboard.down(key);for(let n=0;n<200&&Math.abs(r.vx-r.x)>gap;n++)r=await run(8);await p.keyboard.up(key);r=await run(20);}
 for(const kind of ["far","near","cancel"]){
  let from=null;if(kind!=="far")await near(kind==="near"?50:40);
  if(kind==="cancel"){await p.keyboard.down("j");let second=false;for(let n=0;n<220;n++){r=await run(8);if(r.phase==="naruto-yw-chain"&&r.frame>=154&&r.frame<159&&!second){second=true;await p.keyboard.up("j");}if(second&&r.phase==="naruto-yw-chain"&&r.frame>=159){from=r.frame;break;}}await p.keyboard.up("j");assert(from>=159&&from<167,JSON.stringify(r));}
  const hp=r.vhp,qi=r.qi,vqi=r.vqi,life=r.hp,tick=r.tick,x=r.x,cues=await p.evaluate(()=>window.bleachSound.length),base=await p.evaluate(()=>({draw:window.wankaiDraw.oneUpJ,catch:window.bleachCatchDraw})),roots=new Set(),vel=new Set(),hits=new Map(),fly=new Set(),shines=new Set(),catchCues=new Set();let seen=false;
  if(kind==="near"){const pts=[];for(const [i,key] of ["KeyW","KeyJ"].entries()){const b=await p.locator('#local-duel-controls .p1 [data-key="'+key+'"]').boundingBox();assert(b);pts.push({id:91+i,x:b.x+b.width/2,y:b.y+b.height/2});}await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:pts});}
  else {await p.keyboard.down("w");await p.keyboard.down("j");}
  for(let n=0;n<650;n++){
   r=await run(8);if(r.phase==="naruto-yw-up-j"){roots.add(r.frame);vel.add(r.vec);if(!seen){seen=true;if(kind==="near")await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else{await p.keyboard.up("w");await p.keyboard.up("j");}}}
   if(r.shine)shines.add(r.shine);for(const c of r.catchFx.cues)catchCues.add(c);
   if(r.vpose==="bisha-fly")fly.add(r.vframe);for(const h of r.contacts)if(h.tick>tick&&h.attacker==="p1")hits.set(h.tick,h);
   if(seen&&r.phase==="naruto-yw-move"&&r.vpose==="idle")break;
  }
  await p.keyboard.up("w");await p.keyboard.up("j");
  const pcm=await p.evaluate(n=>window.bleachSound.slice(n),cues),art=await p.evaluate(()=>({draw:window.wankaiDraw.oneUpJ,catch:window.bleachCatchDraw})),hs=[...hits.values()],data={kind,r,hp,qi,vqi,life,dx:r.x-x,roots:[...roots],from,hits:hs,fly:[...fly],vel:[...vel],shines:[...shines],catchCues:[...catchCues],pcm,art,base};console.log(JSON.stringify(data));
  assert(seen&&r.phase==="naruto-yw-move"&&r.frame===1&&r.sym===1302&&r.hp===life&&(roots.has(254)||roots.has(255))&&shines.has("#f81020")&&art.draw-base.draw>8,JSON.stringify(data));
  assert(kind==="far"?hs.length===0&&r.vhp===hp&&r.qi===qi+10&&roots.has(270)&&roots.has(285)&&!roots.has(287)&&pcm.filter(x=>x[0]===8261).length===1:hs.length===2&&hs[0].frame>=266&&hs[0].frame<=267&&hs[0].hitType===11&&hs[1].frame>=289&&hs[1].frame<=290&&hs[1].hitType===3&&r.vhp===hp-200&&Math.abs(r.qi-qi-44)<1e-7&&Math.abs(r.vqi-vqi-16)<1e-7&&fly.has(859)&&fly.has(872)&&fly.has(896)&&pcm.filter(x=>x[0]===8261).length===2&&pcm.some(x=>x[0]===5344)&&pcm.some(x=>x[0]===8064&&x[2]===11025)&&catchCues.has(25)&&art.catch>base.catch&&roots.has(287)&&roots.has(308)&&!roots.has(270)&&[...vel].some(x=>Math.abs(x)===15),JSON.stringify(data));
 }
}
