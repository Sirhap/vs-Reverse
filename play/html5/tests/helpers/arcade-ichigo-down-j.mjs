import assert from "node:assert/strict";
export async function verifyArcadeIchigoDownJ(page,owner){
 const read=()=>page.evaluate(id=>window[id].ground,owner),key=page.keyboard,start=await read(),rows=[];
 await page.evaluate(()=>{
   const draw=CanvasRenderingContext2D.prototype.drawImage,play=AudioBufferSourceNode.prototype.start;
   let baseAtlas=null,tintAtlas=null;
   window.ichigoDownJMedia={actor:0,steel:0,steelImpact:0,tintDraws:0,tintRestored:0,tintPixel:null,impact:0,hurt:0,floor:0,lowFloor:0,pcm:[]};
   CanvasRenderingContext2D.prototype.drawImage=function(im,...r){if(this.canvas.id==="duel"){
     const m=window.ichigoDownJMedia;
     if(im.width===157&&im.height===2340){
       m.actor++;if(this.shadowBlur===10)m.steel++;
       if(!baseAtlas)baseAtlas=im;
       if(im!==baseAtlas){
         m.tintDraws++;
         if(!tintAtlas){
           tintAtlas=im;const pixels=src=>{const c=new OffscreenCanvas(src.width,src.height),p=c.getContext("2d");p.drawImage(src,0,0);return p.getImageData(0,0,c.width,c.height).data;};
           const a=pixels(baseAtlas),b=pixels(im);
           for(let n=0;n<a.length;n+=4)if(a[n+3]===255&&Math.max(a[n],a[n+1],a[n+2])<104){m.tintPixel=[Array.from(a.slice(n,n+4)),Array.from(b.slice(n,n+4))];break;}
         }else if(tintAtlas!==im)throw Error("created a different tint atlas during the same steel hit");
       }else if(tintAtlas)m.tintRestored++;
     }
     if(im.width===59&&im.height===184&&this.globalCompositeOperation==="lighter")m.steelImpact++;
     if(im.width===197&&im.height===1773&&this.globalCompositeOperation==="lighter")m.impact++;
     if(im.width===122&&im.height===3249)m.hurt++;
     if(im.width===930&&im.height===88)m.floor++;
     if(im.width===582&&im.height===300)m.lowFloor++;
   }return draw.call(this,im,...r);};
   AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(!this.loop&&[16128,30848,12750,9216,8064,26262,15296].includes(b?.length))window.ichigoDownJMedia.pcm.push([b.length,b.sampleRate,b.numberOfChannels]);return play.apply(this,args);};
 });
 const until=async(test,label)=>{for(let i=0;i<700;i++){const g=await read();if(rows.at(-1)?.tick!==g.tick||rows.at(-1)?.freeze!==g.freeze)rows.push({tick:g.tick,freeze:g.freeze,p1:g.p1,p2:g.p2,score:g.score});if(g.reason)throw Error(label+JSON.stringify({reason:g.reason,p1:g.p1,p2:g.p2,contacts:g.contacts}));if(test(g))return g;await page.clock.runFor(10);}throw Error(label+JSON.stringify(await read()));};
 await until(g=>g.p2.x-g.p1.x<67,"CPU approach");await key.down("d");await until(g=>g.p2.x-g.p1.x<39,"S+J approach");await key.up("d");
 await key.down("s");await key.down("j");const born=await until(g=>g.p1.frame===186||g.p1.frame===187,"true S+J admission");await key.up("s");await key.up("j");
 const hit=await until(g=>g.contacts.length===1,"signed hit");const done=await until(g=>g.p1.pose==="idle"&&g.p2.pose==="idle"&&g.p2.hittable,"source recovery");
 const media=await page.evaluate(()=>window.ichigoDownJMedia);
 console.log(JSON.stringify({ichigoDownJ:{born:born.p1.frame,hit,done,rows,media}}));
 assert(media.actor>0&&media.steel>0&&media.impact>0&&media.hurt>0&&media.floor>0&&media.lowFloor>0,media);
 const expected=[[12750,22050,1],[9216,11025,2],[8064,11025,1],[26262,22050,1],[15296,22050,1]];
 assert.deepEqual(media.pcm.filter(p=>expected.some(e=>e.every((v,i)=>v===p[i]))),expected);
 assert.equal(hit.p2.flyLeft,15);assert.equal(hit.p2.hitGap,4);assert.equal(hit.p2.actionState,22);assert.deepEqual([hit.p2.vecX,hit.p2.vecY],[8,0]);
 assert([932,945,952,953,961,968,976,981,1].every(f=>rows.some(r=>r.p2.frame===f)));
 assert([22,24,23].every(f=>rows.some(r=>r.p2.actionState===f)));
 assert(rows.some(r=>r.p2.y<570));assert.equal(done.contacts.length,1);
 assert(rows.filter(r=>r.p1.steel).every(r=>r.p1.frame>=190&&r.p1.frame<=198));
 assert(Array.from({length:9},(_,i)=>190+i).every(f=>rows.some(r=>r.p1.frame===f&&r.p1.steel)));
 assert.equal(hit.freeze,24);assert.equal(hit.p2.hp,start.p2.hp-80);assert.equal(done.score-start.score,384);assert(Math.abs(done.p1.qi-23.6)<1e-8&&Math.abs(done.p2.qi-6.4)<1e-8);
 assert.equal(hit.contacts[0].hitType,3);assert.equal(hit.contacts[0].sourceAction,"ichigo-down-j");
 // Source AI never elects neutral J against actionState11, so select it
 // legally BEFORE entering S+J, not by forcing an otherwise forbidden roll.
 await key.down("d");await until(g=>g.p2.x-g.p1.x<28,"steel overlap approach");await key.up("d");
 await page.evaluate(()=>{window.__bvnDownJSteelReady=true;});
 const selected=await until(g=>g.decisions.at(-1)?.action==="attack","legal CPU neutral J selection");
 await key.down("s");await key.down("j");
 const steelBorn=await until(g=>g.p1.frame===186||g.p1.frame===187,"true S+J against selected CPU J");
 await key.up("s");await key.up("j");
 const contact=await until(g=>g.contacts.some(h=>h.sourceAction==="sakura-j1-on-ichigo-steel"),"true Sakura J1 steel contact");
 const h=contact.contacts.at(-1),v=contact.p1,o=contact.p2;
 assert.equal(contact.reason,null);assert.equal(h.frame,162);assert.equal(h.actionFrame,v.frame);assert(v.frame>=190&&v.frame<=198&&v.steel);
 assert.equal(v.active,"ichigo-down-j");assert.equal(h.kind,"steel");assert.equal(v.hp,done.p1.hp-19.5);assert.equal(v.energy,steelBorn.p1.energy-12);
 assert(Math.abs(v.qi-(done.p1.qi+10+2.4))<1e-8&&Math.abs(o.qi-(done.p2.qi+5.1))<1e-8);
 assert.deepEqual([contact.freeze,v.vec2X,v.energyCooldown,v.hitGap,v.hittable],[24,3*o.facing,24,4,false]);assert(Math.abs(v.damping2X-.9)<1e-8);
 const frozenPaint=await page.evaluate(()=>({...window.ichigoDownJMedia}));
 const restored=await until(g=>g.p1.hittable&&g.p1.frame>=h.actionFrame+4,"same action regains hittability");
 assert.equal(restored.p1.frame,h.actionFrame+4);assert.equal(restored.p1.active,"ichigo-down-j");assert.equal(restored.p1.hitGap,0);
 assert.equal(restored.p1.hp,v.hp);assert.equal(restored.score,contact.score);assert.equal(contact.score,done.score);
 assert.equal(restored.contacts.filter(x=>x.sourceAction===h.sourceAction).length,1);
 const sampled=rows.filter(r=>r.tick>=contact.tick&&r.tick<=restored.tick);
 assert(sampled.some(g=>g.freeze===0)&&sampled.some(g=>g.freeze>0&&g.freeze<24));
 const steelMedia=await page.evaluate(()=>window.ichigoDownJMedia);
 console.log(JSON.stringify({steelAcceptance:{selected:selected.decisions.at(-1),born:steelBorn.p1.frame,contact,restored,media:steelMedia}}));
 assert.equal(media.tintDraws,0);assert(frozenPaint.tintDraws>0);assert.equal(frozenPaint.tintRestored,0);assert(steelMedia.tintRestored>0);
 const [srcPx,tintPx]=steelMedia.tintPixel;assert.deepEqual(tintPx,[srcPx[0]+150,srcPx[1]+150,srcPx[2]+150,srcPx[3]]);
 assert(steelMedia.steelImpact>media.steelImpact);assert.equal(steelMedia.pcm.filter(p=>p.join()==="30848,22050,1").length,1);
 // The second J1 swing and an earlier heavy hit can both be 8064 samples:
 // the signed ordinary Type2 hit (#3) is 16128@22050, not either swing.
 for(const sig of ["8064,11025,1","16128,22050,1"])
  assert.equal(steelMedia.pcm.filter(p=>p.join()===sig).length,media.pcm.filter(p=>p.join()===sig).length,sig);
 // Continue the exact same real S+J after the thaw. Its first original
 // marker now interrupts the already-spent opposing J1 (not a trade).
 const interruption=await until(g=>g.contacts.some(c=>c.interruptedAction==="sakura-j1"),"true S+J interrupts old Sakura J1");
 const ih=interruption.contacts.at(-1),iv=interruption.p2,io=interruption.p1;
 assert.equal(ih.sourceAction,"ichigo-down-j");assert.equal(ih.frame,197);assert.equal(ih.interruptedFrame,169);assert.equal(ih.hitType,3);
 assert.deepEqual([iv.hp,iv.qi,io.hp,io.qi,iv.energy,interruption.score],[840,17.9,980.5,49.6,contact.p2.energy,768]);
 assert.equal(io.active,"ichigo-down-j");assert.equal(io.frame,197);assert(io.steel);
 assert.deepEqual([iv.frame,iv.active,iv.actionState,iv.flyLeft,iv.hitGap,iv.hittable,iv.vecX,iv.vecY,interruption.freeze],
   [932,"ground-u-fly",22,15,4,false,8,0,24]);
 const completed=await until(g=>g.p1.pose==="idle"&&g.p2.pose==="idle"&&g.p2.hittable,"S+J / interrupted J1 native recovery");
 const window=rows.filter(r=>r.tick>=interruption.tick&&r.tick<=completed.tick);
 assert([932,945,952,953,961,968,976,981,1].every(frame=>window.some(r=>r.p2.frame===frame)));
 assert([22,24,23].every(state=>window.some(r=>r.p2.actionState===state)));
 assert(![170,171,172,182,186].some(frame=>window.some(r=>r.p2.frame===frame)));
 assert(window.some(r=>r.p2.y<570));assert(window.some(r=>r.p2.hitGap===0&&r.p2.hittable));
 assert(window.some(r=>r.p1.frame===199&&r.p1.steel===false));
 assert.equal(completed.p2.hp,840);assert.equal(completed.p1.hp,980.5);assert.equal(completed.score,768);
 assert.equal(completed.contacts.length,interruption.contacts.length);assert.equal(completed.contacts.filter(c=>c.interruptedAction==="sakura-j1").length,1);
 const interruptionMedia=await page.evaluate(()=>window.ichigoDownJMedia);
 console.log(JSON.stringify({downJInterruption:{interruption,completed,rows:window,media:interruptionMedia}}));
 assert(interruptionMedia.impact>steelMedia.impact&&interruptionMedia.hurt>steelMedia.hurt&&interruptionMedia.floor>steelMedia.floor&&interruptionMedia.lowFloor>steelMedia.lowFloor);
 for(const sig of ["8064,11025,1","26262,22050,1","15296,22050,1"])
   assert.equal(interruptionMedia.pcm.filter(p=>p.join()===sig).length,steelMedia.pcm.filter(p=>p.join()===sig).length+1,sig);
 // No extra payment of previous steel or ordinary Sakura hit sound.
 for(const sig of ["30848,22050,1","16128,22050,1"])
   assert.equal(interruptionMedia.pcm.filter(p=>p.join()===sig).length,steelMedia.pcm.filter(p=>p.join()===sig).length,sig);
 // Observe the next normal source event; do not inject another RNG choice or
 // claim a full round just because both controllers recovered.
 let later=completed;
 for(let i=0;i<50&&!later.reason;i++){
   await page.clock.runFor(10);const next=await read();if(!next)break;later=next;
   if(later.p2.pose==="j1"&&later.p2.frame>=158&&later.p2.frame<=163)break;
 }
 console.log(JSON.stringify({afterDownJInterruption:{tick:later.tick,reason:later.reason,p1:later.p1,p2:later.p2,score:later.score,lastContact:later.contacts.at(-1)}}));
}
