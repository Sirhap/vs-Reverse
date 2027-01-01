import assert from "node:assert/strict";

export function observeIchigoJumpGrants(){
  const trace={voices:[],jumpBody:0,jumpFx:0,landFx:0};
  const start=AudioBufferSourceNode.prototype.start,draw=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...args){
    const result=Reflect.apply(start,this,args);
    if(this.buffer&&!this.loop)trace.voices.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);
    return result;
  };
  CanvasRenderingContext2D.prototype.drawImage=function(img,...args){
    const result=Reflect.apply(draw,this,[img,...args]);
    if(this.canvas.id==="duel"&&args.length===8&&this.globalAlpha===1){
      const [sx,sy,sw,sh]=args;
      if(img.width===72&&img.height===881&&sx===1&&[111,221].includes(sy)&&sw===70&&sh===109)trace.jumpBody++;
      if(img.width===342&&img.height===22&&sw===38&&sh===22)trace.jumpFx++;
      if(img.width===333&&img.height===17&&sw===37&&sh===17)trace.landFx++;
    }
    return result;
  };
  Object.defineProperty(window,"__ichigoJumpGrantsObserved",{get:()=>JSON.parse(JSON.stringify(trace))});
}

export async function verifyIchigoJumpGrants({p,cdp,waitFight}){
  const wait=(fn,label)=>waitFight(fn,label).then(w=>w.last);
  const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
  const observed=()=>p.evaluate(()=>__ichigoJumpGrantsObserved);
  const idle=()=>wait(r=>r.p1.frame===1&&r.p1.y===570&&r.p2.frame===1,"original idle");
  async function start(key,frame){
    await p.keyboard.down("KeyW");await p.keyboard.down(key);
    await wait(r=>r.p1.admitted===frame,"source directional action "+frame);
    await p.keyboard.up(key);await p.keyboard.up("KeyW");
  }
  async function pressK(touch){
    if(touch){const b=await p.locator('#local-duel-controls [data-key="KeyK"]').boundingBox();assert(b?.width&&b.height);
      await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:41,x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)}]});
    }else await p.keyboard.down("KeyK");
  }
  const releaseK=touch=>touch?cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]}):p.keyboard.up("KeyK");
  for(const [key,action,grant] of [["KeyJ",238,259],["KeyU",368,383]]){
    await start(key,action);const early=await wait(r=>r.p1.frame===grant-4,"four frames before grant");
    await pressK(false);await wait(r=>r.p1.frame===grant-2,"early K must remain in original action");await releaseK(false);
    await idle();let trace=(await rows()).filter(r=>r.tick>=early.tick);
    assert(!trace.some(r=>r.p1.actionState===14||r.ichigoJump?.event==="launch"),"released early K cannot queue a jump");
    // The original classic key controller excludes J+K even though K
    // alone is valid; release the chord before ordinary idle can regrant.
    await start(key,action);
    const blocked=await wait(r=>r.p1.frame===grant,"authored jump grant before competing J");
    await p.keyboard.down("KeyJ");await pressK(false);
    await wait(r=>r.p1.frame===grant+2,"held J+K must not consume the source jump");
    await releaseK(false);await p.keyboard.up("KeyJ");await idle();
    assert(!(await rows()).some(r=>r.tick>=blocked.tick&&r.p1.actionState===14),"J+K must not jump");
    await start(key,action);
    const granted=await wait(r=>r.p1.frame===grant,"exact authored setJump frame");
    const before=await observed(),touch=key==="KeyU";
    await pressK(touch);
    const windup=await wait(r=>r.p1.actionState===14&&r.p1.frame===54,"F"+grant+" must immediately consume K into source windup before idle");
    assert(windup.tick-granted.tick<=2,"grant consumed on next eligible wall, not ordinary idle");
    await releaseK(touch);
    const launch=await wait(r=>r.ichigoJump?.event==="launch","authentic F59 launch");
    assert.deepEqual([launch.p1.frame,launch.ichigoJump.jumpTimes,launch.p1.qi],[59,1,granted.p1.qi]);
    const apex=await wait(r=>r.p1.y<465,"ordinary jump reaches actual source height");
    assert.equal(apex.p1.qi,granted.p1.qi);
    assert(Number.isFinite(granted.p1.energy));assert.equal(launch.p1.energy,granted.p1.energy);
    await idle();
    const after=await observed(),played=after.voices.slice(before.voices.length).map(v=>v.join());
    assert(after.jumpBody>before.jumpBody&&after.jumpFx>before.jumpFx&&after.landFx>before.landFx,"original actor/Fx must actually draw");
    assert.equal(played.filter(v=>v==="8064,11025,1").length,1);
    assert.equal(played.filter(v=>v==="3990,22050,1").length,1);
    trace=(await rows()).filter(r=>r.tick>=granted.tick);
    assert.equal(trace.filter(r=>r.ichigoJump?.event==="launch").length,1);
    assert(!trace.some(r=>r.ichigoJump?.event==="air-launch"));
    console.log(JSON.stringify({action,grant,sourceJump:[windup.p1.frame,launch.p1.frame,launch.ichigoJump.jumpTimes],ticks:[granted.tick,windup.tick,launch.tick],qi:launch.p1.qi,energy:launch.p1.energy,apex:apex.p1.y,draws:[after.jumpBody-before.jumpBody,after.jumpFx-before.jumpFx,after.landFx-before.landFx],played,earlyRejected:true,jPlusKRejected:true,touch}));
  }
}
