import assert from "node:assert/strict";
export async function verifyRukiaRoofSuper({p,c,until,down,up,touchCombat,actorSymbol=952}){
 const wait=(fn,label,step=8)=>until(fn,label,{step,n:1600}),rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const shikai=actorSymbol===952,guardMode=shikai?"shikai-guard":"guard",superMode=shikai?"shikai-super-bisha":"super-bisha",guardFrame=shikai?929:833;
 const idle=w=>w.g.r.p1Mode===(shikai?"shikai":"walk")&&w.g.r.p1.frame===1&&(!shikai||w.g.r.p1.phase==="idle")&&w.g.r.p2Mode==="idle"&&!w.g.r.freeze;
 const cdp=touchCombat?await c.newCDPSession(p):null;let before=[];
 async function keys(next){
  if(cdp){const boxes=await Promise.all(next.map(k=>p.locator('#local-duel-controls [data-key="Key'+k.toUpperCase()+'"]').boundingBox()));assert(boxes.every(Boolean));await cdp.send("Input.dispatchTouchEvent",{type:next.length?"touchStart":"touchEnd",touchPoints:boxes.map((b,i)=>({x:b.x+b.width/2,y:b.y+b.height/2,id:i+1}))});}
  else{for(const k of before.filter(k=>!next.includes(k)).reverse())await up(k);for(const k of next.filter(k=>!before.includes(k)))await down(k);}
  before=next;
 }
 await wait(idle,`original #${actorSymbol} host`);await keys(["k"]);await wait(w=>w.g.r.p1.y<500,"actual roof rise");await keys([]);await keys(["a"]);await wait(w=>w.g.r.p1.x<282,"actual west roof approach");await keys([]);
 const roof=(await wait(w=>idle(w)&&w.g.r.p1.y<570,"actual roof settled")).g.r;
 assert(Math.abs(roof.p1.y-493.2)<1e-9);assert.equal(roof.p2.y,570);
 await keys(["s"]);const guard=(await wait(w=>w.g.r.p1Mode===guardMode&&w.g.r.p1.frame===guardFrame&&w.g.r.p1.defenseActive,`original roof warm guard F${guardFrame}`)).g.r;
 const stamp=(await rows()).at(-1).world,mediaBefore=shikai?await p.evaluate(()=>__shikaiSuperBisha):await p.evaluate(()=>({sounds:__superVoices,draws:__superDraws}));assert(Number.isFinite(stamp));
 await keys(["s","i"]);await wait(w=>w.g.r.p1Mode===superMode,"original guard S+I on roof");await keys([]);
 await wait(w=>w.g.r.superScreen?.face?.frame===71,"roof original terminal black before F868");
 const rgb=await p.evaluate(()=>Array.from(document.querySelector("#duel").getContext("2d").getImageData(10,510,1,1).data));assert.deepEqual(rgb,[0,0,0,255]);
 const end=(await wait(idle,`same #${actorSymbol} idle still on west roof`,20)).g.r;
 if(!shikai){
  const rr=(await rows()).filter(r=>r.world>=stamp),events=rr.flatMap(r=>r.events),cut=rr.filter(r=>r.superScreen?.face),media=await p.evaluate(()=>({sounds:__superVoices,draws:__superDraws})),sounds=media.sounds.slice(mediaBefore.sounds.length);
  console.log(JSON.stringify({roofSuper:499,y:roof.p1.y,x:guard.p1.x,hp:end.p2.hp,draws:media.draws.length,sounds,touchCombat,request:events.find(e=>e.type==="super-bisha-request"),rows:rr.length}));
  assert(events.some(e=>e.type==="super-bisha-request"&&e.from==="guard"&&e.grantFrame===833&&e.qiBefore===300&&e.qiAfter===0));
  assert(rr.every(r=>r.p1.y===roof.p1.y&&r.p1.x===guard.p1.x&&r.p2.hp===1000&&!r.superContact));
  assert(cut[0].p1.frame===729&&cut.at(-1).p1.frame<767&&cut.some(r=>r.superScreen.face.frame===71));
  assert(rr.some(r=>r.p1.frame===767&&r.superSteel)&&rr.some(r=>r.p1.frame===777&&!r.superSteel));
  assert.deepEqual(sounds,[[107893,0,0,126253/44100],[29952,0,0,29952/22050],[107893,0,132289/44100,83497/44100]]);
  assert(media.draws.some(x=>x.startsWith("caster/source-over/"))&&media.draws.some(x=>x.startsWith("strip/source-over/"))&&media.draws.includes("yellow-glow"));
  assert.equal(end.p1.y,roof.p1.y);if(cdp)await cdp.detach();return;
 }
 const rr=(await rows()).filter(r=>r.world>=stamp),events=rr.flatMap(r=>r.events),cut=rr.filter(r=>r.superScreen?.face),media=await p.evaluate(()=>__shikaiSuperBisha),sounds=media.sounds.slice(mediaBefore.sounds.length),draws=Object.fromEntries(Object.keys(media.draws).map(k=>[k,media.draws[k]-mediaBefore.draws[k]]));
 console.log(JSON.stringify({roofSuper:952,y:roof.p1.y,x:guard.p1.x,groundTarget:roof.p2.y,hp:end.p2.hp,cut:[cut[0]?.p1.frame,cut.at(-1)?.p1.frame],draws,sounds,recovery:end.p1.frame,touchCombat,request:events.find(e=>e.type==="shikai-super-bisha-request"),rows:rr.length}));
 assert(events.some(e=>e.type==="shikai-super-bisha-request"&&e.from==="shikai-guard"&&e.grantFrame===929&&e.qiBefore===300&&e.qiAfter===0));
 assert(rr.every(r=>r.p1.actorSymbol===952&&r.p1.y===roof.p1.y&&r.p1.x===guard.p1.x&&r.p2.hp===1000&&!r.shikaiSuperBishaContact));
 assert(cut[0].p1.frame===801&&cut.at(-1).p1.frame<868&&cut.some(r=>r.superScreen.face.frame===71));
 assert(rr.some(r=>r.p1.frame===869&&r.p1.steel&&r.p1.bodyWarm)&&rr.some(r=>r.p1.frame===895&&!r.p1.steel));
 assert(rr.filter(r=>r.p1.frame>=802&&r.p1.frame<=867&&r.p1Mode==="shikai-super-bisha").every(r=>!r.restore.worldRan));
 assert(events.some(e=>e.type==="shikai-idle"&&e.callbackFrame===911));assert.equal(end.p1.y,roof.p1.y);
 const segments=sounds.filter(x=>x[0]===107893);assert.equal(segments.length,2);assert(sounds.some(x=>x[0]===29952)&&sounds.some(x=>x[0]===5954));
 assert(draws.actor>0&&draws.cutIn>0&&draws.face>0&&draws.glow>0);assert(!draws.ice&&!draws.magic&&!draws.attached);
 if(cdp)await cdp.detach();
}
