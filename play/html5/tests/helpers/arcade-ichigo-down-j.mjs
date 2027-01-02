import assert from "node:assert/strict";
export async function verifyArcadeIchigoDownJ(page,owner){
 const read=()=>page.evaluate(id=>window[id].ground,owner),key=page.keyboard,start=await read(),rows=[];
 await page.evaluate(()=>{
   const draw=CanvasRenderingContext2D.prototype.drawImage,play=AudioBufferSourceNode.prototype.start;
   window.ichigoDownJMedia={actor:0,steel:0,impact:0,hurt:0,floor:0,lowFloor:0,pcm:[]};
   CanvasRenderingContext2D.prototype.drawImage=function(im,...r){if(this.canvas.id==="duel"){
     const m=window.ichigoDownJMedia;
     if(im.width===157&&im.height===2340){m.actor++;if(this.shadowBlur===10)m.steel++;}
     if(im.width===197&&im.height===1773&&this.globalCompositeOperation==="lighter")m.impact++;
     if(im.width===122&&im.height===3249)m.hurt++;
     if(im.width===930&&im.height===88)m.floor++;
     if(im.width===582&&im.height===300)m.lowFloor++;
   }return draw.call(this,im,...r);};
   AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(!this.loop&&[12750,9216,8064,26262,15296].includes(b?.length))window.ichigoDownJMedia.pcm.push([b.length,b.sampleRate,b.numberOfChannels]);return play.apply(this,args);};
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
 let boundary;for(let i=0;i<200;i++){boundary=await read();if(boundary.reason)break;await page.clock.runFor(10);}
 console.log(JSON.stringify({steelBoundary:{selected:selected.decisions.at(-1),born:steelBorn.p1.frame,boundary}}));
 assert.equal(boundary.reason,"ichigo-down-j-steel-contact");
 assert.equal(boundary.p1.hp,done.p1.hp);assert(boundary.p1.steel);assert(boundary.p1.frame>=190&&boundary.p1.frame<=198);
}
