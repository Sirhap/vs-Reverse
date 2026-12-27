import assert from "node:assert/strict";
export async function verifyRenjiDashBisha({p,cdp,read,wait}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p2.qi===300&&w.f.p1.hp===1000;
 const point=async(k,id)=>{const r=await p.locator('[data-key="'+k+'"]').boundingBox();assert(r);return {x:r.x+r.width/2,y:r.y+r.height/2,id};};
 for(const [name,direction,birth] of [["ground",null,475],["super","ArrowDown",798],["upper","ArrowUp",603]]){
  await wait(idle,"ready for dash-"+name);const start=(await read()).f.tick;
  await p.keyboard.down("ArrowRight");await p.keyboard.down("Numpad3");await wait(w=>w.f.p2.active==="dash"&&w.f.p2.frame>=34,"active dash from real key");await p.keyboard.up("Numpad3");await p.keyboard.up("ArrowRight");
  if(name==="super"){const pts=[await point(direction,1),await point("Numpad5",2)];await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:pts});}
  else {if(direction)await p.keyboard.down(direction);await p.keyboard.down("Numpad5");}
  await wait(w=>w.f.p2.renjiBisha?.from==="dash","authored dash→"+name);
  if(name==="super")await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else {await p.keyboard.up("Numpad5");if(direction)await p.keyboard.up(direction);}
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),start),index=rows.findIndex(r=>r.p2.renjiBisha?.from==="dash"),last=rows[index-1].p2,entered=rows[index].p2;
  assert(last.active==="dash"&&last.frame>=32&&last.frame<43);assert.equal(last.vecX,18.4);assert(Math.abs(entered.x-last.x-9.2)<1e-6);assert.equal(entered.vecX,0);assert([birth,birth+1].includes(entered.frame));assert.equal(entered.qi,name==="super"?0:200);
  await wait(idle,"native cut-in and real training recovery");console.log("dash→"+name,last.frame,entered.frame,entered.x-last.x,entered.qi);
 }
}
