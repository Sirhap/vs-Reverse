import assert from "node:assert/strict";
export async function proveIkkakuThrows(p,c,read,wait){
 const idle=w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.freeze&&w.f.p1.hp===1000;
 const ready=()=>wait(idle,"idle restored");
 const rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 const cdp=await c.newCDPSession(p);
 async function press(keys,predicate,touch=false){
  if(!touch){for(const k of keys)await p.keyboard.down(k);try{return await wait(predicate,keys.join("+"));}finally{for(const k of [...keys].reverse())await p.keyboard.up(k);}}
  const boxes=await Promise.all(keys.map(k=>p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox()));assert(boxes.every(x=>x?.width));
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:boxes.map((z,id)=>({x:z.x+z.width/2,y:z.y+z.height/2,id}))});
  try{return await wait(predicate,keys.join("+"));}finally{await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});}
 }
 const dimensions=await p.evaluate(async()=>{const m=await(await fetch("./assets/stock-ikkaku-throws/manifest.json")).json();return [m.atlas.width,m.atlas.height];});
 await p.evaluate(dim=>{window.ikkakuThrowDraws=0;const old=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(im,...a){if(this.canvas.id==="duel"&&im.width===dim[0]&&im.height===dim[1])ikkakuThrowDraws++;return old.call(this,im,...a);};},dimensions);
 let w=(await ready()).f,dir=w.p2.x>w.p1.x?"ArrowLeft":"ArrowRight";
 assert(Math.abs(w.p2.x-w.p1.x)>100);
 await press([dir,"Numpad1"],s=>s.f.p2.active==="candidate-j");await ready();
 assert(!(await rows(w.tick)).some(r=>r.p2.active==="ikkaku-throw"||r.contacts.length));
 console.log(JSON.stringify({distant:"ordinary J, no capture"}));
 w=(await ready()).f;dir=w.p2.x>w.p1.x?"ArrowLeft":"ArrowRight";
 await press([dir,"Numpad4"],s=>s.f.p2.active==="ikkaku-direction"&&s.f.p2.frame>=366&&s.f.p2.frame<=367);await ready();
 assert(!(await rows(w.tick)).some(r=>r.p2.active==="ikkaku-throw"||r.contacts.length));
 console.log(JSON.stringify({distant:"ordinary U, no capture"}));
 for(const [key,start,finish,hp,touch] of [["Numpad1",512,518,950,false],["Numpad4",537,544,850,true]]){
  w=(await ready()).f;dir=w.p2.x>w.p1.x?"ArrowLeft":"ArrowRight";
  if(Math.abs(w.p2.x-w.p1.x)>30)await press([dir],s=>Math.abs(s.f.p2.x-s.f.p1.x)<=30);
  const before=(await ready()).f,mark=await p.evaluate(()=>[chadObserved.formats.length,ikkakuThrowDraws]);
  await p.clock.runFor(100);
  await press([dir,key],s=>s.f.p2.active==="ikkaku-throw"&&s.f.p2.frame>=start&&s.f.p2.frame<=start+1,touch);
  await wait(s=>s.f.p1.hp===hp,"native damage "+start);await ready();
  const h=await rows(before.tick),hits=h.flatMap(r=>r.contacts??[]).filter(r=>r.attacker==="p2");
  const effects=[...new Set(h.flatMap(r=>[...(r.ikkakuGround?.effects??[]),...(r.xzJ4?.effects??[])]).map(x=>x.source))];
  const media=await p.evaluate(([i,n])=>({audio:chadObserved.formats.slice(i),draws:ikkakuThrowDraws-n}),mark);
  console.log(JSON.stringify({start,touch,hits:hits.map(r=>[r.id,r.sourceFrame,r.hitType,r.hpAfter]),effects,...media}));
  assert.deepEqual(hits.map(r=>[r.sourceFrame,r.hpAfter,r.hitType]),[[start+1,1000,11],[finish,hp,key==="Numpad1"?3:6]]);
  assert(media.draws>15);
  assert(effects.includes(397));assert(effects.includes(key==="Numpad1"?651:507));
  if(key==="Numpad4"){assert(effects.includes(543)&&effects.includes(261));}
  assert.equal(media.audio.filter(x=>x.join()==="5344,22050,1").length,1);
  assert.equal(media.audio.filter(x=>x.join()===(key==="Numpad1"?"8064,11025,1":"9024,22050,1")).length,1);
  assert(h.some(r=>r.p1.frame===777&&r.p1.pose==="hurt"));
 }
}
