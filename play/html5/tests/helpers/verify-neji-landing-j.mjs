// Called after the ordinary title -> roster -> assists -> Xianshi training route.
import assert from "node:assert/strict";
export async function verifyNejiLandingJ({p,read,wait,cdp}){
 const press=k=>p.keyboard.down(k),release=k=>p.keyboard.up(k);
 const idle=w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.freeze;
 const frame=f=>wait(w=>w.f.p2.frame===f,"宁次 F"+f);
 const media=()=>p.evaluate(()=>({count:nejiObserved.actor,voices:nejiObserved.voices??[],jPaint:nejiObserved.jPaint,pcm:nejiObserved.pcm}));
 // Compare the actual started AudioBuffer with independent decode of the two
 // original registered raw WAV sources in this same Chromium audio engine.
 const originalPcm=await p.evaluate(async()=>{const out=[];for(const [id,hz] of [[60,22050],[61,44100]]){const r=await fetch(new URL(`assets/stock-neji-j1/sound-${id}.wav`,location.href));if(!r.ok)throw Error("missing original PCM");const b=await new OfflineAudioContext(1,1,hz).decodeAudioData(await r.arrayBuffer());out.push(nejiObserved.hashPcm(b));}return out;});
 assert.deepEqual(originalPcm.map(v=>v.slice(0,3)),[[3304,22050,1],[8064,44100,1]]);
 const k="Numpad2",j="Numpad1";
 const touch=async down=>{
  const b=await p.locator('#local-duel-controls [data-key="Numpad1"]').boundingBox();assert(b);
  await cdp.send("Input.dispatchTouchEvent",{type:down?"touchStart":"touchEnd",
   touchPoints:down?[{id:3,x:b.x+b.width/2,y:b.y+b.height/2}]:[]});
 };
 for(const route of ["early","up","far","left","right"]){
  const near=route==="left"||route==="right",mirror=route==="right",allowed=near||route==="far";
  if(mirror){
   await press("KeyD");await press("KeyK");
   await wait(w=>w.f.p1.x>w.f.p2.x+48&&w.f.p1.pose==="jump","一护跨到另一侧");
   await release("KeyK");await release("KeyD");await wait(idle,"落地");
  }
  if(near){const dir=mirror?"ArrowRight":"ArrowLeft";await press(dir);
   await wait(w=>Math.abs(w.f.p1.x-w.f.p2.x)<27,"宁次走近");await release(dir);await wait(idle,"停稳");}
  const start=(await read()).f,before=await media();
  await press(k);await frame(50);await release(k);
  if(route==="early"){await press(j);await frame(55);await release(j);}
  else if(route==="up"){await frame(67);await press("ArrowUp");await press(j);await frame(69);await release(j);await release("ArrowUp");}
  else{
   await frame(mirror?69:67);
   if(mirror)await touch(true);else await press(j);
   await wait(w=>w.f.p2.active==="candidate-j"||idle(w),"落地授权判定");
   if(mirror)await touch(false);else await release(j);
  }
  await wait(idle,"双方恢复");const after=await media();
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),start.tick);
  const index=rows.findIndex(r=>r.p2.active==="candidate-j"),hits=rows.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2");
  const voices=after.voices.slice(before.voices.length),pcm=after.pcm.slice(before.pcm.length),jPaint=after.jPaint-before.jPaint;
  assert(rows.some(r=>r.p2.frame===50&&r.p2.vecY===-15));
  assert.equal(rows.at(-1).p2.y,start.p2.y);assert.equal(rows.at(-1).p2.frame,1);
  assert(after.count>before.count);
  if(allowed){
   assert(index>0&&[67,68,69].includes(rows[index-1].p2.frame),"须由落地授权直接进入，而不是回站后才出拳");
   assert([122,123].includes(rows[index].p2.frame));assert.equal(rows[index].p2.facing,mirror?1:-1);
   assert.deepEqual(voices.map(v=>v[0]),[3304,8064]);assert.equal(voices[0][1],voices[1][1]);assert(jPaint>0);assert.deepEqual(pcm,originalPcm);
  }else{assert.equal(index,-1);assert.deepEqual(voices,[]);assert.deepEqual(pcm,[]);assert.equal(jPaint,0);}
  assert.equal(hits.length,Number(near));if(near){assert.equal(hits[0].sourceFrame,124);assert.equal(hits[0].hpBefore-hits[0].hpAfter,20);}
  console.log(JSON.stringify({route,frames:[...new Set(rows.map(r=>r.p2.frame))],hits,voices,pcm,jPaint}));
 }
}
