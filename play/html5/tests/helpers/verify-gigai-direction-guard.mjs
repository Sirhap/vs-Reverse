import assert from "node:assert/strict";
export function recordGigaiDirectionGuard(){
 const counts={magicGuard:0,lightGuard:0,heavy:0,light:0},sounds=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 const lightCells=new Set(["803/686","868/686","1/883","76/883","166/883","253/883","333/883"]);
 CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
  if(this.canvas.id==="duel"){const size=im.width+"/"+im.height,k={"220/1050":"magicGuard","756/756":"heavy","59/185":"light"}[size];
   if(k)counts[k]++;if(size==="941/1166"&&lightCells.has(args[0]+"/"+args[1]))counts.lightGuard++;}
  return Reflect.apply(draw,this,[im,...args]);};
 AudioBufferSourceNode.prototype.start=function(...args){if(!this.loop&&this.buffer)sounds.push(this.buffer.sampleRate+"/"+this.buffer.length);return Reflect.apply(start,this,args);};
 window.__gigaiDirectionGuard={counts,sounds};
}
export async function verifyGigaiDirectionGuard({p,c,until,down,up,approach,touchCombat}){
 const [move,kind]=process.env.BVN_GIGAI_DIRECTION_GUARD.split("-"),upper=move==="up",last=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1)),
  after=w=>p.evaluate(w=>bvnStockTrainingFightEvidence.rows.filter(r=>r.world>w),w),media=()=>p.evaluate(()=>__gigaiDirectionGuard),wait=(fn,label,step=6)=>until(fn,label,{step,n:1200}),idle=w=>w.g.r.p1.frame===1&&w.g.r.p2.frame===1&&!w.g.r.freeze;
 const cdp=touchCombat?await c.newCDPSession(p):null;
 async function keys(ks,on){if(cdp){const boxes=await Promise.all(ks.map(k=>p.locator('#local-duel-controls [data-key="Key'+k.toUpperCase()+'"]').boundingBox()));assert(boxes.every(Boolean));
  await cdp.send("Input.dispatchTouchEvent",{type:on?"touchStart":"touchEnd",touchPoints:on?boxes.map((b,i)=>({id:i+1,x:b.x+b.width/2,y:b.y+b.height/2})):[]});}
  else for(const k of on?ks:ks.slice().reverse())await (on?down(k):up(k));}
 if(upper||kind==="break")await approach();
 const rearInitial=kind!=="break"&&(upper?kind==="rear":kind==="front");
 if(rearInitial)await p.keyboard.down("ArrowRight");
 await p.keyboard.down("ArrowDown");await wait(w=>w.g.r.p2.frame===1018&&w.g.r.p2.defenseActive&&w.g.r.p2.facing===(rearInitial?1:-1),"warm real target guard");
 if(kind==="break"){
  const drain=upper?15:16;
  for(let i=1;i<=drain;i++){
   await wait(w=>w.g.r.p1Mode==="walk","fresh real J",12);const stamp=(await last()).world;
   await down("j");await wait(w=>w.g.r.p1Mode==="j1","actual single J",5);await up("j");
   await wait(w=>w.g.r.p1.frame>=152,"actual J1 impact",5);
   const hit=(await after(stamp)).find(w=>w.j1GuardContact)?.j1GuardContact;
   assert(hit?.kind==="block"&&hit.energyBefore===100-(i-1)*6&&hit.energyAfter===100-i*6);
  }
  await wait(w=>w.g.r.p1Mode==="walk","actual low stamina directional strike",12);
  if(!upper)await p.keyboard.down("ArrowRight"); // S+J crosses, so aim the guard at its true arrival side.
 }
 const before=await last(),m0=await media();console.log(JSON.stringify({move,kind,gap:before.p2.x-before.p1.x,energy:before.p2.energy}));
 const ks=[upper?"w":"s","j"];await keys(ks,true);await wait(w=>w.g.r.p1Mode===(upper?"up-j":"down-j"),"actual original directional J applied");await keys(ks,false);
 await wait(w=>w.g.r.p1Mode==="walk"&&!w.g.r.freeze,"original directional recovery",15);
 await p.keyboard.up("ArrowDown");if(rearInitial||kind==="break"&&!upper)await p.keyboard.up("ArrowRight");
 await wait(w=>idle(w)&&w.g.r.p2.hp===1000,"real target guard/hurt recovery",15);
 const r=await after(before.world),hits=r.filter(q=>upper?q.upJContact:q.downJContact),m=await media(),sounds=m.sounds.slice(m0.sounds.length);
 console.log(JSON.stringify({move,kind,touchCombat,hits:hits.map(q=>[q.contact.sourceFrame,q.contact.kind,q.contact.reason,q.contact.hpBefore,q.contact.hpAfter,q.contact.energyBefore,q.contact.energyAfter,q.freeze,q.contact.effect.symbolId]),counts:m.counts,sounds}));
 const expectedKind=kind==="rear"?"hit":kind==="break"?"break":"block";
 assert(hits.length===(upper?2:1)&&hits[0].contact.kind===expectedKind);
 const first=hits[0].contact;
 assert.equal(first.effect.symbolId,kind==="rear"?(upper?690:679):upper?678:663);
 if(kind==="front"){
  assert.equal(first.hpLost,3);assert.equal(first.energyCost,12);assert.equal(first.energyAfter,88);
  if(upper)assert.equal(hits[1].contact.energyAfter,76);
 }else if(kind==="break"){
  assert.equal(first.hpLost,9);assert.equal(first.energyAfter,0);assert.equal(first.breakFx.symbolId,679);assert.equal(hits[0].freeze,30);
  if(upper)assert(hits[1].contact.kind==="hit"&&hits[1].contact.hpLost===60);
 }else{assert.equal(first.hpLost,60);if(upper)assert.equal(hits[1].contact.hpLost,60);}
 if(kind!=="rear"){
  assert(m.counts[upper?"lightGuard":"magicGuard"]>m0.counts[upper?"lightGuard":"magicGuard"]);assert(sounds.includes(upper?"22050/13824":"22050/14842"));
 }
 if(kind==="rear"||kind==="break")assert(m.counts[upper?"light":"heavy"]>m0.counts[upper?"light":"heavy"]);
 if(kind==="break")assert(m.counts.heavy>m0.counts.heavy&&sounds.includes("11025/9216"));
}
