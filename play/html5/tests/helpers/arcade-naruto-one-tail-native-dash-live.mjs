import assert from "node:assert/strict";
export async function trialOneTailNativeDash(p,{read,run}){
 let r=await read(),floor=r.y;
 const until=async(fn,n=500)=>{for(let i=0;i<n&&!fn(r);i++)r=await run(7);assert(fn(r),JSON.stringify({frame:r.frame,phase:r.phase,x:r.x,y:r.y,energy:r.energy,jumpTimes:r.physicalJumpTimes}));};
 const key=async(k,fn)=>{await p.keyboard.down(k);await until(fn);await p.keyboard.up(k);};
 const settled=()=>r.phase==="naruto-yw-move"&&r.frame===1&&r.vpose==="idle";
 const trials=[];
 // Face left and right on the real floor, then press the opposite directional
 // key with L in air: doDashAir uses current facing, not the floor override.
 for(const dir of [1,-1]){
  const toward=dir>0?"d":"a",other=dir>0?"a":"d";
  assert(dir*(r.vx-r.x)>0,JSON.stringify({dir,x:r.x,vx:r.vx}));await key(toward,x=>dir*(x.vx-x.x)<85&&x.actorFacing===dir);await until(settled);assert(dir*(r.vx-r.x)>20&&r.actorFacing===dir,JSON.stringify({dir,x:r.x,vx:r.vx,facing:r.actorFacing}));
  const hp=r.vhp,qi=r.qi,pcm0=await p.evaluate(()=>window.bleachSound.length),art0=await p.evaluate(()=>({...window.wankaiDraw}));
  await key("k",x=>x.je==="launch");
  await until(x=>x.air&&x.y<floor-55&&x.physicalJumpTimes===1&&x.actorFacing===dir);
  const pre=r;await p.keyboard.down(other);await p.keyboard.down("l");
  await until(x=>x.phase==="naruto-yw-dash");await p.keyboard.up(other);await p.keyboard.up("l");
  const entered=r,frames=new Set(),ys=new Set(),dust=new Set();let launch=false,brake=false;
  for(let n=0;n<240&&r.phase==="naruto-yw-dash";n++){
   frames.add(r.frame);ys.add(r.y);assert(r.air&&r.formDash.airborne&&r.physicalJumpTimes===0&&r.actorFacing===dir);
   launch||=r.frame===38&&r.vec===25*dir&&r.cross&&!r.allow;brake||=r.frame===46&&r.damping===12.5&&!r.cross&&r.allow;
   for(const d of r.formDashFx.dust){assert.equal(d.source,365);dust.add(d.frame);}
   r=await run(7);
  }
  const landedFrom=r,delta=r.x-entered.x;assert(pre.energy-30===entered.energy&&launch&&brake&&ys.size===1&&frames.has(49)&&r.phase==="naruto-yw-jump"&&r.frame===70&&r.physicalJumpTimes===0&&Math.abs(delta-dir*218.75)<1e-7&&dust.size>6,JSON.stringify({dir,pre,entered,frames:[...frames],ys:[...ys],delta,dust:[...dust],r}));
  // Neither a second L nor K can consume another jump while still airborne.
  for(const button of ["l","k"]){assert(r.air&&r.physicalJumpTimes===0);const energy=r.energy;await p.keyboard.down(button);for(let n=0;n<12&&r.air;n++){r=await run(7);assert(r.phase!=="naruto-yw-dash"&&r.je!=="air-launch"&&r.physicalJumpTimes===0&&r.energy>=energy);}await p.keyboard.up(button);}
  await until(settled);
  const pcm=await p.evaluate(n=>window.bleachSound.slice(n),pcm0),art=await p.evaluate(()=>({...window.wankaiDraw}));
  assert(r.qi===qi&&r.vhp===hp&&pcm.filter(x=>x[0]===17952).length===1&&art.oneDash>art0.oneDash+12&&art.oneDashShadow>art0.oneDashShadow+1&&art.oneAirDash>art0.oneAirDash+8);
  trials.push({dir,energy:[pre.energy,entered.energy],delta,frame:[...frames],y:[...ys],dust:[...dust],fall:landedFrom.frame,pcm,draws:{actor:art.oneDash-art0.oneDash,shadow:art.oneDashShadow-art0.oneDashShadow,air:art.oneAirDash-art0.oneAirDash}});
 }
 assert.equal(trials.length,2);
 // A genuine second jump also spends the final permission before L.
 await key("k",x=>x.je==="launch");await until(x=>x.air&&x.physicalJumpTimes===1&&x.jumpGrant&&x.vy>=0);
 await key("k",x=>x.je==="air-launch");await until(x=>x.air&&x.physicalJumpTimes===0&&x.y<floor-95);
 const preDouble=r,base=await p.evaluate(()=>({...window.wankaiDraw})),audio=await p.evaluate(()=>window.bleachSound.length);
 await p.keyboard.down("l");for(let n=0;n<22&&r.air;n++){r=await run(7);assert(r.air&&r.phase!=="naruto-yw-dash"&&r.physicalJumpTimes===0&&r.energy>=preDouble.energy);}
 await p.keyboard.up("l");await until(settled);
 const arts=await p.evaluate(()=>({...window.wankaiDraw})),sounds=await p.evaluate(n=>window.bleachSound.slice(n),audio);
 assert(arts.oneAirDash===base.oneAirDash&&arts.oneDash===base.oneDash&&!sounds.some(x=>x[0]===17952)&&r.vhp===preDouble.vhp&&r.qi===preDouble.qi);
 console.log(JSON.stringify({oneTailNativeAirDash:trials,doubleJumpLRefused:{before:preDouble.energy,after:r.energy,jumps:preDouble.physicalJumpTimes,draws:arts.oneAirDash-base.oneAirDash}}));
}

