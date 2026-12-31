import assert from "node:assert/strict";
export async function practiceItachiAirHurt(p,route){
 const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
 async function wait(fn,label){for(let i=0;i<300;i++){const r=await read();if(fn(r))return r;await p.clock.runFor(12);}throw Error(label+" "+JSON.stringify(await read()));}
 const both=()=>wait(r=>!r.freeze&&r.p2.pose==="idle"&&r.p1.pose==="idle","both idle");
 if(route==="roof"){
  await p.keyboard.down("ArrowRight");await wait(r=>r.p2.x>877,"P2 room");await p.keyboard.up("ArrowRight");await both();
  await p.keyboard.down("KeyD");await wait(r=>r.p1.x>735,"P1 below roof");await p.keyboard.up("KeyD");await both();
  await p.keyboard.down("KeyK");await wait(r=>r.p1.y<530,"P1 climbs");await p.keyboard.up("KeyK");await wait(r=>r.p1.pose==="idle"&&r.p1.y<550,"P1 roof");
  await p.keyboard.down("KeyA");await wait(r=>r.p1.x<=733&&r.p1.facing===-1,"roof edge");await p.keyboard.up("KeyA");await both();
  await p.keyboard.down("ArrowLeft");await wait(r=>r.p2.x<690,"P2 outside roof");await p.keyboard.up("ArrowLeft");await both();
 }else{
  await p.keyboard.down("ArrowLeft");await wait(r=>r.p2.x-r.p1.x<=46,"P2 to P1");await p.keyboard.up("ArrowLeft");await both();
 }
 const start=await read(),[m0,art0]=await p.evaluate(()=>[itachiGroundObserved.pcm.length,itachiGroundObserved.hurtArt.length]);
 await p.keyboard.down("Numpad2");await wait(r=>r.p2.frame===46&&r.p2.vecY<0,"P2 native jump");await p.keyboard.up("Numpad2");
 // The actor's raw jump vector decays to 0; gravity is a separate
 // channel. Wait for the measured apex then a larger real Y, not raw vy>0.
 const apex=await wait(r=>r.p2.frame===51&&r.p2.vecY===0&&r.p2.y<=439,"physical apex");
 const at=await wait(r=>r.tick>apex.tick&&r.p2.frame===51&&r.p2.y>=(route==="roof"?440:500)&&r.p2.y<570,"physical descent");
 await p.keyboard.down("KeyJ");await wait(r=>r.p1.active==="attack"&&[130,131].includes(r.p1.frame),"P1 ground J");await p.keyboard.up("KeyJ");
 await p.clock.runFor(1700);
 const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),start.tick),contacts=rows.flatMap(r=>r.contacts??[]).filter(e=>e.attacker==="p1"&&e.target==="p2"),hurt=rows.filter(r=>r.p2.active==="candidate-hurt");
 const geometry=await p.evaluate(async list=>{
  const {loadOriginalItachiMotion}=await import(new URL("core/original-stock-itachi.mjs",location.href));
  const {readStockFirstJFrame}=await import(new URL("core/stock-first-j.mjs",location.href));
  const {stockSecondJWorldRect,stockSecondJIntersection}=await import(new URL("core/stock-second-j.mjs",location.href));
  const pack=await loadOriginalItachiMotion({});if(!pack)throw Error("missing signed #566 motion geometry");
  try{return list.filter(r=>[131,132].includes(r.p1.frame)&&r.p2.active==="move").map(r=>{
   const a=stockSecondJWorldRect(readStockFirstJFrame("ichigo",r.p1.frame)?.attack,r.p1),b=pack.bodyArea(r.p2.frame,r.p2.x,r.p2.y,r.p2.facing);
   const overlap=a&&b&&stockSecondJIntersection(a,{left:b.x,top:b.y,right:b.x+b.width,bottom:b.y+b.height});return {f:r.p1.frame,other:r.p2.frame,x:r.p2.x,y:r.p2.y,overlap};
  });}finally{pack.dispose();}
 },rows.map(r=>({p1:r.p1,p2:r.p2})));
 const pcm=await p.evaluate(n=>itachiGroundObserved.pcm.slice(n),m0),last=rows.at(-1);
 const restores=rows.flatMap(r=>r.restore?.patches??[]).filter(v=>v.seat==="p2"&&v.key==="hp"),art=await p.evaluate(n=>itachiGroundObserved.hurtArt.slice(n),art0);
 console.log(JSON.stringify({route,art:[art.filter(y=>y===1296).length,art.filter(y=>y===1377).length],restores,at:[at.p1.x,at.p1.y,at.p2.x,at.p2.y,at.p2.frame],geometry,contacts,hurt:hurt.filter((v,i)=>!i||v.p2.frame!==hurt[i-1].p2.frame).map(r=>[r.p2.frame,r.p2.y,r.p2.vecY,r.p2.itachiAirHurt]),after:[last.p2.pose,last.p2.frame,last.p2.y,last.p2.hp],pcm}));
 assert.equal(contacts.length,1);const hit=contacts[0];assert([131,132].includes(hit.sourceFrame)&&hit.hitRect.width>0&&hit.hitRect.height>0);assert.deepEqual([hit.hpBefore,hit.hpAfter,hit.hurtVelocity.x,hit.hurtVelocity.y],[1000,960,route==="roof"?-3:3,-3]);
 assert.equal(hurt[0].p2.frame,968);assert(hurt.some(r=>r.p2.y<hurt[0].p2.y));assert(hurt.some(r=>r.p2.itachiAirHurt?.gap===4)&&hurt.some(r=>r.p2.itachiAirHurt?.gap===0));
 assert(rows.some(r=>r.p2.itachiHurtResume));assert(hurt.some(r=>r.p2.hp===960));assert.equal(last.p2.hp,1000);assert.deepEqual(restores.map(v=>[v.before,v.after,v.reason]),[[960,1000,"training-restore"]]);
 assert(art.includes(1296)&&art.includes(1377));assert.equal(pcm.filter(([hz,,len])=>hz===22050&&len===7423).length,1);assert.equal(last.p2.y,570);assert.equal(last.p2.pose,"idle");assert(rows.every(r=>r.p1.hp===1000));
}
