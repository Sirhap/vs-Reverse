import assert from "node:assert/strict";
export async function verifyRenjiAirTraining({p,cdp,wait,read}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000;
 const rowsSince=b=>p.evaluate(b=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=b),b);
 async function move(which){
  const {f}=await read(),toward=f.p2.x>f.p1.x?"ArrowLeft":"ArrowRight",back=toward==="ArrowLeft"?"ArrowRight":"ArrowLeft",key=which==="far"?back:toward;
  await p.keyboard.down(key);await wait(w=>w.f.p2.pose==="walk"&&(which==="far"?Math.abs(w.f.p1.x-w.f.p2.x)>210:Math.abs(w.f.p1.x-w.f.p2.x)<=30),"walk "+which);await p.keyboard.up(key);await wait(idle,"idle for jump");
 }
 async function key(input,down,touch){
  if(!touch)return p.keyboard[down?"down":"up"](input);
  const box=await p.locator('#local-duel-controls [data-key="'+input+'"]').boundingBox();assert(box?.height,input);
  await cdp.send("Input.dispatchTouchEvent",{type:down?"touchStart":"touchEnd",touchPoints:down?[{id:12,x:box.x+box.width/2,y:box.y+box.height/2}]:[]});
 }
 await wait(idle,"real practice recovered");
 for(const [kind,range,touch] of (process.env.BVN_RENJI_AIR_TARGET==="1"?[["air-j","near",false],["air-u","near",true]]:[["j","near",false],["u","near",true],["chain","far",false]])){
  if(range==="near")await move("far");await move(range);
  const base=(await read()).f.tick,[n,i]=await p.evaluate(()=>[rooftopObserved.formats.length,rooftopObserved.renjiAirInk??0]);
  const aerial=kind.startsWith("air-");
  if(aerial)await p.keyboard.down("KeyK");
  await key("Numpad2",true,touch);await wait(w=>w.f.p2.pose==="jump"&&(aerial?w.f.p2.y<512&&w.f.p1.y<512:w.f.p2.y<565&&w.f.p2.y>535),"actual launch");await key("Numpad2",false,touch);
  const attack=kind.endsWith("u")?"Numpad4":"Numpad1";
  await key(attack,true,touch);await wait(w=>w.f.p2.active==="renji-air","original "+kind+" enter");await key(attack,false,touch);
  if(aerial){await wait(w=>w.f.p1.y<569,"actual opponent launched");await p.keyboard.up("KeyK");}
  if(kind==="chain"){await wait(w=>w.f.p2.frame===90,"J before skill grant");await key("Numpad4",true,false);await wait(w=>w.f.p2.frame===101||w.f.p2.frame===102,"F92 chain");await key("Numpad4",false,false);}
  await wait(idle,"original "+kind+" fall and land");const rows=await rowsSince(base),hits=rows.flatMap(r=>r.contacts),audio=await p.evaluate(b=>rooftopObserved.formats.slice(b).map(v=>v.join()),n);
  const ink=await p.evaluate(()=>rooftopObserved.renjiAirInk??0)-i,frames=[...new Set(rows.map(r=>r.p2.frame))],hurt=[...new Set(rows.map(r=>r.p1.frame))];
  console.log(JSON.stringify({kind,range,ink,frames,hurt,hits:hits.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hurtVelocity]),audio,effects:[...new Set(rows.flatMap(r=>r.renjiDirection.effects.map(e=>e.source)))]}));
  assert(ink>0&&frames.includes(65)&&frames.some(n=>n>=70&&n<=74));assert(rows.at(-1).p2.y===570);
  if(aerial){const h=rows.find(r=>r.contacts.some(c=>c.id==="tk"||c.id==="tz"));assert(h?.p1.y<569&&h.p2.y<569,"both bodies physically airborne, not a landing contact");console.log(JSON.stringify({actualAirTargetY:h.p1.y,ownerY:h.p2.y,contact:h.contacts[0].id}));}
  if(kind.endsWith("j")){assert.deepEqual(hits.map(h=>[h.id,h.hpAfter,h.hitType]),[["tk",960,1]]);assert(audio.includes("44100,1,2778")&&audio.includes("22050,1,7423"));assert(!rows.some(r=>r.p1.actionState===22));}
  if(kind.endsWith("u")){assert.deepEqual(hits.map(h=>[h.id,h.hpAfter,h.hitType]),[["tz",900,6]]);assert(hurt.includes(795)&&hurt.includes(814)&&hurt.includes(823)&&!hurt.includes(805));assert(rows.some(r=>r.renjiDirection.effects.some(e=>e.source===280))&&rows.some(r=>r.renjiDirection.effects.some(e=>e.source===246)));for(const fmt of ["44100,2,39168","22050,2,8261","22050,1,9024","22050,1,33888"])assert(audio.includes(fmt),fmt);}
  if(kind==="chain"){assert(!hits.length&&frames.includes(92)&&frames.includes(107)&&rows.some(r=>r.p2.renjiAirSource?.qiDelta===5));}
 }
}
