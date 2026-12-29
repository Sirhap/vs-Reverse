import assert from "node:assert/strict";
export async function proveKenpachiArmor(p,read,wait){
 await p.evaluate(()=>{
  const v=window.armorPaint={white:0,yellow:0};const draw=CanvasRenderingContext2D.prototype.drawImage,seen=new WeakMap();
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
   if(this.canvas.id==="duel"&&im instanceof OffscreenCanvas&&args.length===2){
    let key=seen.get(im);
    if(key===undefined){key=null;const g=im.getContext("2d");if(g){const px=g.getImageData(0,0,im.width,im.height).data;let n=0,colors=new Set();for(let i=0;i<px.length;i+=4)if(px[i+3]>12){n++;colors.add((px[i]<<16)+(px[i+1]<<8)+px[i+2]);if(colors.size>1)break;}if(n>20&&colors.size===1)key=colors.has(0xffff00)?"yellow":colors.has(0xffffff)?"white":null;}seen.set(im,key);}
    if(key)v[key]++;
   }return draw.call(this,im,...args);
  };
 });
 const ready=w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000&&!w.f.freeze;
 for(const superCast of [false,true]){
  await wait(w=>ready(w)&&w.f.p2.qi===300&&w.f.p2.energy>=100,"reset HP Qi energy");
  let f=(await read()).f;const approach=f.p2.x>f.p1.x?"ArrowLeft":"ArrowRight";if(Math.abs(f.p2.x-f.p1.x)>32){await p.keyboard.down(approach);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<=32,"real near contact");await p.keyboard.up(approach);await wait(ready,"settle");}
  f=(await read()).f;const face=f.p2.x>f.p1.x?1:-1;if(f.p1.facing!==face){const k=face===1?"KeyD":"KeyA";await p.keyboard.down(k);await wait(w=>w.f.p1.facing===face,"blade face defender");await p.keyboard.up(k);await wait(ready,"turn rest");}
  const t=(await read()).f.tick,obs=await p.evaluate(()=>({...armorPaint,c:chadObserved.formats.length}));
  if(superCast)await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad5");await p.keyboard.down("KeyJ");await wait(w=>w.f.p2.active==="kenpachi-bisha"&&w.f.p1.active==="attack","true simultaneous casts");await p.keyboard.up("Numpad5");await p.keyboard.up("KeyJ");if(superCast)await p.keyboard.up("ArrowDown");
  const hit=await wait(w=>w.f.contacts.some(h=>h.attacker==="p1"),"original J hits defensive armor");
  const a=hit.f.p2,h=hit.f.contacts.find(h=>h.attacker==="p1");console.log(JSON.stringify({superCast,frame:a.frame,hit:h.kind,hp:a.hp,energy:a.energy}));assert.equal(h.kind,"steel");assert.equal(a.hp,superCast?988:974);assert.equal(a.energy,superCast?92:84);assert(superCast?a.frame>=805&&a.frame<831:a.frame>=607&&a.frame<610);assert.equal(a.active,"kenpachi-bisha");
  await wait(w=>w.f.kenpachiHeavy?.effects?.some(e=>e.source===519),"source steel flash");
  const q=await p.evaluate(o=>({white:armorPaint.white-o.white,yellow:armorPaint.yellow-o.yellow,cues:chadObserved.formats.slice(o.c)}),obs);
  assert((superCast?q.yellow:q.white)>0,JSON.stringify(q));assert.equal(q.cues.filter(v=>v.join()==="30848,22050,1").length,1);console.log(JSON.stringify({superCast,t,glow:[q.white,q.yellow],cues:q.cues}));await wait(ready,"true dual recovery");
 }
}
