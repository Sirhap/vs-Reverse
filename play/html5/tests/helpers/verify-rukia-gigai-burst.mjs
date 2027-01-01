import assert from "node:assert/strict";
export async function verifyGigaiBurst({p,until,approach,down,up,touchCombat=false,actorSymbol=499}){
 await until(w=>w.g.r.p1Qi===300&&!w.g.r.freeze,"full authentic training qi before O");
 await approach();
 await p.evaluate(()=>{window.burstProof={pcm:[],draw:0,halo:0};const snd=AudioBufferSourceNode.prototype.start,draw=CanvasRenderingContext2D.prototype.drawImage,seen=new WeakSet();
 AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop)burstProof.pcm.push(this.buffer.length);return snd.apply(this,a);};
 CanvasRenderingContext2D.prototype.drawImage=function(im,...a){if(this.canvas.id==="duel"){if(im.width===966&&im.height===2433)burstProof.draw++;if(im instanceof OffscreenCanvas&&a.length===2&&!seen.has(im)){seen.add(im);const bytes=im.getContext("2d").getImageData(0,0,im.width,im.height).data;for(let i=0;i<bytes.length;i+=4)if(bytes[i]>240&&bytes[i+1]>240&&bytes[i+2]<5&&bytes[i+3]>25)burstProof.halo++;}}return draw.call(this,im,...a);};});
 const before=(await until(w=>w.g.r.p1.frame===1&&w.g.r.p2.frame===1&&w.g.r.p1.hp===1000,"ready")).g.r;
 await p.keyboard.down("Numpad1");await until(w=>w.g.r.p1.hp===980&&(actorSymbol===499?w.g.r.p1Mode==="hurt":w.g.r.p1Mode==="shikai"&&w.g.r.p1.phase==="hurt"),"real Naruto F132 jab");await p.keyboard.up("Numpad1");
 await down("o");await until(w=>w.g.r.burst?.hold>30,"real Gigai O while hurting");await up("o");
 await until(w=>w.g.r.p2.hp===950,"source burst rectangle hit");
 await until(w=>!w.g.r.burst&&w.g.r.p1.hp===1000&&w.g.r.p2.hp===1000&&w.g.r.p1.frame===1&&w.g.r.p2.frame===1,"real Naruto fly and training recovery");
 const {rows,media}=await p.evaluate(world=>({rows:bvnStockTrainingFightEvidence.rows.filter(r=>r.world>=world),media:burstProof}),before.world);
 const hold=rows.filter(r=>r.burst?.hold>0),hits=rows.filter(r=>r.burstContact);
 const hurtStart=actorSymbol===952?950:854;assert.equal(hold.length,42);assert(hold[0].p1.frame>=hurtStart&&hold[0].p1.frame<=hurtStart+7);assert(rows.every(r=>r.p1.actorSymbol===actorSymbol));assert(hold.every(r=>!r.burstWorldRan&&r.p1.actorSymbol===actorSymbol));assert.equal(hold[0].p1Qi,200);assert.equal(hold[0].p1.energy,0);
 assert.equal(new Set(hold.map(r=>[r.p1.frame,r.p1.x,r.p2.frame,r.p2.x].join())).size,1);
 assert.equal(hits.length,1);assert.equal(hits[0].burstContact.sourceActor,actorSymbol);assert.deepEqual([hits[0].burstContact.hpBefore,hits[0].burstContact.hpAfter,hits[0].burstContact.hurtVelocity.x],[1000,950,15]);
 if(rows.some(r=>r.kon)){assert(hold.every(r=>r.p1.fzqi===100&&!r.kon?.visible));assert(!rows.some(r=>r.kon?.events?.some(e=>e.type==="kon-summon")),"hurt O is burst, not an active summon");}
 assert(rows.some(r=>r.p2.frame===1070)&&rows.some(r=>r.burst?.steelFrames===1));assert(media.draw>20&&media.halo>50);for(const n of [21572,31505])assert.equal(media.pcm.filter(x=>x===n).length,1);
 console.log("Rukia real O burst",JSON.stringify({actorSymbol,hurtFrame:hold[0].p1.frame,hold:hold.length,touchCombat,hp:hits[0].burstContact.hpAfter,draw:media.draw,halo:media.halo,pcm:[21572,31505]}));
}
