import assert from "node:assert/strict";

async function verifyBody(p){
 const checked=await p.evaluate(async()=>{
  const {loadOriginalJuggoMotion,loadOriginalJuggoFirstJ}=await import("./core/original-stock-juggo.mjs");
  const motion=await loadOriginalJuggoMotion(),first=await loadOriginalJuggoFirstJ();
  let count=0;
  try{
   for(const face of [-1,1]){
    const standing=motion.bodyArea(1,640,570,face);
    if(!standing||standing.width<=0||standing.height<=0)throw Error("missing standing body");
    for(let f=44;f<=70;f++){
     const body=motion.bodyArea(f,640,570,face);
     if(!body||Object.keys(standing).some(k=>body[k]!==standing[k])||motion.attackArea(f,640,570,face))
      throw Error("unexpected jump body or attack F"+f);
     count++;
    }
    for(let f=120;f<=123;f++){
     if(!first.bodyArea(f,640,570,face)||!!first.attackArea(f,640,570,face)!==(f===121||f===122))
      throw Error("unexpected J1 body or attack F"+f);
    }
   }
   return count;
  }finally{motion.dispose();first.dispose();}
 });
 assert.equal(checked,54);
}

export async function verifyJuggoLandingJ({p,read,wait,ready,rows,mirror}){
 const hold=k=>p.keyboard.down(k),free=k=>p.keyboard.up(k),k="Numpad2",j="Numpad1";
 const frame=n=>wait(w=>w.f.p2.frame===n,"Juggo F"+n,12);
 await verifyBody(p);
 for(const route of mirror?["near"]:["early","far","near"]){
  await wait(ready,"Juggo steady");
  await p.clock.runFor(200);
  const near=route==="near",early=route==="early";
  if(near){
   const inward=mirror?"ArrowRight":"ArrowLeft";
   await hold(inward);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<=29,"walk in",12);await free(inward);
   await wait(ready,"face target");
  }
  const pre=(await read()).f,media=await p.evaluate(()=>juggoObserved);
  await hold(k);await frame(49);await free(k);
  if(early){
   await frame(65);await hold(j);await wait(w=>w.f.p2.frame===65&&w.f.p2.j,"pre-grant floor press",4);await free(j);
  }else{
   await frame(near?70:65);await hold(j);
   await wait(w=>w.f.p2.active==="candidate-j"||w.f.p2.pose==="idle","landing J decision",12);await free(j);
  }
  await wait(ready,"recovery");
  const h=await rows(pre.tick),end=await p.evaluate(()=>juggoObserved);
  const i=h.findIndex(z=>z.p2.active==="candidate-j"),hits=h.flatMap(z=>z.contacts);
  const motion=end.motion-media.motion,first=end.first-media.first,audio=end.formats.slice(media.formats.length);
  const frames=[...new Set(h.map(r=>r.p2.frame))];
  console.log(JSON.stringify({route,mirror,frames,from:h[i-1]?.p2.frame,entry:h[i]?.p2.frame,hits,motion,first,audio}));
  assert(frames.includes(44)&&frames.includes(49)&&frames.includes(54)&&frames.includes(65));
  assert(h.some(z=>z.p2.frame===49&&z.p2.vecY===-14));
  assert(h.every(z=>z.p2.qi===pre.p2.qi&&z.p2.energy===pre.p2.energy));
  assert.equal(h.at(-1).p2.frame,1);assert.equal(h.at(-1).p2.y,pre.p2.y);
  assert(motion>0);
  assert.equal(audio.filter(x=>x.join()==="8064,11025,2").length,1);
  assert.equal(audio.filter(x=>x.join()==="8064,44100,1").length,Number(!early));
  assert.equal(hits.length,Number(near));
  if(early){
   assert(h.some(z=>z.p2.j&&z.p2.frame===65));
   assert.equal(i,-1);assert.equal(first,0);assert(frames.includes(70));
   continue;
  }
  if(!near)assert(h.some(z=>z.p2.frame===65&&z.p2.j&&z.p2.active==="move"));
  assert(i>0&&h[i-1].p2.frame===(near?70:66),"must enter from the delayed landing grant");
  assert([120,121].includes(h[i].p2.frame)&&h[i].p2.j&&first>0&&frames.includes(133));
  assert.equal(h[i].p2.facing,mirror?1:-1);
  if(near){
   const hit=hits[0];
   assert.deepEqual([hit.attacker,hit.id,hit.sourceFrame,hit.hitType,hit.hpAfter,hit.hurtVelocity.x],
    ["p2","k1",121,2,960,mirror?2:-2]);
  }
 }
}
