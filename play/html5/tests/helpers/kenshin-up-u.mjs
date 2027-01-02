import assert from "node:assert/strict";
export async function verifyKenshinUpU({p,cdp,read,wait}){
 const U="Numpad4",W="ArrowUp";
 const seen=()=>p.evaluate(()=>({sounds:rooftopObserved.formats.length,paint:rooftopObserved.kenshinUpperUPaint??0,shine:rooftopObserved.kenshinUpperUShine?.length??0,glow:rooftopObserved.kenshinOffscreenDraw??0}));
 const count=(m,hz,ch,n)=>m.formats.filter(q=>q[0]===hz&&q[1]===ch&&q[2]===n).length;
 const neutral=async()=> (await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","both ready",5)).f;
 async function position(gap,face=-1){
  let q=await neutral();const away=face===-1?"ArrowRight":"ArrowLeft",toward=face===-1?"ArrowLeft":"ArrowRight";
  if((q.p1.x-q.p2.x)*face<0){await p.keyboard.down(away);await p.keyboard.down("Numpad2");await wait(w=>(w.f.p1.x-w.f.p2.x)*face>70,"physical cross behind target",5);await p.keyboard.up(away);await p.keyboard.up("Numpad2");q=await neutral();}
  await p.keyboard.down(away);await wait(w=>(w.f.p1.x-w.f.p2.x)*face>=gap+48,"make distance",5);await p.keyboard.up(away);await neutral();
  await p.keyboard.down(toward);await wait(w=>w.f.p2.facing===face&&(w.f.p1.x-w.f.p2.x)*face<=gap+9,"approach true gap",5);await p.keyboard.up(toward);q=await neutral();assert.equal(q.p2.facing,face);return q;
 }
 async function cast({mode,touch=false,p1attack=false,guard=false}){
  let start=await neutral();if(guard){await p.keyboard.down("KeyS");start=(await wait(w=>w.f.p1.guarding&&w.f.p1.frame===756,"true opposing guard",5)).f;}
  const mark=await seen();
  if(touch){const pts=await Promise.all([W,U].map(async(key,id)=>{const box=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(box?.width);return {id:id+90,x:box.x+box.width/2,y:box.y+box.height/2};}));await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:pts});}
  else{await p.keyboard.down(W);await p.keyboard.down(U);}
  if(p1attack)await p.keyboard.down("KeyJ");
  const first=(await wait(w=>[444,445].includes(w.f.p2.frame),"original upper U admission",5)).f;assert(first.p2.skillHeld&&first.p2.upHeld);assert.equal(first.tick,start.tick+1);
  if(touch){await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});for(const key of [W,U])assert.equal(await p.locator('#local-duel-controls [data-key="'+key+'"]').getAttribute("aria-pressed"),"false");}
  else{await p.keyboard.up(W);await p.keyboard.up(U);}
  if(p1attack)await p.keyboard.up("KeyJ");
  const end=(await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.frame===1,"upper U fall and landing",5)).f;if(guard)await p.keyboard.up("KeyS");
  const rows=await p.evaluate(([a,b])=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=a&&r.tick<=b),[first.tick,end.tick]);
  const hits=rows.flatMap(r=>r.contacts).filter(h=>h.id==="zh3"||p1attack&&h.attacker==="p1"),m=await p.evaluate(q=>({formats:rooftopObserved.formats.slice(q.sounds),paint:(rooftopObserved.kenshinUpperUPaint??0)-q.paint,shine:rooftopObserved.kenshinUpperUShine?.slice(q.shine)??[],glow:(rooftopObserved.kenshinOffscreenDraw??0)-q.glow}),mark);
  const timeline=rows.filter((r,i)=>i===0||rows[i-1].p2.frame!==r.p2.frame).map(r=>[r.tick,r.p2.frame,r.p2.kenshinUpU?.raw,r.p2.kenshinUpU?.steelBody,r.p2.kenshinUpU?.shadow,r.p2.y,r.p2.energy]);
  console.log("actual upper U",JSON.stringify({mode,touch,first:[start.p1.x,start.p2.x,start.p2.facing,start.p1.frame],input:[first.tick,first.p2.skillHeld,first.p2.upHeld],hits,m,timeline,shadow:Math.max(...rows.map(r=>r.kenshinMedia?.upperShadow?.captures??0))}));
  assert(m.paint>0&&m.glow>0&&m.shine.includes(.16));assert.equal(count(m,11025,1,5260),1);assert.equal(count(m,11025,1,5645),1);assert.equal(m.formats.filter(f=>f[2]===17952).length,1);
  assert(rows.some(r=>r.p2.frame===446&&r.p2.kenshinUpU.steelBody)&&rows.some(r=>r.p2.frame===452&&!r.p2.kenshinUpU.steelBody&&r.p2.kenshinUpU.raw[1]===-30));assert(rows.some(r=>r.p2.frame===58&&r.p2.y<570)&&rows.some(r=>[63,64].includes(r.p2.frame)&&r.p2.y===570));
  if(mode==="hit")assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame,h.kind,h.hpBefore-h.hpAfter]),[["zh3",452,"hit",110]]);
  else if(mode==="guard")assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame,h.kind,h.hpBefore-h.hpAfter,h.energyBefore-h.energyAfter]),[["zh3",452,"block",5.5,22]]);
  else if(mode==="steel")assert(hits.some(h=>h.attacker==="p1"&&h.kind==="steel"&&h.hpBefore-h.hpAfter===26)&&rows.some(r=>r.p2.energy===84&&r.p2.kenshinUpU?.steelBody));
  else assert.deepEqual(hits,[]);
 }
 if(process.env.BVN_KENSHIN_UP_U_CHAIN){
  await neutral();await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.x>w.f.p1.x+200,"true away before J chain",5);await p.keyboard.up("ArrowRight");await neutral();
  const j="Numpad1";for(const [f,gate] of [[156,164],[174,180],[194,203]]){
   await p.keyboard.down(j);await wait(w=>[f,f+1].includes(w.f.p2.frame),"actual original chain "+f,5);await p.keyboard.up(j);await wait(w=>w.f.p2.frame===gate,"native original chain grant "+gate,5);
  }
  const prior=(await read()).f;await p.keyboard.down(W);await p.keyboard.down(U);const first=(await wait(w=>[444,445].includes(w.f.p2.frame),"actual J3 to upper U",5)).f;await p.keyboard.up(W);await p.keyboard.up(U);assert.equal(first.p2.kenshinUpU.source,203);assert.equal(first.tick,prior.tick+1);assert(first.p2.skillHeld&&first.p2.upHeld);
  const fall=(await wait(w=>w.f.p2.frame===58&&w.f.p2.y<570,"source post-U air fall",5)).f;await p.keyboard.down("Numpad2");const jump=(await wait(w=>w.f.p2.frame===48&&w.f.p2.vecY<0,"real retained air jump",5)).f;await p.keyboard.up("Numpad2");await neutral();
  console.log("actual upper U chain",JSON.stringify({prior:[prior.tick,prior.p2.frame],first:[first.tick,first.p2.frame,first.p2.kenshinUpU.source],fall:[fall.tick,fall.p2.y],jump:[jump.tick,jump.p2.frame,jump.p2.y,jump.p2.vecY]}));
  await p.keyboard.down("ArrowLeft");const walk=(await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===-1,"actual walk prior grant",5)).f;await p.keyboard.down(W);await p.keyboard.down(U);const second=(await wait(w=>[444,445].includes(w.f.p2.frame),"actual walk direct upper U",5)).f;await p.keyboard.up(W);await p.keyboard.up(U);await p.keyboard.up("ArrowLeft");assert(second.p2.kenshinUpU.source>=10&&second.p2.kenshinUpU.source<=20);assert.equal(second.tick,walk.tick+1);await neutral();console.log("actual upper U walk",JSON.stringify({walk:[walk.tick,walk.p2.frame],first:[second.tick,second.p2.frame,second.p2.kenshinUpU.source]}));return;
 }
 await position(102,-1);await cast({mode:"hit"});await neutral();
 // True reverse direction, disjoint long gap; trusted multitouch.
 await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.x>w.f.p1.x+180,"true facing away",5);await p.keyboard.up("ArrowRight");await neutral();await cast({mode:"miss",touch:true});
 await position(102,-1);await cast({mode:"guard",touch:true,guard:true});await neutral();
 await position(29,-1);await cast({mode:"steel",p1attack:true});await neutral();
}
