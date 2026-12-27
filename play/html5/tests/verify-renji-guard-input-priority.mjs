import assert from "node:assert/strict";
// Retained source defense slots: super > skill1 > zhao2 > jumpDown.
// Opposite up/down does not erase an existing down-grant merely because the
// ungranted up-action would win when standing.
export async function verifyRenjiGuardInputPriority({p,cdp,read,wait}){
 const ready=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000&&w.f.p2.qi===300;
 const point=async(k,id)=>{const bb=await p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox();assert(bb);return {id,x:bb.x+bb.width/2,y:bb.y+bb.height/2};};
 const rest=async()=>{await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await wait(ready,"original move finished");};
 for(const [keys,active,first] of [
  [["Numpad1","Numpad2"],"renji-direction-j",203],
  [["ArrowUp","Numpad4"],"renji-down-u",331],
  [["Numpad4","Numpad1","Numpad5"],"renji-super-bisha",798],
 ]){
  await wait(ready,"ready for held skip");const down=await point("ArrowDown",1);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[down]});
  await wait(w=>w.f.p2.frame===1020&&w.f.p2.renjiGuard?.active,"signed guard");const t=(await read()).f.tick;
  const points=await Promise.all(keys.map((k,i)=>point(k,i+2)));
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[down,...points]});await p.clock.runFor(50);
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t),attack=rows.find(r=>r.p2.active!=="guard");
  assert(attack&&attack.p2.active===active&&[first,first+1].includes(attack.p2.frame),JSON.stringify({keys,actual:attack?.p2,tail:rows.at(-1)?.p2}));
  assert(rows.every(r=>r.p2.actionState!==50));
  console.log("native guard input priority",keys.join("+"),attack.p2.frame,attack.p2.qi);
  await rest();
 }
}
