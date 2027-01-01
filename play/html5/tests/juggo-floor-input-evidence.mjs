import assert from "node:assert/strict";
// Ticket 110 now owns the actual throw; input is sampled
// while horizontal is held and genuine post-movement body geometry is known.
export async function verifyJuggoHorizontalJ({p,wait,read,ready,rows}){
 const hold=k=>p.keyboard.down(k),free=k=>p.keyboard.up(k),j="Numpad1",u="Numpad4",down="ArrowDown";
 await p.evaluate(async()=>{
  const {loadOriginalJuggoMotion}=await import("./core/original-stock-juggo.mjs"),{readStockFirstJFrame}=await import("./core/stock-first-j.mjs"),{stockSecondJWorldRect}=await import("./core/stock-second-j.mjs");
  const pack=await loadOriginalJuggoMotion();if(!pack)throw Error("signed walk missing");
  window.juggoCatchGeometry=()=>{const {p1,p2}=bvnStockTrainingFightEvidence.rows.at(-1),q=pack.bodyArea(p2.frame,p2.x,p2.y,p2.facing),t=stockSecondJWorldRect(readStockFirstJFrame("ichigo",p1.frame)?.body,p1);
   if(p2.pose!=="walk"||!q||!t)return null;const x=q.x+p2.vecX*.5,l=x<t.left;return {warm:p2.cachedBodyFrame===p2.frame&&p1.cachedBodyFrame===p1.frame,facing:p2.facing===(l?1:-1),gap:l?t.left-x-q.width:x-t.right,dy:Math.abs(p2.y-p1.y)};};
  window.juggoReleaseGeometry=()=>pack.dispose();
 });
 for(const route of ["far-walk-j","far-walk-j-u","far-walk-sj-denied","close-catch-j","close-catch-u","close-catch-up-j","close-catch-up-u"]){
  await wait(ready,"ready "+route);const snap=(await read()).f,left=snap.p2.x>snap.p1.x,inward=left?"ArrowLeft":"ArrowRight",away=left?"ArrowRight":"ArrowLeft";
  const near=route.startsWith("close"),button=route.endsWith("-u")?u:j,k=near?inward:away;
  await hold(k);let g;
  for(let n=0;n<1200;n++){g=await p.evaluate(()=>window.juggoCatchGeometry());if(g&&g.warm&&g.dy<1&&(near?g.facing&&g.gap<2:!g.facing&&g.gap>180))break;await p.clock.runFor(4);}
  assert(g&&g.warm&&g.dy<1&&(near?g.facing&&g.gap<2:!g.facing&&g.gap>180),"post-movement source catch geometry");
  const t=(await read()).f.tick,vertical=route==="far-walk-sj-denied"?down:route.includes("-up-")?"ArrowUp":null;if(vertical)await hold(vertical);if(route==="far-walk-j-u")await hold(j);await hold(button);
  await wait(w=>w.f.tick>=t+5,"five native polls",4);await free(button);if(route==="far-walk-j-u")await free(j);if(vertical)await free(vertical);await free(k);
  const hist=await rows(t),roots=hist.filter(r=>["candidate-j","juggo-direction-j","juggo-u","juggo-up-u","juggo-down-u"].includes(r.p2.active));
  assert(hist.every(r=>(near||r.contacts.length===0&&r.p1.hp===1000)&&r.p2.hp===1000&&r.p1.energy===100&&r.p2.energy===100));
  console.log(JSON.stringify({route,geometry:g,frames:roots.map(r=>r.p2.frame),positions:hist.map(r=>[r.p1.x,r.p2.x,r.p2.frame])}));
  if(route==="far-walk-j"||route==="far-walk-j-u")assert(roots.some(r=>[120,121].includes(r.p2.frame)),"distant genuine walk horizontal+J cannot catch and must fall through to J");
  else assert.equal(roots.length,0,"do not fabricate ungranted walk S+J or replace the earlier in-range catch");
  if(near){const start=button===j?495:521;assert(hist.some(r=>r.p2.active==="juggo-throw"&&[start,start+1].includes(r.p2.frame)),"real earlier catch must consume the horizontal buffer");}
  await wait(ready,"natural recovery "+route);if(near){const h=await rows(t),contacts=h.flatMap(r=>r.contacts).filter(q=>q.attacker==="p2");assert.deepEqual(contacts.map(q=>[q.id,q.hpAfter]),button===j?[["sh1",1000],["sh12",950]]:[["sh2",1000],["sh22",840]]);}
  await p.clock.runFor(200); // release the previous original six-wall buffer
 }
 await p.evaluate(()=>window.juggoReleaseGeometry());
}
