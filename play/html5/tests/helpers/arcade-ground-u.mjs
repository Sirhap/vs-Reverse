import assert from "node:assert/strict";
export async function verifyArcadeGroundU(page,owner){
 const get=()=>page.evaluate(id=>window[id].ground,owner),start=await get(),frames=new Set(),reactionFrames=new Set(),recovery=new Map(),effectFrames=new Set(),shots=[],freezes=[];
 await page.evaluate(()=>{
   window.arcadeUCues=[];window.arcadeNejiVoice=[];const start=AudioBufferSourceNode.prototype.start;
   AudioBufferSourceNode.prototype.start=function(...a){if(!this.loop&&[9408,10892].includes(this.buffer?.length))window.arcadeNejiVoice.push(this.buffer.length);if(!this.loop&&[15868,11291,9216,26262,15296].includes(this.buffer?.length))window.arcadeUCues.push(this.buffer.length);return start.apply(this,a);};
 });
 await page.keyboard.down("u");
 let g=start,captured=false;
 for(let i=0;i<500;i++){
   await page.clock.runFor(10);g=await get();frames.add(g.p1.frame);reactionFrames.add(g.p2.frame);if(!recovery.has(g.p2.frame))recovery.set(g.p2.frame,g.p2.x);for(const e of g.groundU?.effects.effects??[])effectFrames.add(e.source);if(g.freeze>0)freezes.push(g.freeze);
   if(g.groundU?.shots?.length)shots.push(g.groundU.shots[0]);
   if(g.p1.frame>=274)await page.keyboard.up("u");
   if(!captured&&g.p2.hp<start.p2.hp&&process.env.BVN_ARCADE_U_SHOT){captured=true;await page.screenshot({path:process.env.BVN_ARCADE_U_SHOT});}
   if(g.reason||g.p2.hp<start.p2.hp&&g.p2.pose==="idle"&&g.p1.pose==="idle")break;
 }
 assert.equal(g.reason,null,JSON.stringify(g));
 assert.equal(g.p2.hp,start.p2.hp-80);
 assert(frames.has(274)||frames.has(275));assert(frames.has(281));
 assert.deepEqual(await page.evaluate(()=>window.arcadeUCues),[15868,11291,9216,26262,15296]);
 const expected={gaara:[1005,1018,1025,1034,1041,1049,1054],temari:[978,991,996,1006,1015,1024,1028],killerbee:[1018,1031,1036,1046,1055,1064,1067],sasuke:[798,811,816,826,835,844,849],lee:[987,1000,1005,1015,1024,1033,1037],neji:[962,975,980,990,999,1008,1015],kakashi:[1164,1177,1184,1193,1200,1208,1214],sakura:[932,945,952,961,968,976,981]}[g.id];
 assert(expected.every(x=>reactionFrames.has(x)),JSON.stringify([...reactionFrames]));
 if(g.id==="neji"){const voice=await page.evaluate(()=>window.arcadeNejiVoice);assert.equal(voice.length,1);assert([9408,10892].includes(voice[0]));}
 if(g.id==="kakashi"){assert.equal(recovery.get(1214)-recovery.get(1210),-32);}
 assert.deepEqual([...effectFrames],[679,543,261]);assert(freezes.includes(24));
 assert(shots[0].velocity>=10&&shots.at(-1).velocity>shots[0].velocity);
 assert.equal(g.groundU.contacts.length,1);assert.equal(g.score-start.score,64);
 console.log(JSON.stringify({candidateGroundU:g.id,frames:[...frames],reactionFrames:[...reactionFrames],effectFrames:[...effectFrames],recovery:g.id==="kakashi"?[recovery.get(1210),recovery.get(1214)]:undefined,shots:shots.slice(0,3),contact:g.groundU.contacts[0],effects:g.groundU.effects}));
 const boundaryKey=owner==="bvnStockCandidateIntro"?"w":"k";await page.keyboard.down(boundaryKey);await page.clock.runFor(100);await page.keyboard.up(boundaryKey);
}
