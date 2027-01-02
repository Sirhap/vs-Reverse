import assert from "node:assert/strict";
export async function verifyArcadeJToU(page,owner){
 const state=()=>page.evaluate(id=>window[id].ground,owner),start=await state(),key=page.keyboard;
 await page.evaluate(()=>{window.juAudio=[];const start=AudioBufferSourceNode.prototype.start;
   AudioBufferSourceNode.prototype.start=function(...a){const b=this.buffer;if(!this.loop&&(b?.length===8064&&b.sampleRate===44100||[15868,11291,9216].includes(b?.length)))window.juAudio.push(b.length);return start.apply(this,a);};});
 async function until(test,label){let g;for(let i=0;i<500;i++){g=await state();if(test(g))return g;if(g.reason)break;await page.clock.runFor(10);}
   throw Error(label+" "+JSON.stringify(g));}
 await key.down("d");await until(g=>g.p2.x-g.p1.x<46,"approach for J1");await key.up("d");
 await key.down("j");const first=await until(g=>g.contacts.length===1,"real J1");await key.up("j");
 assert.equal(first.p1.frame,131);assert.equal(first.p2.hp,start.p2.hp-40);
 // Request U before F135; on the source frame it is not entitled to interrupt,
 // but holding through the grant invokes the true cancel before ordinary idle.
 const directional=process.env.BVN_ARCADE_JU_DIRECTION==="1";if(directional)await key.down("d");
 await key.down("u");const visible=await until(g=>g.p1.frame===135,"F135 must precede the U follow grant");
 const entered=await until(g=>g.p1.frame===274||g.p1.frame===275,"actual early-held U cancel");await key.up("u");if(directional)await key.up("d");
 const hit=await until(g=>g.contacts.length===2,"real detached U hit after slash");
 if(process.env.BVN_ARCADE_JU_SHOT)await page.screenshot({path:process.env.BVN_ARCADE_JU_SHOT});
 assert.equal(hit.contacts[1].hitType,5);assert.equal(hit.contacts[1].targetActionState,21);assert.equal(hit.p2.hp,start.p2.hp-120);
 const done=await until(g=>g.p1.pose==="idle"&&g.p2.pose==="idle","original living fly recovery");
 assert.equal(done.p2.hp,start.p2.hp-120);assert.equal(done.score-start.score,96);
 assert.deepEqual(await page.evaluate(()=>window.juAudio),[8064,15868,11291,9216]);
 // Both attack and skill held at the next F135: the original ground
 // poll tests J first. A simultaneous U must not swallow valid J2.
 await key.down("d");await until(g=>g.p2.x-g.p1.x<46,"approach second slash");await key.up("d");
 await key.down("j");await until(g=>g.contacts.length===3,"second J1 contact");await key.down("u");
 const priority=await until(g=>g.p1.frame===144||g.p1.frame===145,"J2 wins simultaneous J/U");await key.up("u");await key.up("j");
 console.log(JSON.stringify({priority:priority.p1.frame,directional,jToU:done.id,jFrame:first.p1.frame,grant:visible.p1.frame,entry:entered.p1.frame,contacts:done.contacts,hp:done.p2.hp,scoreDelta:done.score-start.score}));
 const boundaryKey=owner==="bvnStockCandidateIntro"?"w":"k";await key.down(boundaryKey);await page.clock.runFor(100);await key.up(boundaryKey);
}
