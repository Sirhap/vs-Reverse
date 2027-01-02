import assert from "node:assert/strict";
export async function verifyArcadeEnemyGuard(page,channel="bvnStockForestIntro"){
 const state=()=>page.evaluate(channel=>window[channel].ground,channel),start=await state(),key=page.keyboard,frames=new Set(),decisions=new Set();
 const roots={sakura:[908,911,915],kakashi:[1140,1143,1147],lee:[969,972,975]}[start.id];assert(roots);
 await page.evaluate(()=>{window.cpuGuardAudio=[];window.sakuraGuardDraw=0;const paint=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(im,...a){if(this.canvas.id==="duel"&&im?.width===30&&im.height===99&&a.length===8)window.sakuraGuardDraw++;return Reflect.apply(paint,this,[im,...a]);};const old=AudioBufferSourceNode.prototype.start;
   AudioBufferSourceNode.prototype.start=function(...a){if(!this.loop&&this.buffer?.length===13824&&this.buffer.sampleRate===22050)window.cpuGuardAudio.push(this.buffer.length);
     return old.apply(this,a);};
 });
 async function until(test,label){let g;for(let i=0;i<500;i++){
   g=await state();frames.add(g.p2.frame);for(const d of g.decisions)decisions.add(d.action);
   if(test(g))return g;if(g.reason)break;await page.clock.runFor(10);
 }throw Error(label+" "+JSON.stringify(g));}
 // Let native AI approach on its real selected move. No actor positions are injected.
 const close=await until(g=>g.p2.pose==="idle"&&g.p2.x-g.p1.x<44,"candidate approaches original J range");
 await key.down("j");const guarded=await until(g=>g.contacts.length===1,"candidate selected guard and received native J");
 await key.up("j");
 const hit=guarded.contacts[0];assert.equal(hit.kind,"block");assert.equal(hit.attacker,"p1");assert.equal(hit.target,"p2");
 assert.equal(guarded.p2.hp,start.p2.hp-2);assert.equal(guarded.p2.energy,92);assert.equal(guarded.p2.hitGap,4);
 assert.equal(guarded.p2.guardHold,5);assert.equal(guarded.freeze,3);
 assert.equal(guarded.score,start.score);assert(guarded.enemyGuard.effects.some(e=>e.source===571));
 assert.deepEqual(await page.evaluate(()=>window.cpuGuardAudio),[13824]);
 assert(decisions.has("defense")&&decisions.has("guard"));assert(guarded.p2.frame>=roots[0]&&guarded.p2.frame<=roots[1]);
 if(process.env.BVN_ARCADE_GUARD_SHOT)await page.screenshot({path:process.env.BVN_ARCADE_GUARD_SHOT});
 const idle=await until(g=>g.p2.pose==="idle"&&g.p1.pose==="idle","candidate recovers native guard");
 assert(frames.has(roots[2]));if(start.id==="sakura")assert((await page.evaluate(()=>window.sakuraGuardDraw))>0);assert.equal(idle.p2.hp,guarded.p2.hp);
 const full=await until(g=>g.p2.energy>=100,"candidate guard stamina returns");assert.equal(full.contacts.length,1);
 console.log(JSON.stringify({enemyGuard:start.id,frames:[...frames],decisions:[...decisions],beforeDistance:close.p2.x-close.p1.x,hit,energy:full.p2.energy,originalSakuraGuardDraw:await page.evaluate(()=>window.sakuraGuardDraw)}));
 const boundaryKey=channel==="bvnStockCandidateIntro"?"w":"k";await key.down(boundaryKey);await page.clock.runFor(100);await key.up(boundaryKey);
}
