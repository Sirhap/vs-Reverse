import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
await withDefaultCpuFight(async({p,errors})=>{
 const button=p.locator('#local-duel-controls .p1 [data-key="KeyL"]');assert(await button.isVisible()&&await button.isEnabled());
 let after=-1;const all=[],cdp=await p.context().newCDPSession(p);
 async function sample(ms=0){if(ms)await p.clock.runFor(ms);const o=await p.evaluate(t=>({r:bvnLocalDuelEvidence.rows.at(-1),rows:bvnLocalDuelEvidence.rows.filter(r=>r.stage==="active"&&r.tick>t)}),after);for(const r of o.rows){all.push(r);after=r.tick;}assert.deepEqual(errors,[]);return o.r;}
 const proof=await p.evaluate(()=>window.__dashProof);const results=[];
 for(const face of [-1,1]){
  let prior=await sample(),rows=[],origin=all.length,launches=prior.effects?.mode22Dash?.launches??0;
  for(let i=0;i<80&&prior.p1.pose!=="idle";i++)prior=await sample(30);
  assert.equal(prior.p1.pose,"idle");
  const direction=face===1?"d":"a";await p.keyboard.down(direction);
  if(face===1){const r=await button.boundingBox();await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:r.x+r.width/2,y:r.y+r.height/2}]});}
  else await p.keyboard.down("l");
  try{await sample(70);}finally{
   if(face===1)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else await p.keyboard.up("l");
   await p.keyboard.up(direction);
  }
  let last;
  for(let i=0;i<100;i++){last=await sample(35);if(last.effects?.mode22Dash?.launches>launches&&last.p1.pose!=="dash"&&last.p1.frame===1)break;}
  rows=all.slice(origin).filter(r=>r.effects?.mode22Dash?.launches===launches+1);
  const launched=rows.find(r=>r.effects?.mode22Dash?.receipt?.events.some(e=>e.type==="dash-launch")),brake=rows.find(r=>r.effects?.mode22Dash?.receipt?.events.some(e=>e.type==="dash-stop"));
  const idle=rows.find(r=>r.effects?.mode22Dash?.receipt?.events.some(e=>e.type==="dash-idle"));
  assert(launched&&brake&&idle,"missing native dash clock "+JSON.stringify({face,last}));
  assert.equal(launched.p1.frame,33);assert(Math.abs(launched.p1.vecX-face*18.4)<1e-7&&launched.p1.isCross&&launched.p1.canBeHit===false);
  assert.equal(brake.p1.frame,44);assert(!brake.p1.isCross&&brake.p1.canBeHit===true);
  assert.equal(idle.p1.frame,1);assert.equal(prior.p1.energy-launched.p1.energy,20);
  assert(rows.some(r=>r.effects?.mode22Dash?.shadow.paintOrder.some(x=>x.rgbOffset.join()==="28,99,207")));
  assert(rows.some(r=>r.effects?.mode22Dash?.dust.includes(1)));
  results.push({face,frames:[33,44,47],energy:[prior.p1.energy,launched.p1.energy],delta:idle.p1.x-prior.p1.x});
 }
 await sample(600);
 const output=await p.evaluate(()=>window.__dashProof);
 assert(output.draws.actor>0&&output.draws.shadow>0&&output.draws.dust>0);
 assert.equal(output.audio.filter(x=>x===17952).length-proof.audio.filter(x=>x===17952).length,2);
 assert(all.every(r=>!r.p2HumanInput&&r.cpu.controlledTape===false));
 console.log(JSON.stringify({results,draws:output.draws,pcm:output.audio.filter(x=>x===17952)}));
},{expectedFirstFighter:"sasuke",confirmSeat:async({tap,state,until,stage,seat})=>{
 const x=stage==="fighter"&&seat===1?620:seat===1?40:750;await tap(x,125);
 if(stage==="fighter"&&seat===1){await until(s=>s.board?.seats[0].slot===7,"Sasuke");if(!(await state()).board.seats[0].frame)await tap(x,125);}
},configurePage:async({p})=>p.addInitScript(()=>{
 const draws={actor:0,shadow:0,dust:0},audio=[],C=CanvasRenderingContext2D.prototype,d=C.drawImage;
 C.drawImage=function(i,...a){if(this.canvas.id==="duel"){if(i.width===52&&i.height===140)draws[this.globalAlpha<.99?"shadow":"actor"]++;if(i.width===110&&i.height===538)draws.dust++;}return Reflect.apply(d,this,[i,...a]);};
 const A=AudioBufferSourceNode.prototype,s=A.start;A.start=function(...a){if(this.buffer&&!this.loop)audio.push(this.buffer.length);return Reflect.apply(s,this,a);};
 Object.defineProperty(window,"__dashProof",{get:()=>({draws:{...draws},audio:audio.slice()})});
})});
