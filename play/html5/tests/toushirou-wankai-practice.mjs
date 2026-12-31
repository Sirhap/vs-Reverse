import assert from "node:assert/strict";
export async function practiceWankai({p,rows,read,wait,cdp,route,mirror,inward,away}){
 const idle=w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.freeze;
 const startChord=async()=>{
  if(mirror){const points=[];for(const [id,key] of [[8,"Numpad1"],[9,"Numpad2"]]){const r=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(r?.width);points.push({id,x:r.x+r.width/2,y:r.y+r.height/2});}await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});}
  else{await p.keyboard.down("Numpad1");await p.keyboard.down("Numpad2");}
 };
 const endChord=async()=>{if(mirror)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else{await p.keyboard.up("Numpad2");await p.keyboard.up("Numpad1");}};
 if(route.endsWith("-low")){
  // Real empty neutral bisha consumes 100 Qi before the training recovery.
  await p.keyboard.down(away);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>250,"real away walk",4);await p.keyboard.up(away);await wait(idle,"far stand");
  await p.keyboard.down("Numpad5");await wait(w=>w.f.p2.active==="toushirou-bisha"&&w.f.p2.qi===200,"real 100qi expenditure",4);await p.keyboard.up("Numpad5");
  await wait(idle,"actual empty I recovery");const before=(await read()).f;assert.equal(before.p2.qi,200);
  await startChord();await p.clock.runFor(52);await endChord();
  const h=(await rows(before.tick)).filter(w=>w.p2.wankaiInput?.every(Boolean));assert(h.length&&h.every(w=>!w.p2.toushirouTransform&&w.p2.qi===before.p2.qi&&w.p2.pose==="idle"));
  console.log(JSON.stringify({route,qi:before.p2.qi,refused:h.length}));return;
 }
 if(route.endsWith("-walk")){
  await p.keyboard.down(away);const w=(await wait(z=>z.f.p2.pose==="walk","ordinary walk",4)).f;await startChord();await p.clock.runFor(48);await endChord();await p.keyboard.up(away);
  const h=(await rows(w.tick)).filter(z=>z.p2.wankaiInput?.every(Boolean));assert(h.length&&h.every(z=>!z.p2.toushirouTransform&&z.p2.qi===300));
  console.log(JSON.stringify({route,refused:h.length,poses:h.map(z=>z.p2.pose)}));return;
 }
 const base=(await read()).f;const m0=await p.evaluate(()=>({formats:toushirouObserved.formats.length,wankai:toushirouObserved.wankai,wanjie:toushirouObserved.wanjie,wanjieJ:toushirouObserved.wanjieJ,face:toushirouObserved.face,strip:toushirouObserved.strip}));
 if(route.endsWith("-early")){
  await p.keyboard.down("Numpad1");await wait(z=>[148,149].includes(z.f.p2.frame)&&z.f.p2.active==="candidate-j","early signed J1",4);await p.keyboard.down("Numpad2");
 }else await startChord();
 const begin=(await wait(w=>w.f.p2.active==="toushirou-transform","J+K native transformation",4)).f;
 assert.equal(begin.p2.qi,0);await endChord();
 await wait(w=>w.f.p2.id==="toushirou_wanjie"&&w.f.p2.frame===1120,"real F1207 -> F1120",4);
 await wait(w=>w.f.p2.id==="toushirou_wanjie"&&w.f.p2.pose==="idle"&&w.f.p2.frame===1,"new #894 neutral",4);
 const h=await rows(base.tick),trans=h.filter(z=>z.p2.toushirouTransform),old=trans.filter(z=>z.p2.id==="toushirou"),intro=trans.filter(z=>z.p2.id==="toushirou_wanjie"),cut=trans.filter(z=>z.p2.toushirouTransform.only);
 const m=await p.evaluate(o=>({formats:toushirouObserved.formats.slice(o.formats),wankai:toushirouObserved.wankai-o.wankai,wanjie:toushirouObserved.wanjie-o.wanjie,face:toushirouObserved.face-o.face,strip:toushirouObserved.strip-o.strip}),m0);
 console.log(JSON.stringify({route,base:{qi:base.p2.qi,hp:base.p2.hp,energy:base.p2.energy},first:old[0]?.p2,last:intro.at(-1)?.p2,cut:cut.length,cutWorld:[...new Set(cut.map(z=>z.world))],events:trans.filter(z=>z.p2.toushirouTransform.event).map(z=>[z.p2.frame,z.p2.toushirouTransform.event]),m}));
 assert.deepEqual([...new Set(old.map(z=>z.p2.frame))],Array.from({length:63},(_,i)=>1144+i));
 assert.deepEqual([...new Set(intro.map(z=>z.p2.frame))],Array.from({length:67},(_,i)=>1120+i));
 assert.equal(begin.p2.toushirouTransform.from,route.endsWith("-early")?"砍1":"站立");
 assert(cut.length>180&&new Set(cut.map(z=>z.world)).size===1&&cut.every(z=>z.p1.x===cut[0].p1.x&&z.p1.frame===cut[0].p1.frame));
 assert(cut.every(z=>z.toushirouHeavy.transformHidden&&z.toushirouZoom===3.5));assert(!intro.find(z=>z.p2.frame===1168).toushirouHeavy.transformHidden);
 assert(trans.every(z=>z.p2.hp===base.p2.hp&&z.p2.energy===base.p2.energy&&!z.p2.toushirouHittable&&z.p2.qi===0));
 assert.deepEqual([...new Set(old.map(z=>z.p2.toushirouTransform.outer))],[2]);assert.deepEqual([...new Set(intro.map(z=>z.p2.toushirouTransform.outer))],[3]);
 for(const [len,hz] of [[9070,11025],[48104,11025],[13205,11025],[15344,11025],[11565,11025],[29952,22050]])assert.equal(m.formats.filter(x=>x[0]===len&&x[1]===hz&&x[2]===1).length,1);
 assert(m.wankai>50&&m.wanjie>50&&m.face===0&&m.strip===0);
 const x=(await read()).f.p2.x;await p.keyboard.down(away);await wait(z=>Math.abs(z.f.p2.x-x)>35&&Math.abs(z.f.p2.vecX)===10,"new #894 original speed",4);await p.keyboard.up(away);
 await p.keyboard.down(inward);await wait(z=>Math.abs(z.f.p2.x-z.f.p1.x)<32,"new approach",4);await p.keyboard.up(inward);await wait(idle,"#894 idle");
 const tick=(await read()).f.tick;await p.keyboard.down("Numpad1");await wait(z=>z.f.p2.active==="candidate-j","new #894 J",4);await p.keyboard.up("Numpad1");await wait(z=>z.f.p1.hp===970,"new J real damage");await wait(idle,"new J end");
 const j=(await rows(tick)).flatMap(z=>z.contacts);const paint=await p.evaluate(o=>({draw:toushirouObserved.wanjieJ-o.wanjieJ,formats:toushirouObserved.formats.slice(o.formats)}),m0);
 assert.equal(j.length,1);assert.equal(j[0].id,"k1");assert.equal(j[0].hitType,1);assert.equal(j[0].hurtVelocity.x,mirror?3:-3);assert(paint.draw>0&&paint.formats.some(f=>f[0]===8064&&f[1]===44100&&f[2]===1)&&paint.formats.some(f=>f[0]===7423));
 console.log(JSON.stringify({route,contact:j[0],newFormDraw:paint.draw,after:(await read()).f.p2.toushirouForm}));
}
