import assert from "node:assert/strict";
import {XIANSHI_STAGE} from "../core/xianshi-stage.mjs";

// All movement comes from the same two visible keyboard controls as normal play.
export async function proveSasukeRoof(p,read,wait){
 const mark=(await read()).f.tick;
 await p.keyboard.down("ArrowRight");
 await wait(w=>w.f.p2.x>=990,"authored right wall");
 await p.keyboard.up("ArrowRight");
 await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.x===990,"10px wall inset");
 await p.keyboard.down("Numpad2");
 await wait(w=>w.f.p2.y<485,"rise through right rooftop");
 await p.keyboard.up("Numpad2");
 const roof=XIANSHI_STAGE.floors[1].y;
 await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.y===roof,"settled on original rooftop");
 const voiceStart=await p.evaluate(()=>{
  const original=CanvasRenderingContext2D.prototype.drawImage;window.sasukeDropCrops=[];
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){
   if(this.canvas.id==="duel"&&image.width===59&&image.height===1110)window.sasukeDropCrops.push(a.slice(0,4));
   return original.call(this,image,...a);
  };return window.sasukeObserved.sounds.length;
 });
 await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad2");
 await wait(w=>w.f.p2.frame===67&&w.f.p2.y>roof,"drop through floor, not second jump");
 await p.keyboard.up("Numpad2");await p.keyboard.up("ArrowDown");
 await wait(w=>w.f.p2.y===XIANSHI_STAGE.playerBottom&&w.f.p2.pose==="idle","actual lower floor recovery");
 const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),mark);
 console.log(JSON.stringify(rows.filter(r=>r.narutoJump?.event).map(r=>[r.narutoJump.event,r.p2.frame,r.p2.x,r.p2.y,r.p2.vecY,r.narutoJump.jumpTimes])));
 const drop=rows.findIndex(r=>r.narutoJump?.event==="drop");
 assert(drop>=0);assert.equal(rows[drop].p2.vecY,5);
 assert.equal(rows[drop].p2.frame,67);assert.equal(rows[drop].narutoJump.jumpTimes,0);
 const landing=rows.slice(drop).find(r=>r.narutoJump?.event==="land");
 assert(landing&&landing.p2.y===570&&[72,73].includes(landing.p2.frame)&&landing.narutoJump.jumpTimes===2);
 assert(rows.slice(drop).some(r=>r.p2.frame===76)&&rows.slice(drop).some(r=>r.p2.frame===77));
 assert(rows.slice(drop).some(r=>r.narutoJump?.fx?.some(e=>e.key==="land"&&e.seat===2)));
 assert(!rows.slice(drop).some(r=>r.contacts?.length||r.p2.active==="sasuke-air-u"));
 assert.equal(rows.at(-1).p2.x,990);assert.equal(rows.at(-1).p2.frame,1);
 const proof=await p.evaluate(s=>({crops:window.sasukeDropCrops,sounds:window.sasukeObserved.sounds.slice(s)}),voiceStart);
 for(const [sy,sw,sh] of [[808,54,76],[885,47,76],[962,45,73],[580,45,73]])
  assert(proof.crops.some(c=>c[0]===1&&c[1]===sy&&c[2]===sw&&c[3]===sh));
 assert.deepEqual(proof.sounds,[3990]);
 console.log(JSON.stringify({roof,x:rows.at(-1).p2.x,drop:rows[drop].p2.frame,land:landing.p2.frame,after:rows.at(-1).p2.frame}));
}
