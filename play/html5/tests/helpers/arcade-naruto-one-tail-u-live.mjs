import assert from "node:assert/strict";
export async function trialOneTailULive(p,{read,run,cdp}){
 let r=await read();
 async function near(gap){const key=r.vx>=r.x?"d":"a",away=key==="d"?"a":"d";
  if(Math.abs(r.vx-r.x)<gap-4){await p.keyboard.down(away);for(let n=0;n<180&&Math.abs(r.vx-r.x)<gap+8;n++)r=await run(8);await p.keyboard.up(away);}
  await p.keyboard.down(key);for(let n=0;n<200&&Math.abs(r.vx-r.x)>gap;n++)r=await run(8);await p.keyboard.up(key);r=await run(18);
 }
 for(const kind of ["far","near","cancel"]){
  if(kind!=="far")await near(kind==="near"?80:43);
  const hp=r.vhp,qi=r.qi,vqi=r.vqi,life=r.hp,tick=r.tick,cues=await p.evaluate(()=>window.bleachSound.length),base=await p.evaluate(()=>window.wankaiDraw.oneU),roots=new Set(),hits=new Map(),jroots=new Set(),shines=new Set();
  let seen=false,j=false,from=null;
  if(kind==="near"){const z=await p.locator('#local-duel-controls .p1 [data-key="KeyU"]').boundingBox();assert(z);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:91,x:z.x+z.width/2,y:z.y+z.height/2}]});}
  else await p.keyboard.down("u");
  for(let n=0;n<600;n++){
   r=await run(8);
   if(r.phase==="naruto-yw-u"){roots.add(r.frame);if(!seen){seen=true;if(kind==="near")await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else await p.keyboard.up("u");}
    if(kind==="cancel"&&!j&&r.frame>=351){j=true;from=r.frame;await p.keyboard.down("j");}
   }else if(r.phase==="naruto-yw-j"){jroots.add(r.frame);await p.keyboard.up("j");}
   if(r.shine)shines.add(r.shine);for(const h of r.contacts)if(h.tick>tick&&h.attacker==="p1")hits.set(h.tick,h);
   if(seen&&r.phase==="naruto-yw-move"&&r.vpose==="idle")break;
  }
  await p.keyboard.up("j");await p.keyboard.up("u");
  const pcm=await p.evaluate(n=>window.bleachSound.slice(n),cues),draw=await p.evaluate(()=>window.wankaiDraw.oneU),hs=[...hits.values()],data={kind,r,hp,qi,vqi,life,roots:[...roots],jroots:[...jroots],from,hits:hs,shines:[...shines],pcm,draw,base};console.log(JSON.stringify(data));
  assert(seen&&r.phase==="naruto-yw-move"&&r.frame===1&&r.sym===1302&&r.hp===life&&pcm.filter(x=>x[0]===8261&&x[2]===22050).length===2&&shines.has("#f81020")&&draw-base>8,JSON.stringify(data));
  assert(kind==="far"?hs.length===0&&r.vhp===hp&&r.qi===qi+5:kind==="near"?hs.length===2&&hs[0].frame===342&&hs[1].frame>=346&&hs[1].frame<=348&&r.vhp===hp-40&&Math.abs(r.qi-qi-11.8)<1e-7:from>=351&&from<358&&jroots.has(133)&&jroots.has(135)&&hs.some(h=>h.frame>=135&&h.frame<=137)&&r.vhp===hp-hs.length*20&&Math.abs(r.qi-qi-5-hs.length*3.4)<1e-7,JSON.stringify(data));
 }
}
