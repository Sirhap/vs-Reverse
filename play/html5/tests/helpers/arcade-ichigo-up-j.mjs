import assert from "node:assert/strict";
// No-query normal entry with legal, trusted W+J. Parent fixture bounds CPU RNG;
// the authored action/contact/ordinary reaction/audio/clock are the real host.
export async function verifyArcadeIchigoUpJ(page,owner){
 const read=()=>page.evaluate(id=>window[id].ground,owner),key=page.keyboard,start=await read(),rows=[];
 assert.equal(start.id,"sakura");
 await page.evaluate(()=>{const draw=CanvasRenderingContext2D.prototype.drawImage,fill=CanvasRenderingContext2D.prototype.fillRect,play=AudioBufferSourceNode.prototype.start;
   window.ichigoUpJMedia={actor:0,impact:0,hurt:0,shine:0,pcm:[]};
   CanvasRenderingContext2D.prototype.drawImage=function(im,...r){if(this.canvas.id==="duel"){
     if(im.width===146&&im.height===2892)window.ichigoUpJMedia.actor++;
     if(im.width===59&&im.height===185&&this.globalCompositeOperation==="lighter")window.ichigoUpJMedia.impact++;
     if(im.width===122&&im.height===3249)window.ichigoUpJMedia.hurt++;
   }return draw.call(this,im,...r);};
   CanvasRenderingContext2D.prototype.fillRect=function(...r){if(this.canvas.id==="duel"&&this.fillStyle.toLowerCase()==="#93f6f6"&&this.globalAlpha>0)window.ichigoUpJMedia.shine++;return fill.call(this,...r);};
   AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(!this.loop&&[31744,23040,7423,16128].includes(b?.length))window.ichigoUpJMedia.pcm.push([b.length,b.sampleRate,b.numberOfChannels]);return play.apply(this,args);};
 });
 const until=async(test,label)=>{let g;for(let i=0;i<600;i++){g=await read();if(rows.at(-1)?.tick!==g.tick||rows.at(-1)?.freeze!==g.freeze)rows.push({tick:g.tick,freeze:g.freeze,p1:g.p1,p2:g.p2,fx:g.ichigoUpJFx,score:g.score});if(g.reason)throw Error(label+JSON.stringify({reason:g.reason,p1:g.p1,p2:g.p2,decisions:g.decisions,contacts:g.contacts}));if(test(g))return g;await page.clock.runFor(10);}throw Error(label+JSON.stringify(g));};
 await until(g=>g.p2.x-g.p1.x<67,"CPU authored approach");await key.down("d");await until(g=>g.p2.x-g.p1.x<39,"player W+J approach");await key.up("d");
 await key.down("w");await key.down("j");const born=await until(g=>g.p1.frame===238||g.p1.frame===239,"true W+J admission");await key.up("w");await key.up("j");
 const third=await until(g=>g.contacts.length===3,"third authored W+J contact");const done=await until(g=>g.p1.pose==="idle"&&g.p2.pose==="idle"&&g.p2.hittable,"both original recover");
 const media=await page.evaluate(()=>window.ichigoUpJMedia);console.log(JSON.stringify({ichigoUpJ:{born:born.p1.frame,contacts:done.contacts,done:{p1:done.p1,p2:done.p2,score:done.score},third:third.p2,media,rows}}));
 assert.deepEqual(done.contacts.map(h=>[h.attacker,h.frame,h.hitType,h.hpAfter]),[["p1",243,1,start.p2.hp-20],["p1",247,1,start.p2.hp-40],["p1",251,4,start.p2.hp-100]]);
 assert.equal(third.p2.frame,932);assert.equal(third.p2.vecY,-16);assert.equal(third.p2.hurtHold,18);assert.equal(third.p2.hitGap,4);assert.equal(third.freeze,3);
 assert.equal(done.p2.hp,start.p2.hp-100);assert.equal(done.score-start.score,80);
 assert(Math.abs(done.p1.qi-27)<1e-8&&Math.abs(done.p2.qi-8)<1e-8);
 const frames=new Set(rows.map(r=>r.p2.frame));assert([932,939,63,68,73,1].every(f=>frames.has(f)),[...frames]);
 assert(media.actor>0&&media.impact>0&&media.hurt>0&&media.shine>0,media);
 assert.deepEqual(media.pcm.filter(r=>r[1]===22050&&r[2]===1),[[31744,22050,1],[7423,22050,1],[23040,22050,1],[7423,22050,1],[16128,22050,1]]);
 // A second normal combo proves the authored J2 F152 W+J priority over
 // normal J3, without putting coordinates/states into the game.
 await key.down("d");await until(g=>g.p2.x-g.p1.x<39,"J2 linked upper approach");await key.up("d");
 await key.down("j");await until(g=>g.contacts.length===4,"linked first J");
 await until(g=>g.p1.frame===144||g.p1.frame===145,"linked original J2");await key.up("j");
 await until(g=>g.contacts.length===5,"linked second J");
 await key.down("w");await key.down("j");const linked=await until(g=>g.p1.frame===238||g.p1.frame===239,"J2 F152 W+J wins over J3");await key.up("w");await key.up("j");
 await until(g=>g.contacts.length===8,"linked triple W+J hit");
 const again=await until(g=>g.p1.pose==="idle"&&g.p2.pose==="idle"&&g.p2.hittable,"linked W+J recovery");
 const finalMedia=await page.evaluate(()=>window.ichigoUpJMedia),chain=again.contacts.slice(3);
 console.log(JSON.stringify({ichigoUpJChain:{entry:linked.p1.frame,contacts:chain,done:{p1:again.p1,p2:again.p2,score:again.score},media:finalMedia}}));
 assert.deepEqual(chain.map(h=>[h.frame,h.hitType,h.hpAfter]),[[131,1,860],[148,1,810],[243,1,790],[247,1,770],[251,4,710]]);
 assert.equal(again.score-done.score,152);assert(Math.abs(again.p1.qi-done.p1.qi-42.3)<1e-8&&Math.abs(again.p2.qi-done.p2.qi-15.2)<1e-8);
 assert.deepEqual(finalMedia.pcm.filter(r=>r[1]===22050&&r[2]===1).slice(-5),[[31744,22050,1],[7423,22050,1],[23040,22050,1],[7423,22050,1],[16128,22050,1]]);

}
