import assert from "node:assert/strict";
import {didalaControls} from "./didala-controls.mjs";

export async function exerciseDidalaThrows({p,c,keyboard=false}){
 const {wait,press:touchPress}=await didalaControls({p,c});
 async function keyboardPress(keys,pred){
  const list=[keys].flat();
  for(const key of list)await p.keyboard.down(key);
  try{return await wait(pred,list.join("+"));}
  finally{for(const key of [...list].reverse())await p.keyboard.up(key);}
 }
 const press=keyboard?keyboardPress:touchPress;
 const ready=()=>wait(r=>r.p2.pose==="idle"&&r.p1.pose==="idle"&&r.p1.hp===1000,"restore");
 for(const [key,first,finish,hp,effect,counts] of [
  ["Numpad1",411,419,950,651,[4156,4130]],
  ["Numpad4",433,448,850,825,[6234,16288]]
 ]){
  const start=await ready(),dir=start.p2.x>start.p1.x?"ArrowLeft":"ArrowRight";
  await press(dir,r=>Math.abs(r.p2.x-r.p1.x)<=31);
  const before=await ready();
  await p.clock.runFor(100);
  console.log("gap",before.p2.x-before.p1.x);
  await press([dir,key],r=>r.p2.frame===first||r.p2.frame===first+1);
  await wait(r=>r.p1.hp===hp,"throw damage");
  if(process.env.BVN_CAPTURE)await p.screenshot({path:process.env.BVN_CAPTURE+"-"+first+".png"});
  await ready();
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),before.tick);
  const hits=rows.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2");
  const media=await p.evaluate(()=>window.didalaObserved);
  console.log(first,hits.map(h=>[h.id,h.hpAfter,h.sourceFrame]),media.throw1,media.throw2,media.pcm.map(a=>a[2]));
  assert.deepEqual(hits.map(h=>[h.sourceFrame,h.hpAfter]),[[first+1,1000],[finish,hp]]);
  assert(media[first===411?"throw1":"throw2"]>0);
  for(const symbol of [397,effect])assert(rows.some(r=>r.xzJ4?.effects?.some(e=>e.source===symbol)));
  for(const count of counts)assert.equal(media.pcm.filter(a=>a[2]===count).length,1);
 }
}
