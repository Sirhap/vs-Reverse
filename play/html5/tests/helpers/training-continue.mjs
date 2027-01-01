import assert from "node:assert/strict";

export async function verifyTrainingContinue({p,waitFight,tap,training}){
  await p.keyboard.down("Escape");
  const paused=await waitFight((r,e)=>e.pause?.open,"pause during outstanding damage");
  await p.keyboard.up("Escape");await p.keyboard.up("d");
  const first=paused.last;
  assert.equal(first.p2.hp,960);
  assert(await p.locator("#local-duel-controls").isHidden());
  await p.keyboard.down("ArrowLeft");await p.keyboard.down("d");
  await p.clock.runFor(2200);
  await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),first.tick);
  assert(rows.length>=120);
  assert(rows.every(r=>r.paused&&!r.worldRan&&r.world===first.world&&!r.restore.patches.length&&
    r.p1.x===first.p1.x&&r.p2.x===first.p2.x&&r.p1.frame===first.p1.frame&&r.p2.frame===first.p2.frame&&r.p2.hp===960));
  assert.deepEqual((await training()).hud,paused.hud);
  const go=paused.pause.paint.rows.find(r=>r.key==="continue");
  await tap(go.x+go.width/2,go.y+go.height/2,20);
  const next=(await waitFight((r,e)=>!e.pause?.open&&r.worldRan,"touch CONTINUE")).last;
  assert.equal(next.world,first.world+1);
  assert.equal(next.p2.hp,960);
  assert(!next.p1.right&&!next.p1.j&&!next.p2.left);
  assert(await p.locator("#local-duel-controls").isVisible());
  await p.evaluate(()=>{
    const start=AudioBufferSourceNode.prototype.start,draw=CanvasRenderingContext2D.prototype.drawImage;
    // The returning title shares this AudioContext. Only the old source must be gone.
    let frames=0,voices=0,ended=0;
    AudioBufferSourceNode.prototype.start=function(...args){
      if(!this.loop&&this.buffer?.sampleRate===22050&&this.buffer.length===17952){voices++;this.addEventListener("ended",()=>ended++,{once:true});}
      return start.apply(this,args);
    };
    CanvasRenderingContext2D.prototype.drawImage=function(img,...args){
      if(this.canvas.id==="duel"&&img.width===187&&img.height===1989)frames++;
      return draw.call(this,img,...args);
    };
    Object.defineProperty(window,"trainingKonMedia",{get:()=>({frames,voices,ended})});
  });
  await p.keyboard.down("o");
  const active=(await waitFight(r=>r.kon?.visible,"live Kon before exit")).last;
  await p.keyboard.up("o");
  assert(active.p1.fzqi<1&&active.p2.hp===960);
  console.log(JSON.stringify({pausedTicks:rows.length,world:first.world,resumed:next.world,kon:active.kon.frame}));
}