// Independent original hasEnergy(30,true): pay once below cost, then deny
// until the real overload stamina clock clears (>30).
export async function trialOneTailNativeDashOverload(p,{read,run}){
 let r=await read(),floor=r.y;
 const until=async(fn,max=700)=>{for(let i=0;i<max&&!fn(r);i++)r=await run(7);assert(fn(r),JSON.stringify({phase:r.phase,frame:r.frame,x:r.x,y:r.y,energy:r.energy,over:r.energyOverLoad,jumps:r.physicalJumpTimes}));};
 const key=async(k,fn)=>{await p.keyboard.down(k);await until(fn);await p.keyboard.up(k);};
 const idle=()=>r.phase==="naruto-yw-move"&&r.frame===1&&!r.air;
 const dashLog=[];
 await key("d",x=>x.vx-x.x<85);await until(idle);
 for(let i=0;i<4;i++){
  const k=r.vx>=r.x?"d":"a",before=r.energy;await p.keyboard.down(k);await p.keyboard.down("l");
  await until(x=>x.phase==="naruto-yw-dash"&&x.frame>=37);await p.keyboard.up(k);await p.keyboard.up("l");
  assert(!r.formDash.airborne&&r.energy===before-20&&!r.energyOverLoad);
  await until(idle);dashLog.push(r.energy);
 }
 assert.deepEqual(dashLog,[80,60,40,20]);
 const jump=async()=>{await key("k",x=>x.je==="launch");await until(x=>x.air&&x.y<floor-50&&x.physicalJumpTimes===1);};
 await jump();const pre=r;assert(pre.energy<30&&!pre.energyOverLoad);
 const pcm0=await p.evaluate(()=>window.bleachSound.length),art0=await p.evaluate(()=>({...window.wankaiDraw}));
 await key("l",x=>x.phase==="naruto-yw-dash");let cast=r;
 assert(cast.formDash.airborne&&cast.energy===0&&cast.energyOverLoad&&cast.physicalJumpTimes===0);
 await until(idle);
 const firstPcm=await p.evaluate(n=>window.bleachSound.slice(n),pcm0),firstArt=await p.evaluate(()=>({...window.wankaiDraw}));
 assert(firstPcm.filter(x=>x[0]===17952).length===1&&firstArt.oneAirDash>art0.oneAirDash);
 await jump();const denied=r,deniedPcm=await p.evaluate(()=>window.bleachSound.length),deniedArt=await p.evaluate(()=>({...window.wankaiDraw}));
 assert(denied.energyOverLoad&&denied.energy<30&&denied.physicalJumpTimes===1);
 await p.keyboard.down("l");for(let i=0;i<25;i++){r=await run(7);assert(r.air&&r.phase!=="naruto-yw-dash"&&r.physicalJumpTimes===1&&r.energy>=denied.energy);}await p.keyboard.up("l");
 const afterDenial=r;
 // The rejected L did not consume the remaining real jump.
 await until(x=>x.air&&x.jumpGrant&&x.physicalJumpTimes===1&&x.vy>=0);
 await key("k",x=>x.je==="air-launch");await until(idle);
 const deniedSounds=await p.evaluate(n=>window.bleachSound.slice(n),deniedPcm),deniedDraw=await p.evaluate(()=>({...window.wankaiDraw}));
 assert(!deniedSounds.some(x=>x[0]===17952)&&deniedDraw.oneAirDash===deniedArt.oneAirDash);
 await until(x=>idle()&&!x.energyOverLoad&&x.energy>30);
 const recovery=r.energy;await jump();const restored=r;
 await key("l",x=>x.phase==="naruto-yw-dash");const accepted=r;
 assert(accepted.formDash.airborne&&accepted.energy===restored.energy-30&&!accepted.energyOverLoad&&accepted.physicalJumpTimes===0);
 await until(idle);
 assert(r.vhp===pre.vhp&&r.qi===pre.qi);
 console.log(JSON.stringify({oneTailAirDashOverload:{floorDashes:dashLog,overdraw:[pre.energy,cast.energy,cast.energyCooldown,cast.energyOverLoad],deny:[denied.energy,afterDenial.energy,denied.physicalJumpTimes,afterDenial.physicalJumpTimes],restored:recovery,accepted:[restored.energy,accepted.energy,accepted.energyOverLoad],secondJumpPreserved:true}}));
}
