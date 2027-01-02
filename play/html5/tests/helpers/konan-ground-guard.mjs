import assert from "node:assert/strict";
export async function verifyKonanGroundGuard({p,cdp,wait,read}){
 const S="ArrowDown",J="Numpad1",U="Numpad4",K="Numpad2",L="Numpad3";
 const point=async key=>{const b=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(b?.width);return {x:b.x+b.width/2,y:b.y+b.height/2};};
 const touch=async keys=>{const pts=await Promise.all(keys.map(async(key,i)=>({id:i+9,...await point(key)})));await cdp.send("Input.dispatchTouchEvent",{type:keys.length?"touchStart":"touchEnd",touchPoints:pts});};
 const rowsSince=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t),idle=()=>wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000,"both idle/HP recovery"),full=()=>wait(w=>w.f.p2.pose==="idle"&&w.f.p2.energy>=100&&w.f.p2.hp===1000&&w.f.p1.pose==="idle"&&w.f.p1.hp===1000,"both idle/full original energy");
 const walk=async(key,dist)=>{await p.keyboard.down(key);await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===(key==="ArrowRight"?1:-1),"real walking direction",4);await wait(w=>dist(w.f.p2.x-w.f.p1.x),"real distance",4);await p.keyboard.up(key);await wait(w=>w.f.p2.pose==="idle","walk release");};
 await p.evaluate(async()=>{
  const E=await import("./core/original-stock-konan.mjs"),R=await import("./core/original-naruto-guard-pack.mjs"),B=await import("./core/original-stock-guard-break-effects.mjs");
  const [g,b,m]=await Promise.all([R.loadOriginalNarutoGuardPack({expectedManifestSha256:"1339f2237180880c63c33eb9f08d9dcbfe22fbf65832be76a16745ce9727d43b"}),B.loadOriginalStockGuardBreakEffects(),E.loadOriginalKonanEncounter()]);
  if(!R.isVerifiedOriginalNarutoGuardPack(g)||!B.isOriginalStockGuardBreakEffects(b)||!E.isOriginalKonanEncounter(m))throw Error("missing original defense media");
  const named=[[14,g.audio.contact],[6,b.audio],[1,m.voice("hurt")]].map(([n,b])=>[n,b.sampleRate,b.getChannelData(0).slice()]);
  const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  window.konanGuardMedia={body:0,shield:0,break:0,pcm:[]};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
   if(this.canvas.id==="duel"){if(image.width===512&&image.height===513)konanGuardMedia.body++;
    if(image.width===52&&image.height===462&&this.globalCompositeOperation==="lighter")konanGuardMedia.shield++;
    if(image.width===756&&image.height===756&&this.globalCompositeOperation==="lighter")konanGuardMedia.break++;}
   return draw.call(this,image,...args);
  };
  AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(b&&!this.loop&&this.context.state==="running")for(const [n,hz,pcm] of named)if(b.sampleRate===hz&&b.length===pcm.length&&b.numberOfChannels===1&&b.getChannelData(0).every((x,i)=>x===pcm[i]))konanGuardMedia.pcm.push(n);return start.apply(this,args);};
  g.dispose();b.dispose();m.dispose();
 });
 const snap=()=>p.evaluate(()=>({...konanGuardMedia,pcm:konanGuardMedia.pcm.length})),delta=m=>p.evaluate(m=>{const {pcm,...r}=konanGuardMedia;return {...Object.fromEntries(Object.entries(r).map(([k,v])=>[k,v-m[k]])),pcm:pcm.slice(m.pcm)};},m);
 const floorP1=async()=>{const f=(await read()).f;if(f.p1.y<570){const dir=f.p1.x<500?"KeyD":"KeyA";await p.keyboard.down(dir);await wait(w=>w.f.p1.y===570,"real target walks off rooftop",4);await p.keyboard.up(dir);await idle();}};
 const enter=async(touchInput=false,turn)=>{if(touchInput)await touch([S,...(turn?[turn]:[])]);else{await p.keyboard.down(S);if(turn)await p.keyboard.down(turn);}
  await wait(w=>w.f.p2.konanDefense?.active&&w.f.p2.frame===931&&(!turn||w.f.p2.facing===(turn==="ArrowRight"?1:-1)),"actual source F931 guard",4);
  if(turn&&!touchInput)await p.keyboard.up(turn);
 };
 const release=async(touchInput=false)=>{if(touchInput)await touch([]);else await p.keyboard.up(S);};
 const punch=async old=>{await p.keyboard.down("KeyJ");await wait(w=>w.hitRows.some(r=>r.tick>old&&r.contacts.some(h=>h.attacker==="p1"&&h.target==="p2")),"real P1 J contact",4);await p.keyboard.up("KeyJ");return (await rowsSince(old)).flatMap(r=>r.contacts).find(h=>h.attacker==="p1"&&h.target==="p2");};
 const report=async(route,t,m,hit)=>{
  const rows=await rowsSince(t),draw=await delta(m),frames=[...new Set(rows.map(r=>r.p2.frame))];
  console.log(JSON.stringify({route,hit,frames,draw,hold:[...new Set(rows.filter(r=>r.p2.konanDefense?.hiting).map(r=>r.p2.konanDefense.hold))],end:[rows.at(-1)?.p2.hp,rows.at(-1)?.p2.energy]}));
  assert(draw.body>0);
  if(route==="back"){assert.equal(hit.kind,"hit");assert.equal(hit.hpBefore-hit.hpAfter,40);assert(!draw.shield&&!draw.break&&!draw.pcm.includes(14));assert(frames.includes(946));}
  else if(route==="break"){assert.equal(hit.kind,"break");assert.equal(hit.hpBefore-hit.hpAfter,6);assert(hit.energyBefore<8&&hit.energyAfter===0);assert.equal(hit.holdAnimation,42);assert.equal(hit.effectType,2);assert(draw.shield>0&&draw.break>0);assert.equal(draw.pcm.filter(n=>n===14).length,1);assert.equal(draw.pcm.filter(n=>n===6).length,1);assert(frames.includes(946)&&frames.includes(953));}
  else{assert.equal(hit.kind,"block");assert.equal(hit.hpBefore-hit.hpAfter,2);assert.equal(hit.energyBefore-hit.energyAfter,8);assert.equal(hit.effectType,2);assert.equal(hit.holdAnimation,5);assert(draw.shield>0&&!draw.break);assert.equal(draw.pcm.filter(n=>n===14).length,1);}
  return rows;
 };
 // Front block with physical S; the native defense hold rejects a real S+J.
 await full();let old=(await read()).f.tick,m=await snap();await enter();
 let h=await punch(old);assert.equal(h.kind,"block");
 await p.keyboard.down(J);await wait(w=>w.f.worldRan&&w.f.p2.j&&w.f.p2.konanDefense?.hiting,"actual J in defense hit hold",4);await p.keyboard.up(J);
 await wait(w=>w.f.p2.konanDefense&&!w.f.p2.konanDefense.hiting,"original hold clears",4);await release();
 await wait(w=>w.f.p2.frame===934,"original F934 recovery",4);let rows=await report("front",old,m,h);
 assert(rows.some(r=>r.worldRan&&r.p2.j&&r.p2.konanDefense?.hiting)&&!rows.some(r=>[269,270].includes(r.p2.frame)));
 // Native F934 recovery still owns S+U. Child #282 must enter and hit once.
 const t=(await read()).f.tick;await p.keyboard.down(S);await p.keyboard.down(U);
 await wait(w=>[442,443].includes(w.f.p2.frame),"F934 defense to true down U",4);await p.keyboard.up(U);await p.keyboard.up(S);
 await wait(w=>w.f.p2.pose==="idle"&&!w.f.p2.konanDownUChildren?.length,"original down U child retires",4);
 rows=await rowsSince(t);assert(rows.some(r=>r.p2.konanDownUChildren?.some(q=>q.frame===2)));assert(rows.flatMap(r=>r.contacts).some(x=>x.id==="zh2"&&x.hpBefore-x.hpAfter===70));console.log(JSON.stringify({route:"F934→downU",hits:rows.flatMap(r=>r.contacts),children:[...new Set(rows.flatMap(r=>(r.p2.konanDownUChildren??[]).map(q=>q.frame)))]}));
 await full();await floorP1();
 // True other direction via L crossing; approach on left, touch S, original block.
 await p.keyboard.down("ArrowLeft");await p.keyboard.down(L);await wait(w=>w.f.p2.konanDash?.frame===30,"source cross to other side",4);await p.keyboard.up(L);await p.keyboard.up("ArrowLeft");await full();
 await walk("ArrowRight",g=>g>-30);
 old=(await read()).f.tick;m=await snap();await enter(true);h=await punch(old);await release(true);await idle();rows=await report("reverse-touch",old,m,h);assert(rows.some(r=>r.p2.frame===934));await full();
 // Face AWAY with actual S+Left; original rear hit is full damage, not shield.
 old=(await read()).f.tick;m=await snap();await enter(false,"ArrowLeft");h=await punch(old);await release();await idle();await report("back",old,m,h);await full();
 // Walking S+J first guards; keeping physical S+J on the next eligible
 // wall must consume original defensive grant, not bypass it directly.
 await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.frame>=12,"actual walk before S+J",4);const w=(await read()).f.tick;
 await p.keyboard.down(S);await p.keyboard.down(J);await wait(w=>[269,270].includes(w.f.p2.frame),"walk first defense then lower J",4);await p.keyboard.up(J);await p.keyboard.up(S);await p.keyboard.up("ArrowRight");
 await idle();rows=await rowsSince(w);assert(rows.some(r=>r.p2.frame>=928&&r.p2.frame<=931)&&rows.some(r=>r.p2.frame===273));console.log(JSON.stringify({route:"walk→guard→downJ",frames:[...new Set(rows.map(r=>r.p2.frame))],hits:rows.flatMap(r=>r.contacts)}));
 // Restore left-seat approach (P2 is physically left of #642 after cross).
 await full();await floorP1();
 if((await read()).f.p2.x-(await read()).f.p1.x< -32)await walk("ArrowRight",g=>g>-32);
 // Spend ordinary 20-cost dash six times without recharge/reset; alternate
 // real direction to end on the same side. True 0 stamina breaks, no setter.
 const costs=[];
 for(let i=0;i<6;i++){
  const dir=i%2?"ArrowLeft":"ArrowRight",before=(await read()).f.p2.energy;
  await p.keyboard.down(dir);await p.keyboard.down(L);await wait(w=>w.f.p2.konanDash?.frame===30,"source spend dash "+i,4);await p.keyboard.up(dir);await p.keyboard.up(L);
  await wait(w=>w.f.p2.konanDash?.frame===40,"source dash recovery "+i,4);const r=(await read()).f.p2;costs.push([before,r.energy,r.energyOverLoad]);
 }
 assert(costs.at(-1)[1]<8);console.log(JSON.stringify({route:"real costs",costs}));
 old=(await read()).f.tick;m=await snap();await enter(false,"ArrowRight");h=await punch(old);await release();
 await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.konanDefense===null,"original break ends",4);await report("break",old,m,h);await idle();
 // Ordinary K/J and opposite side restore for outer default counter.
 await full();await p.keyboard.down("ArrowRight");await p.keyboard.down(K);await wait(w=>w.f.p2.x>w.f.p1.x+60,"actual K crossing right",4);await p.keyboard.up(K);await p.keyboard.up("ArrowRight");await idle();
 const f=(await read()).f;if(f.p2.y<570){await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.y===570,"walk off original roof",4);await p.keyboard.up("ArrowRight");await idle();}
 await walk("ArrowLeft",g=>g<32);
 const before=(await read()).f.tick;await p.keyboard.down(J);await wait(w=>[161,162].includes(w.f.p2.frame),"old J1 start",4);await p.keyboard.up(J);await wait(w=>w.hitRows.some(r=>r.tick>before&&r.contacts.some(h=>h.attacker==="p2"&&h.id==="k1")),"ordinary J1 contacts");await idle();
}
