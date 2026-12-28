import assert from "node:assert/strict";
// Same actual normal menu fight, no gauge/position setters. Two cross dashes
// followed by three separate naturally charged source dash→bisha inputs.
export async function trialFourTailDashLive(p,{read,run,cdp},which){
 let r=await read(),reports=[],originalHp=r.vhp;
 const warm=r;
 for(const dir of [1,-1]){
  const key=dir>0?"d":"a",pre=r,pcmStart=await p.evaluate(()=>window.bleachSound.length),baseline=await p.evaluate(()=>({...window.wankaiDraw})),frames=new Set(),kids=new Set(),shadows=new Set(),dust=new Set();let seen=false,cross=false,invulnerable=false,brake=false,paid=false;
  await p.keyboard.down(key);await p.keyboard.down("l");
  for(let n=0;n<250;n++){
   r=await run(8);if(r.phase==="naruto-sw-dash"){
    frames.add(r.frame);kids.add(r.dashState.child);cross||=r.cross&&Math.sign(r.vx-r.x)===-dir;invulnerable||=r.frame===33&&r.cross&&r.allow===false&&r.vec===30*dir;
    brake||=r.frame===41&&!r.cross&&r.allow===true&&r.damping===15;paid||=r.energy===pre.energy-20;
    if(!seen){seen=true;await p.keyboard.up(key);await p.keyboard.up("l");}
   }
   for(const s of r.fourDashFx.shadow)shadows.add([s.frame,s.child].join(":"));for(const d of r.fourDashFx.dust)dust.add(d.frame);
   if(seen&&r.phase==="naruto-sw-move"&&!r.fourDashFx.shadow.length&&!r.fourDashFx.dust.length)break;
  }
  const pcm=await p.evaluate(n=>window.bleachSound.slice(n).map(v=>v[0]),pcmStart),art=await p.evaluate(()=>({...window.wankaiDraw}));
  const data={dir,pre:{x:pre.x,vx:pre.vx,energy:pre.energy},end:{x:r.x,vx:r.vx,energy:r.energy,phase:r.phase},cross,frames:[...frames],kids:[...kids],shadows:[...shadows],dust:[...dust],invulnerable,brake,paid,pcm,art,baseline};
  assert(seen&&cross&&invulnerable&&brake&&paid&&Math.abs((r.x-pre.x)*dir-262.5)<1e-7&&r.vhp===originalHp&&pcm.filter(v=>v===17952).length===1&&kids.size===7&&shadows.size>=2&&[...shadows].every(k=>+k.split(":")[0]<40)&&dust.size>10&&art.dash-baseline.dash>15&&art.dashShadow-baseline.dashShadow>1,JSON.stringify(data));reports.push(data);
 }
 assert(r.vx>r.x&&r.x<warm.x+20,JSON.stringify(r));console.log(JSON.stringify({dashCrossings:reports}));
 const charges=[],cancels=[];
 for(const [type,need,chord] of [["i",100,["KeyI"]],["wi",100,["KeyW","KeyI"]],["si",300,["KeyS","KeyI"]]].filter(([type])=>type===which)){
  for(let i=0;i<need/10;i++){
   const hp=r.vhp;await p.keyboard.down("a");for(let n=0;n<10&&r.dir!==-1;n++)r=await run(17);await p.keyboard.up("a");assert(r.dir===-1&&r.vx>r.x&&!r.vwall,JSON.stringify(r));
   await p.keyboard.down("u");r=await run(34);await p.keyboard.up("u");for(let n=0;n<260&&(r.phase!=="naruto-sw-move"||r.shots||r.qi<(i+1)*10);n++)r=await run(15);
   assert(r.qi===(i+1)*10&&r.vhp===hp&&r.phase==="naruto-sw-move",JSON.stringify(r));charges.push([type,r.qi,r.vhp,r.x]);
  }
  // Keep the source dash away from a camera/map wall. Reposition only
  // through actual movement and the legitimate source pursuit command.
  if(r.wall||r.vwall||r.x<800||r.x>1600){
   await p.evaluate(()=>window.fourPull=true);const key=r.x<1000?"d":"a";await p.keyboard.down(key);
   for(let n=0;n<420&&(r.x<990||r.x>1250);n++)r=await run(17);
   await p.keyboard.up(key);for(let n=0;n<420&&(r.vwall||Math.abs(r.vx-r.x)>100||r.pose!=="idle");n++)r=await run(17);await p.evaluate(()=>window.fourPull=false);
  }
  assert(r.qi===need&&!r.wall&&!r.vwall&&r.x>700&&r.x<1650,JSON.stringify(r));
  const dashDir=r.vx>r.x?-1:1,key=dashDir<0?"a":"d";
  await p.keyboard.down(key);await p.keyboard.down("l");let dash=false;
  for(let n=0;n<60;n++){r=await run(8);if(r.phase==="naruto-sw-dash"){if(!dash){dash=true;await p.keyboard.up(key);await p.keyboard.up("l");}if(r.frame>=36)break;}}
  assert(dash&&r.frame>=36&&r.frame<=38&&r.cross&&r.allow===false&&r.qi===need,JSON.stringify(r));const cancelFrom=r.frame,origin=r.x,energy=r.energy,tick=r.tick,audioStart=await p.evaluate(()=>window.bleachSound.length),hits=[];
  const pts=[];for(const [i,key] of chord.entries()){const z=await p.locator('#local-duel-controls .p1 [data-key="'+key+'"]').boundingBox();assert(z);pts.push({id:100+i,x:z.x+z.width/2,y:z.y+z.height/2});}
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:pts});let cast=false,cut=false,face=false;const castFrames=new Set(),frozen=new Set();
  for(let n=0;n<1300;n++){
   r=await run(8);if(r.phase==="naruto-sw-"+type){
    castFrames.add(r.frame);if(!cast){cast=true;await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});assert(r.qi===0&&!r.cross&&!r.dashing&&r.dashState.phase==="cancel"&&r.vec===0&&r.energy===energy&&(r.x-origin)*dashDir>0,JSON.stringify(r));}
    if(r.cut)frozen.add([r.tick,r.vframe,r.vx,r.vhp].join(":"));cut||=r.cut;face||=r.face>=2;
   }
   for(const h of r.contacts)if(h.tick>tick&&h.attacker==="p1"&&!hits.some(e=>e.tick===h.tick))hits.push(h);
   if(cast&&r.phase==="naruto-sw-move"&&!r.shots&&r.vpose==="idle")break;
  }
  const pcm=await p.evaluate(n=>window.bleachSound.slice(n).map(v=>v[0]),audioStart),data={type,cancelFrom,origin,cast,cut,face,frames:[...castFrames],frozen:[...frozen],hp:r.vhp,qi:r.qi,hits,pcm};
  // Original projectiles may start behind the source actor and can still
  // contact an opponent during an apparently reverse cast. Check each signed
  // source contact and actual HP/Qi instead of assuming a whiff.
  assert(cast&&cut&&face&&frozen.size===1&&r.phase==="naruto-sw-move"&&r.frame===1&&r.vhp>0,JSON.stringify(data));
  let damage=0,hp=originalHp;
  for(const h of hits){const power=type==="i"?({631:60,637:60,643:230})[h.frame]:type==="wi"&&h.frame>=747&&h.frame<=759?350:type==="si"&&h.sourceId==="cbs2"?100:type==="si"&&h.sourceId==="cbs3"?300:undefined;
   assert(Number.isFinite(power)&&h.hpAfter===hp-power,JSON.stringify(data));damage+=power;hp=h.hpAfter;
  }
  assert(r.vhp===originalHp-damage&&Math.abs(r.qi-(type==="i"?damage*.1:0))<1e-7,JSON.stringify(data));cancels.push(data);
 }
 console.log(JSON.stringify({reports,charges,cancels}));
}
