import assert from "node:assert/strict";
export function recordGigaiUpUGuard(){
 const counts={magicGuard:0,heavy:0},sounds=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...args){if(this.canvas.id==="duel"){const k={"220/1050":"magicGuard","756/756":"heavy"}[im.width+"/"+im.height];if(k)counts[k]++;}
  return Reflect.apply(draw,this,[im,...args]);};
 AudioBufferSourceNode.prototype.start=function(...args){if(!this.loop&&this.buffer)sounds.push(this.buffer.sampleRate+"/"+this.buffer.length);return Reflect.apply(start,this,args);};
 window.__gigaiUpUGuard={counts,sounds};
}
export async function verifyGigaiUpUGuard({p,c,until,down,up,approach,touchCombat}){
 const kind=process.env.BVN_GIGAI_UP_U_GUARD,last=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1)),after=w=>p.evaluate(w=>bvnStockTrainingFightEvidence.rows.filter(r=>r.world>w),w),
 media=()=>p.evaluate(()=>__gigaiUpUGuard),wait=(fn,label,step=6)=>until(fn,label,{step,n:1200}),idle=w=>w.g.r.p1.frame===1&&w.g.r.p2.frame===1&&!w.g.r.freeze;
 const cdp=touchCombat?await c.newCDPSession(p):null;
 async function chord(on){if(cdp){const bs=await Promise.all(["W","U"].map(k=>p.locator('#local-duel-controls [data-key="Key'+k+'"]').boundingBox()));assert(bs.every(Boolean));await cdp.send("Input.dispatchTouchEvent",{type:on?"touchStart":"touchEnd",touchPoints:on?bs.map((b,i)=>({id:i+1,x:b.x+b.width/2,y:b.y+b.height/2})):[]});}
  else if(on){await down("w");await down("u");}else{await up("u");await up("w");}}
 if(kind==="break")await approach();else{await down("d");await wait(w=>w.g.r.p2.x-w.g.r.p1.x<48,"actual range for upper skill");await up("d");await wait(idle,"settled true range");}
 if(kind==="rear")await p.keyboard.down("ArrowRight");
 await p.keyboard.down("ArrowDown");await wait(w=>w.g.r.p2.frame===1018&&w.g.r.p2.defenseActive&&w.g.r.p2.facing===(kind==="rear"?1:-1),"actual target warmed guard");
 if(kind==="break"){
  for(let j=1;j<=13;j++){
   await wait(w=>w.g.r.p1Mode==="walk","fresh real J",12);const stamp=(await last()).world;
   await down("j");await wait(w=>w.g.r.p1Mode==="j1","native single J",5);await up("j");await wait(w=>w.g.r.p1.frame>=152,"single source impact",5);
   const h=(await after(stamp)).find(w=>w.j1GuardContact)?.j1GuardContact;assert(h?.kind==="block"&&h.energyAfter===100-j*6);
  }
  await wait(w=>w.g.r.p1Mode==="walk","authentic low stamina upper U",12);
 }
 const before=await last(),m0=await media();console.log(JSON.stringify({kind,gap:before.p2.x-before.p1.x,energy:before.p2.energy}));
 await chord(true);await wait(w=>w.g.r.p1Mode==="up-u","original physical upper U");await chord(false);
 await wait(w=>w.g.r.p1Mode==="walk"&&!w.g.r.freeze,"original upper source return",15);
 await p.keyboard.up("ArrowDown");if(kind==="rear")await p.keyboard.up("ArrowRight");
 await wait(w=>idle(w)&&w.g.r.p2.hp===1000,"same original target fully recovered",15);
 const r=await after(before.world),hs=r.filter(w=>w.upUContact),m=await media(),sounds=m.sounds.slice(m0.sounds.length);
 assert.equal(hs.length,1);const h=hs[0],hit=h.upUContact;
 console.log(JSON.stringify({kind,touchCombat,frame:hit.sourceFrame,hp:[hit.hpBefore,hit.hpAfter],energy:[hit.energyBefore,hit.energyAfter],contact:hit.kind,reason:hit.reason,freeze:h.freeze,counts:m.counts,sounds,floor:[...new Set(r.flatMap(w=>w.upUFloorFx?.map(x=>x.source)??[]))]}));
 if(kind==="rear"){
  assert.deepEqual([hit.kind,hit.hpBefore,hit.hpAfter,hit.effect.symbolId,h.freeze],["hit",1000,870,679,24]);assert(m.counts.heavy>m0.counts.heavy);
  assert.deepEqual([...new Set(r.flatMap(w=>w.upUFloorFx?.map(x=>x.source)??[]))],[543,261]);assert(sounds.includes("22050/10944")&&sounds.includes("11025/9216"));
 }else{
  assert(m.counts.magicGuard>m0.counts.magicGuard&&sounds.includes("22050/14842")&&r.some(w=>w.directionGuardFx?.some(x=>x.source===663))&&!r.some(w=>w.upUFloorFx?.length));
  if(kind==="front")assert.deepEqual([hit.kind,hit.hpLost,hit.energyBefore,hit.energyAfter,hit.effect.symbolId,h.freeze],["block",6.5,100,74,663,24]);
  else{assert.deepEqual([hit.kind,hit.hpLost,hit.energyBefore,hit.energyAfter,hit.effect.symbolId,h.freeze],["break",19.5,22,0,663,30]);assert(m.counts.heavy>m0.counts.heavy&&sounds.includes("11025/9216"));}
 }
}
