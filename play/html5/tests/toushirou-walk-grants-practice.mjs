import assert from "node:assert/strict";

export async function practiceWalkGrants({p,rows,wait,read}){
 const start=(await read()).f.tick,media0=await p.evaluate(()=>toushirouObserved.formats.length);
 const ready=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000&&!w.f.freeze;
 async function walking(toward=false){
  let f=(await read()).f;
  if(Math.abs(f.p2.x-f.p1.x)<260){
   const away=f.p2.x>f.p1.x?"ArrowRight":"ArrowLeft";await p.keyboard.down(away);
   await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>260,"re-establish real remote distance after motion");
   await p.keyboard.up(away);await wait(ready,"repositioned stand");f=(await read()).f;
  }
  const inward=f.p2.x>f.p1.x?"ArrowLeft":"ArrowRight",away=inward==="ArrowRight"?"ArrowLeft":"ArrowRight",key=toward?inward:away;
  await p.keyboard.down(key);
  await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-f.p2.x)>4&&Math.abs(w.f.p2.x-w.f.p1.x)>180,"genuine remote walk "+key,4);
  return key;
 }
 async function chord({key:attack,direction,expect,toward=false}){
  const axis=await walking(toward),t=(await read()).f.tick;
  if(direction)await p.keyboard.down(direction);
  await p.keyboard.down(attack);
  // Must be sampled while the horizontal direction remains physically held.
  await p.clock.runFor(120);
  const observed=await rows(t),entry=observed.findIndex(w=>expect.includes(w.p2.frame));
  console.log(JSON.stringify({axis,attack,direction,expect,entry,states:observed.map(w=>[w.p2.pose,w.p2.frame,w.p2.x])}));
  assert(entry>0,"original walking grant unavailable");
  assert.equal(observed[entry-1].p2.pose,"walk");
  await p.keyboard.up(attack);if(direction)await p.keyboard.up(direction);await p.keyboard.up(axis);
  await wait(ready,"original walk derivation recovered");
 }
 await chord({key:"Numpad1",expect:[148,149]});
 await chord({key:"Numpad4",expect:[315,316],toward:true});
 await chord({key:"Numpad1",direction:"ArrowUp",expect:[249,250],toward:true});
 const axis=await walking(true),t=(await read()).f.tick;
 await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad1");await p.clock.runFor(100);
 await p.keyboard.up("Numpad1");await p.keyboard.down("Numpad4");await p.clock.runFor(100);
 await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowDown");await p.keyboard.up(axis);
 await wait(ready,"rejected moving down inputs leave true stand");
 const denied=await rows(t);assert(!denied.some(w=>[215,216,375,376].includes(w.p2.frame)));
 const h=await rows(start),hits=h.flatMap(w=>w.contacts),media=await p.evaluate(n=>toushirouObserved.formats.slice(n),media0);
 assert(!hits.length&&h.every(w=>w.p2.hp===1000&&w.p1.hp===1000&&w.p1.qi===300&&w.p2.qi===300&&w.p2.energy===100));
 assert.deepEqual(h.filter(q=>q.worldRan&&q.p2.qiDelta).map(q=>[q.p2.frame,q.p2.qiDelta]),[[316,5],[250,10]]);
 for(const cue of [[8064,44100,1],[13894,11025,1],[11507,11025,1],[4507,11025,1],[4130,11025,2]])assert.equal(media.filter(v=>v.join()===cue.join()).length,1);
 console.log(JSON.stringify({movingGroundGrants:true,denied:[...new Set(denied.map(w=>w.p2.frame))],media,contacts:hits.length}));
}
export async function practiceCaptureBoundary({p,rows,read,wait,cdp,near,mirror=false,second=false}){
 // Read-only original geometry: both actors still have their true runtime
 // coordinates. Test the post-movement gap at the actual input tick.
 await p.evaluate(async()=>{
  const {loadOriginalToushirouMotion}=await import("./core/original-stock-toushirou.mjs");
  const {readStockFirstJFrame}=await import("./core/stock-first-j.mjs");
  const {stockSecondJWorldRect}=await import("./core/stock-second-j.mjs");
  const pack=await loadOriginalToushirouMotion();if(!pack)throw Error("missing signed native walk body");
  window.toushirouCatchGeometry=()=>{
   const {p1,p2}=bvnStockTrainingFightEvidence.rows.at(-1),body=pack.bodyArea(p2.frame,p2.x,p2.y,p2.facing),target=stockSecondJWorldRect(readStockFirstJFrame("ichigo",p1.frame)?.body,p1);
   if(!body||!target)return null;
   const nextX=body.x+p2.vecX*.5;
   const facing=nextX<target.left?p2.facing===1:p2.facing===-1;
   const gap=nextX<target.left?target.left-nextX-body.width:nextX-target.right;
   return {frame:p2.frame,pose:p2.pose,gap,dy:Math.abs(p2.y-p1.y),facing,x:[p1.x,p2.x],raw:p2.vecX,input:p2.throwInput,
    warm:p1.toushirouBodyFrame===p1.frame&&p2.toushirouBodyFrame===p2.frame,cache:[p1.toushirouBodyFrame,p2.toushirouBodyFrame]};
  };
  window.disposeToushirouCatchGeometry=()=>pack.dispose();
 });
 const f=(await read()).f,axis=(f.p2.x>f.p1.x)===near?"ArrowLeft":"ArrowRight",button=second?"Numpad4":"Numpad1";
 const points=[];
 async function down(key){
  if(!mirror)return p.keyboard.down(key);
  const q=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(q?.width);
  points.push({id:points.length+1,x:q.x+q.width/2,y:q.y+q.height/2});
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});
 }
 await down(axis);
 const samples=[];
 for(let n=0;n<1500;n++){
  const g=await p.evaluate(()=>toushirouCatchGeometry());samples.push(g);
  if(g?.pose==="walk"&&g.warm&&g.dy<1&&(near?g.facing&&g.gap<2:!g.facing&&g.gap>180))break;
  await p.clock.runFor(4);
 }
 const g=samples.at(-1),tick=(await read()).f.tick;
 console.log(JSON.stringify({near,mirror,second,axis,button,tick,before:samples.slice(-4)}));
 assert(g?.pose==="walk"&&g.warm&&g.dy<1&&(near?g.facing&&g.gap<2:!g.facing&&g.gap>180));
 await p.evaluate(()=>disposeToushirouCatchGeometry());
 const media0=await p.evaluate(()=>({throws:toushirouObserved.throws,catch:toushirouObserved.catch,n:toushirouObserved.formats.length}));
 await down(button);await p.clock.runFor(42);
 const start=await rows(tick);
 console.log(JSON.stringify({input:start.map(r=>[r.tick,r.p2.throwInput,r.p2.frame,r.p2.toushirouBodyFrame,r.p1.toushirouBodyFrame,r.p2.x,r.p1.x,r.p2.facing,r.p2.pose])}));
 if(mirror)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 else{await p.keyboard.up(button);await p.keyboard.up(axis);}
 assert(start.some(r=>r.p2.throwInput.join()===[axis==="ArrowLeft",axis==="ArrowRight",!second,second].join()));
 const entry=near?second?488:469:second?315:148;assert(start.some(r=>[entry,entry+1].includes(r.p2.frame)));
 await wait(w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze,"throw recovery");
 const h=await rows(tick),contacts=h.flatMap(r=>r.contacts.map(c=>[c.id,c.sourceFrame,c.hitType,c.hpAfter,c.hurtVelocity]));
 const media=await p.evaluate(m=>({actor:toushirouObserved.throws-m.throws,catch:toushirouObserved.catch-m.catch,sounds:toushirouObserved.formats.slice(m.n)}),media0);
 const qi=h.filter(r=>r.worldRan&&r.p2.qiDelta).map(r=>[r.p2.frame,r.p2.qiDelta]);
 const freeze=h.flatMap((r,i)=>r.contacts.length?[h.findIndex((z,k)=>k>i&&z.worldRan)-i]:[]);
 const effects=[...new Set(h.flatMap(r=>r.toushirouHeavy.effects.map(e=>e.source)))];
 const held=h.filter(r=>r.p1.catchHeld);
 console.log(JSON.stringify({contacts,media,effects,qi,freeze,held:held.length,frames:[...new Set(h.map(r=>r.p1.frame))]}));
 if(!near){assert(!contacts.length&&!media.actor&&!media.catch&&!held.length);return;}
 const facing=mirror?1:-1;
 assert.deepEqual(contacts,[[second?"sh2":"sh1",second?489:470,11,1000,{x:0*facing,y:0}],
  [second?"sh22":"sh12",second?498:475,second?6:3,second?850:950,{x:facing*(second?10:5),y:second?-16:0}]]);
 assert.deepEqual(freeze,[24,24]);assert.deepEqual(qi,second?[[489,20]]:[[470,10]]);
 assert(h.some(r=>r.p2.frame===(second?497:474)&&r.p2.vecX===8*facing&&r.p2.dampingX===1.6));
 assert(held.length>=24&&held.every(r=>r.p1.frame===777)&&held.some(r=>r.p1.toushirouBodyFrame===777));
 assert(!h.findLast(r=>r.contacts.length).p1.catchHeld&&!h.at(-1).p1.catchHeld);
 assert(media.actor>10&&media.catch>0&&effects.includes(397)&&effects.includes(second?507:651));
 const expected=second?[[5344,22050,1],[9024,22050,1],[11635,22050,1],[26262,22050,1],[15296,22050,1]]:[[5344,22050,1],[8064,11025,1]];
 for(const format of expected)assert.equal(media.sounds.filter(x=>x.join()===format.join()).length,1);
 if(second)assert(effects.includes(543)&&effects.includes(261));
}
