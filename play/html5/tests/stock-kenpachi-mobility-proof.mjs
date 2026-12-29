import assert from "node:assert/strict";
import {XIANSHI_STAGE} from "../core/xianshi-stage.mjs";
export async function proveKenpachiMobility(p,c,read,wait){
 const cdp=await c.newCDPSession(p),touch=async(key,down)=>{if(!down)return cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});const b=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(b);return cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:8,x:b.x+b.width/2,y:b.y+b.height/2}]});};
 const ready=w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.freeze&&w.f.p1.hp===1000,rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 await p.evaluate(()=>{const v=window.mobility={actor:0,air:0,ground:0},old=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(img,...args){if(this.canvas.id==="duel"){if(img.width===92&&img.height===590)v.actor++;if(img.width===69&&img.height===1028)v.air++;if(img.width===110&&img.height===538)v.ground++;}return old.call(this,img,...args);};});
 async function near(){await wait(ready,"ready");const f=(await read()).f,dir=f.p2.x>f.p1.x?"ArrowLeft":"ArrowRight";if(Math.abs(f.p2.x-f.p1.x)>32){await p.keyboard.down(dir);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<32,"actual melee");await p.keyboard.up(dir);await wait(ready,"settle");}}
 async function low(){await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.y<548&&w.f.p2.y>510,"natural low ascent");await p.keyboard.up("Numpad2");}
 // No held key survives until idle: one sampled touch J on the authenticated floor frame.
 for(const air of [false,true]){
  await near();const t=(await read()).f.tick;await low();if(air){await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="kenpachi-air","original aerial slash");await p.keyboard.up("Numpad1");}
  await wait(w=>w.f.p2.frame===65&&w.f.p2.y===570,"delayed floor grant");await touch("Numpad1",true);await p.clock.runFor(18);await touch("Numpad1",false);
  await wait(w=>w.f.p2.active==="candidate-j","direct floor J");await wait(ready,"complete landing combo");
  const rs=await rows(t),i=rs.findIndex(r=>r.p2.active==="candidate-j");assert(i>0&&rs[i-1].p2.frame>=65&&rs[i-1].p2.frame<=67);assert([136,137].includes(rs[i].p2.frame));
  assert.deepEqual(rs.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2").map(h=>[h.id,h.sourceFrame,h.hpAfter]),air?[["tk",83,930],["k1",137,890]]:[["k1",137,960]]);
  console.log(JSON.stringify({air,from:rs[i-1].p2.frame,attack:rs[i].p2.frame}));
 }
 // Right roof reached on the actual stage, not a y assignment.
 await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.x>817,"roof approach");await p.keyboard.up("ArrowRight");await wait(ready,"stand");
 await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.y<480,"reach roof");await p.keyboard.up("Numpad2");await wait(w=>ready(w)&&w.f.p2.y===XIANSHI_STAGE.floors[1].y,"land on right roof");
 let t=(await read()).f.tick;await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.y<270&&w.f.narutoJump?.jumpTimes===0,"physical second jump");await p.keyboard.up("Numpad2");
 await touch("Numpad3",true);await p.clock.runFor(140);await touch("Numpad3",false);await wait(w=>ready(w)&&w.f.p2.y===XIANSHI_STAGE.floors[1].y,"roof after rejected no-jump air dash");
 let rs=await rows(t);assert(!rs.some(r=>r.p2.active==="dash"));assert(rs.some(r=>r.narutoJump?.event==="air-launch"));assert(rs.some(r=>r.narutoJump?.fx?.some(e=>e.key==="air")));
 t=(await read()).f.tick;await p.keyboard.down("ArrowDown");await touch("Numpad2",true);await wait(w=>w.f.p2.frame===58&&w.f.p2.y>493,"real roof drop");await touch("Numpad2",false);await p.keyboard.up("ArrowDown");await wait(w=>ready(w)&&w.f.p2.y===570,"floor after drop");assert((await rows(t)).some(r=>r.narutoJump?.event==="drop"));
 for(const air of [true,false]){
  await wait(w=>ready(w)&&w.f.p2.energy>=100,"stamina");const t=(await read()).f.tick,obs=await p.evaluate(()=>({...mobility,n:chadObserved.formats.length}));
  if(air){await low();await wait(w=>w.f.narutoJump?.jumpTimes===1&&w.f.p2.y<475,"air dash gate");await touch("Numpad3",true);}else await p.keyboard.down("Numpad3");
  await wait(w=>w.f.p2.active==="dash","native dash");if(air)await touch("Numpad3",false);else await p.keyboard.up("Numpad3");await wait(w=>w.f.p2.pose==="idle","original recovery");const rs=await rows(t),motion=rs.find(r=>r.p2.active==="dash"&&r.p2.frame===26),brake=rs.find(r=>r.p2.active==="dash"&&r.p2.frame===30);assert(motion&&brake);assert.equal(Math.abs(motion.p2.vecX),50);assert.equal(motion.p2.energy,air?70:80);assert(motion.p2.kenpachiDash.cross&&!motion.p2.kenpachiDash.hittable);assert(!brake.p2.kenpachiDash.cross&&brake.p2.kenpachiDash.hittable);
  const proof=await p.evaluate(o=>({actor:mobility.actor-o.actor,air:mobility.air-o.air,ground:mobility.ground-o.ground,sfx:chadObserved.formats.slice(o.n).filter(a=>a.join()==="17952,22050,1").length}),obs);
  assert(proof.actor>0&&proof.sfx===1&&(air?proof.air>0&&proof.ground===0:proof.ground>0&&proof.air===0),JSON.stringify(proof));console.log(JSON.stringify({dash:air?"air":"ground",proof}));
 }
}
