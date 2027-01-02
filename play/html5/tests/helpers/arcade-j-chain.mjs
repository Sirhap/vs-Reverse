import assert from "node:assert/strict";

export async function verifyArcadeJChain(page,owner){
 const read=()=>page.evaluate(id=>window[id].ground,owner),key=page.keyboard,start=await read();
 // Observe real draws and audio starts, not merely the published root-frame counter.
 await page.evaluate(()=>{
   const draw=CanvasRenderingContext2D.prototype.drawImage,play=AudioBufferSourceNode.prototype.start,seen=new Set(),swings=[];
   window.arcadeChainMedia=()=>({cuts:[...seen],swings:swings.length,same:swings[0]===swings[1]});
   CanvasRenderingContext2D.prototype.drawImage=function(im,...r){
     if(im.width===132&&im.height===499&&r[0]===1&&r[2]===130&&r[3]===82)seen.add(r[1]);return draw.call(this,im,...r);
   };
   AudioBufferSourceNode.prototype.start=function(...args){
     if(!this.loop&&this.buffer?.length===8064&&this.buffer.sampleRate===44100)swings.push(this.buffer);return play.apply(this,args);
   };
 });
 const until=async (match,name)=>{let g;for(let i=0;i<400;i++){
   g=await read();if(match(g))return g;if(g.reason)break;await page.clock.runFor(10);
 }throw Error(name+" "+JSON.stringify({p1:g.p1,p2:g.p2,reason:g.reason,contacts:g.contacts}));};
 async function approach(){await key.down("d");await until(g=>g.p2.x-g.p1.x<39,"approach");await key.up("d");}
 await approach();await key.down("j");
 const first=await until(g=>g.contacts.length===1,"J1 contact");
 const start2=await until(g=>g.p1.frame===144||g.p1.frame===145,"J2 on the original J1 grant");await key.up("j");
 const second=await until(g=>g.contacts.length===2,"real J2 contact");
 if(process.env.BVN_ARCADE_CHAIN_SHOT)await page.screenshot({path:process.env.BVN_ARCADE_CHAIN_SHOT});
 const done=await until(g=>g.p1.pose==="idle"&&g.p2.pose!=="hurt","J2 recovery");
 assert.deepEqual(done.contacts.map(x=>[x.attacker,x.frame,x.hpAfter]),[["p1",131,start.p2.hp-40],["p1",148,start.p2.hp-90]]);
 assert.equal(done.p2.hp,start.p2.hp-90);assert.equal(second.contacts[1].hitType,1);assert.equal(done.score-start.score,72);
 const media=await page.evaluate(()=>window.arcadeChainMedia());
 assert(media.cuts.includes(1)&&media.cuts.includes(167),"signed chain atlas was not painted at entry and hit");
 assert.equal(media.swings,2);assert(media.same,"J1 and J2 must start the same original swing buffer");
 if(start.id==="sakura"){await key.down("w");await page.clock.runFor(100);await key.up("w");return;}
 await approach();await key.down("j");
 const stop=await until(g=>g.reason==="ichigo-j3","unimplemented granted J3 must not reroll");
 await key.up("j");
 console.log(JSON.stringify({candidateJChain:start.id,start:start2.p1.frame,first:first.contacts[0],second:second.contacts[1],idle:done.p1.frame,media,j3:stop.reason}));
}
