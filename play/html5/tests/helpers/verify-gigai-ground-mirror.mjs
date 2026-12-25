import assert from "node:assert/strict";
export function recordGigaiGroundMirror(){
 const starts=[],draws={heavy:0,magic:0,light:0},start=AudioBufferSourceNode.prototype.start,draw=CanvasRenderingContext2D.prototype.drawImage;
 AudioBufferSourceNode.prototype.start=function(...a){if(!this.loop&&this.buffer)starts.push(this.buffer.sampleRate+"/"+this.buffer.length);return Reflect.apply(start,this,a);};
 CanvasRenderingContext2D.prototype.drawImage=function(im,...a){if(this.canvas.id==="duel"){const k={"197/1773":"heavy","756/756":"magic","59/185":"light"}[im.width+"/"+im.height];if(k)draws[k]++;}return Reflect.apply(draw,this,[im,...a]);};
 window.__gigaiGroundMirror={starts,draws};
}
export async function verifyGigaiGroundMirror({p,c,until,down,up,approach,touchCombat}){
 const move=process.env.BVN_GIGAI_GROUND_MIRROR,last=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1)),after=w=>p.evaluate(w=>bvnStockTrainingFightEvidence.rows.filter(r=>r.world>w),w),
 media=()=>p.evaluate(()=>__gigaiGroundMirror),wait=(fn,label,step=6)=>until(fn,label,{step,n:1200}),idle=w=>w.g.r.p1Mode==="walk"&&w.g.r.p2Mode==="idle"&&w.g.r.p1.frame===1&&w.g.r.p2.frame===1&&!w.g.r.freeze;
 const cdp=touchCombat?await c.newCDPSession(p):null;
 async function keys(ks,on){if(cdp){const boxes=await Promise.all(ks.map(k=>p.locator('#local-duel-controls [data-key="Key'+k.toUpperCase()+'"]').boundingBox()));assert(boxes.every(Boolean));
  await cdp.send("Input.dispatchTouchEvent",{type:on?"touchStart":"touchEnd",touchPoints:on?boxes.map((b,i)=>({id:i+1,x:b.x+b.width/2,y:b.y+b.height/2})):[]});}
  else for(const k of on?ks:ks.slice().reverse())await (on?down(k):up(k));}
 await approach();await keys(["d","l"],true);await wait(w=>w.g.r.p1Mode==="dash"&&w.g.r.p1.facing===1,"original physical dash through opponent");await keys(["d","l"],false);
 await wait(w=>idle(w)&&w.g.r.p1.x>w.g.r.p2.x+80,"actual opposite side after dash");
 await down("a");await wait(w=>w.g.r.p1.x-w.g.r.p2.x<=36,"physical left-facing near range");await up("a");
 await wait(w=>idle(w)&&w.g.r.p1.facing===-1&&w.g.r.p1.x>w.g.r.p2.x,"actual settled mirrored actor");
 const before=await last(),m0=await media();
 const ks=move==="chain"?["j"]:move==="u"?["u"]:move==="upJ"?["w","j"]:["w","u"];
 await keys(ks,true);await wait(w=>w.g.r.p1Mode===(move==="chain"?"j3":move==="u"?"ground-u":move==="upJ"?"up-j":"up-u"),"original mirrored input");await keys(ks,false);
 await wait(w=>idle(w),"original source reaction and movement recovery",15);
 const r=await after(before.world),hits=r.filter(q=>q.contact),m=await media(),sounds=m.starts.slice(m0.starts.length);
 const expected=move==="chain"?[["k1",970,-3],["k2",940,-3],["k3",860,-8]]:move==="u"?[["zh1",900,-10]]:move==="upJ"?[["kj2",940,-9],["kj2",880,-9]]:[["zh3",870,-6]];
 console.log(JSON.stringify({move,touchCombat,gap:before.p1.x-before.p2.x,hits:hits.map(q=>[q.contact.hitVO.id,q.contact.sourceFrame,q.contact.hpAfter,q.contact.hurtVelocity.x,q.p1.facing]),media:m,sounds}));
 assert.deepEqual(hits.map(q=>[q.contact.hitVO.id,q.contact.hpAfter,q.contact.hurtVelocity.x]),expected);assert(hits.every(q=>q.p1.facing===-1&&q.contact.hitRect.width>0));
 if(move==="chain")assert(m.draws.heavy>m0.draws.heavy&&sounds.includes("11025/8064"));
 else if(move==="upJ")assert(m.draws.light>m0.draws.light&&sounds.filter(x=>x==="22050/16128").length===2);
 else assert(m.draws.magic>m0.draws.magic&&sounds.includes("11025/9216")&&sounds.includes("22050/26262")&&sounds.includes("22050/15296"));
 await wait(w=>idle(w)&&w.g.r.p2.hp===1000,"actual same target recovered to1000",15);
}
