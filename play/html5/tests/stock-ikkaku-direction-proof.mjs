import assert from "node:assert/strict";
export async function proveIkkakuDirection(p,c,read,wait,proof){
 const expected={
  WJ:[[250,6,920],[273,6,840]],SJ:[305,309,313,317,321,325,329,333,338].map((f,i)=>[f,1,985-i*15]),
  U:[[372,5,880]],SU:[[420,3,860]],WU:[[482,6,900],[486,6,800]]
 };
 const sounds={WJ:[4428,3990,8261,8261,9024,9024],SJ:[4428,...Array(12).fill(2778)],U:[16717],SU:[18673,22932],WU:[16717,16238,9024,9024,3990]};
 const cdp=await c.newCDPSession(p),ready=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000&&!w.f.freeze,rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 const touch=async(k,d)=>{if(!d)return cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});const q=await p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox();assert(q);return cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:q.x+q.width/2,y:q.y+q.height/2}]});};
 const ground=async()=>{await wait(ready,"rest");for(const seat of ["p1","p2"]){const w=await read();if(w.f[seat].y===570)continue;const k=seat==="p1"?(w.f.p1.x<500?"KeyD":"KeyA"):(w.f.p2.x<500?"ArrowRight":"ArrowLeft");await p.keyboard.down(k);await wait(z=>z.f[seat].y===570,"real descent");await p.keyboard.up(k);await wait(ready,"rest on ground");}};
 const near=async(gap)=>{await ground();let w=await read();if((w.f.p2.x<110||w.f.p2.x>890)&&Math.abs(w.f.p2.x-w.f.p1.x)<90){const k=w.f.p2.x<110?"KeyD":"KeyA";await p.keyboard.down(k);await wait(z=>z.f.p1.x>270&&z.f.p1.x<730,"return opponent to central ground");await p.keyboard.up(k);await wait(ready,"central rest");w=await read();}let delta=w.f.p2.x-w.f.p1.x,toward=delta>0?"ArrowLeft":"ArrowRight",outward=delta>0?"ArrowRight":"ArrowLeft";if(Math.abs(delta)<gap-6){await p.keyboard.down(outward);await wait(z=>Math.abs(z.f.p2.x-z.f.p1.x)>gap+15,"outward step");await p.keyboard.up(outward);await wait(ready,"outward rest");}w=await read();if(Math.abs(w.f.p2.x-w.f.p1.x)>gap||w.f.p2.facing!==(w.f.p2.x>w.f.p1.x?-1:1)){await p.keyboard.down(toward);await wait(z=>Math.abs(z.f.p2.x-z.f.p1.x)<=gap,"true approach");await p.keyboard.up(toward);}await wait(ready,"near actual");};
 if(proof==="steel"){
  await near(34);const t=(await read()).f.tick;
  await p.keyboard.down("KeyJ");await p.keyboard.down("Numpad4");
  await wait(w=>w.f.p2.frame===366,"start steel");
  await p.keyboard.up("KeyJ");await p.keyboard.up("Numpad4");
  await wait(ready,"both recover from steel");
  const history=await rows(t),contacts=history.flatMap(r=>r.contacts.map(h=>[h.sourceFrame,h.kind,h.hpAfter,r.p2.frame,r.p2.energy]));
  console.log(JSON.stringify({contacts}));
  assert.deepEqual(contacts.map(a=>a.slice(0,3)),[[131,"steel",974],[372,"hit",880]]);
  assert(contacts[0][3]>=366&&contacts[0][3]<372);assert.equal(contacts[0][4],84);
  return;
 }
 await p.evaluate(()=>{window.directionInk={j:0,u:0};const draw=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(a,...b){if(this.canvas.id==="duel"){if(a.width===window.ikkakuDimensions?.j[0]&&a.height===window.ikkakuDimensions.j[1])directionInk.j++;if(a.width===window.ikkakuDimensions?.u[0]&&a.height===window.ikkakuDimensions.u[1])directionInk.u++;}return draw.call(this,a,...b);}});
 const dims=await p.evaluate(async()=>{const x=await (await fetch("./assets/stock-ikkaku-direction-j/manifest.json")).json(),y=await (await fetch("./assets/stock-ikkaku-direction-u/manifest.json")).json();return {j:[x.atlas.width,x.atlas.height],u:[y.atlas.width,y.atlas.height]};});await p.evaluate(x=>window.ikkakuDimensions=x,dims);
 for(const [kind,d,k,gap,start,end] of [["WJ","ArrowUp","Numpad1",60,235,250],["SJ","ArrowDown","Numpad1",34,302,305],["U",null,"Numpad4",34,366,372],["SU","ArrowDown","Numpad4",34,408,420],["WU","ArrowUp","Numpad4",34,478,482]].filter(x=>!process.env.BVN_IKKAKU_DIRECTION_LAST||x[0]==="WU")){
  await near(gap);const t=(await read()).f.tick,mark=await p.evaluate(()=>[chadObserved.formats.length,directionInk.j,directionInk.u]);
  if(d)await p.keyboard.down(d);if(kind==="WJ"||kind==="SU"){await touch(k,true);await wait(w=>w.f.p2.active==="ikkaku-direction"&&w.f.p2.frame>=start,"native direction input");await touch(k,false);}else{await p.keyboard.down(k);await wait(w=>w.f.p2.active==="ikkaku-direction"&&w.f.p2.frame>=start,"native direction key");await p.keyboard.up(k);}if(d)await p.keyboard.up(d);
  if(kind==="WJ"){await wait(w=>w.f.p2.frame===257,"native direction followup");await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame>=272&&w.f.p2.frame<=274,"native second WJ");await p.keyboard.up("Numpad1");}
  await wait(ready,"recovery "+kind);
  const hist=await rows(t),hits=hist.flatMap(x=>x.contacts??[]).map(h=>[h.sourceFrame,h.hitType,h.hpAfter]);
  const fx=[...new Set(hist.flatMap(r=>r.ikkakuGround.effects.map(e=>e.source)))];
  const media=await p.evaluate(([start,j,u])=>({pcm:chadObserved.formats.slice(start),j:directionInk.j-j,u:directionInk.u-u}),mark);
  const captures=hist.at(-1).ikkakuGround.captures-hist[0].ikkakuGround.captures;
  console.log(JSON.stringify({kind,hits,fx,captures,...media}));
  assert.deepEqual(hits,expected[kind]);
  assert((kind.endsWith("J")?media.j:media.u)>30);
  const pcm=media.pcm.map(x=>x[0]);
  for(const count of sounds[kind]){const i=pcm.indexOf(count);assert(i>=0,kind+" missing PCM "+count);pcm.splice(i,1);}
  if(kind==="WJ")assert.equal(media.pcm.filter(([n,h,c])=>n===8261&&h===22050&&c===2).length,2);
  if(kind==="U")assert(!pcm.includes(16232));
  if(kind==="U"||kind==="SU")for(const id of [kind==="U"?679:651,543,261])assert(fx.includes(id));
  if(kind==="WU")for(const id of [543,261])assert(fx.includes(id));
  if(["WJ","SU","WU"].includes(kind))assert(captures>0);
  if(kind==="U"||kind==="WU")assert(hist.some(r=>r.ikkakuGround.flash>0&&r.ikkakuGround.tint===(kind==="U"?"#ffff00":"#ffffff")));
 }
}
