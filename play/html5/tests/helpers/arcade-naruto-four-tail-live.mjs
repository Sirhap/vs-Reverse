import {trialChadNativeAirJLive} from "./arcade-chad-native-air-j-live.mjs";
import {trialFourTailAirContactLive} from "./arcade-naruto-four-tail-air-contact-live.mjs";
import {trialFourTailAirHurtLive} from "./arcade-naruto-four-tail-air-hurt-live.mjs";
import {trialFourTailGuardLive} from "./arcade-naruto-four-tail-guard-live.mjs";
import {trialFourTailAirULive} from "./arcade-naruto-four-tail-air-u-live.mjs";
import {trialFourTailAirJLive} from "./arcade-naruto-four-tail-air-j-live.mjs";
import {trialFourTailJumpLive} from "./arcade-naruto-four-tail-jump-live.mjs";
import {trialFourTailDashLive} from "./arcade-naruto-four-tail-dash-live.mjs";
import {trialFourTailKo} from "./arcade-naruto-four-tail-ko-live.mjs";
import assert from "node:assert/strict";
// Keep the ordinary round playing: all 600 qi for the two transformations
// comes from real attacks, not a test write to either fighter.
export async function trialNarutoFourTail(p,{read,run,cdp,pts},firstJ=false,hurt=false,chain=false,fourth=false,ko=false,downU=false,steelProof=false,neutralU=false,upJ=false,upU=false,downJ=false,upI=false,neutralI=false,downI=false,throw1=false,throw2=false,dashProof=false,jumpProof=false,airJProof=false,airUProof=false,guardProof=false,airHurtProof=false,airContactProof=false,nativeAirProof=false){
 let r=await read(),cuts=0;const startHp=r.vhp,startLife=r.hp,rows=[];
 const approach=async()=>{const key=r.vx>=r.x?"d":"a";if(Math.abs(r.vx-r.x)<45){const back=key==="d"?"a":"d";await p.keyboard.down(back);for(let n=0;n<100&&Math.abs(r.vx-r.x)<65;n++)r=await run(17);await p.keyboard.up(back);}
  await p.keyboard.down(key);
  for(let i=0;i<300;i++){r=await run(17);if(Math.abs(r.vx-r.x)<=48)break;}await p.keyboard.up(key);r=await run(235);};
 while(r.qi<300&&cuts<24){await approach();await p.keyboard.down("j");let released=false;
  for(let t=0;t<300;t++){r=await run(28);if(!released&&r.phase==="naruto-yw-chain"&&r.frame>=200){released=true;await p.keyboard.up("j");}
   if(released&&r.phase==="naruto-yw-move"&&r.vpose==="idle"&&r.vyPos===r.y)break;}
  await p.keyboard.up("j");assert(released);cuts++;rows.push([r.qi,r.vhp,r.x,r.vx]);}
 assert(r.qi===300&&startHp-r.vhp>=1760&&r.vhp>0&&r.hp===startLife,JSON.stringify({r,rows}));
 const start=await p.evaluate(()=>window.bleachSound.length);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:pts});
 const frames=new Set(),frozen=new Set(),syms=new Set();let released=false,face=false,shake=false,shine=false;
 for(let i=0;i<270;i++){r=await run(17);
  if(r.phase==="naruto-four-tail-wankai"){if(!released){await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});released=true;}
   assert(r.id==="naruto"&&r.hp===startLife&&r.qi===0);frames.add(r.frame);syms.add(r.sym);if(r.cut)frozen.add([r.tick,r.vframe,r.vx,r.vhp].join(":"));face||=r.face>=2;shake||=r.shake;shine||=!!r.shine;}
  if(r.phase==="naruto-sw-move")break;
 }
 assert(released&&face&&shake&&!shine&&r.sym===1858&&r.frame===1&&r.heavy===5&&r.qi===0&&r.id==="naruto"&&frozen.size===1&&[1096,1118,1025,1063,1075].every(n=>frames.has(n)),JSON.stringify({r,frames:[...frames],frozen:[...frozen],face,shake,shine}));
 const pcm=await p.evaluate(n=>window.bleachSound.slice(n).map(v=>v[0]),start);assert.equal(pcm.filter(n=>n===29952).length,2);assert(pcm.includes(85114)&&pcm.includes(48539),JSON.stringify(pcm));
 const stepStart=await p.evaluate(()=>window.bleachSound.length);const x=r.x;await p.keyboard.down("a");const walk=await run(500);await p.keyboard.up("a");r=await run(64);
 assert(walk.vec===-10&&walk.sym===1858&&r.x<x&&r.frame===1&&r.id==="naruto");
 const steps=await p.evaluate(n=>window.bleachSound.slice(n).map(v=>v[0]),stepStart);assert(steps.filter(n=>[16128,13824].includes(n)).length>=2,JSON.stringify(steps));
 const pixels=await p.evaluate(()=>window.wankaiDraw);assert(pixels.second>100&&pixels.four>2);console.log(JSON.stringify({cuts,rows,frozen:[...frozen],syms:[...syms],hp:r.hp,frame:r.frame,id:r.id,vec:walk.vec,pcm,steps,pixels}));

 if(nativeAirProof){await trialChadNativeAirJLive(p,{read,run});return;}
 if(airContactProof){await trialFourTailAirContactLive(p,{read,run});return;}
 if(airHurtProof){await trialFourTailAirHurtLive(p,{read,run});return;}
 if(guardProof){await trialFourTailGuardLive(p,{read,run},guardProof);return;}
 if(airUProof){await trialFourTailAirULive(p,{read,run});return;}
 if(airJProof){await trialFourTailAirJLive(p,{read,run});return;}
 if(jumpProof){await trialFourTailJumpLive(p,{read,run});return;}
 if(dashProof){await trialFourTailDashLive(p,{read,run,cdp},dashProof);return;}
 if(throw1||throw2){
  // Move along the actual floor into the signed body reach. Direction
  // remains held as the capture button is pressed in the real input buffer.
  await p.evaluate(()=>window.fourPull=true);await p.keyboard.down("a");for(let n=0;n<420&&r.x>1200;n++)r=await run(17);await p.keyboard.up("a");
  for(let n=0;n<420&&(r.vwall||Math.abs(r.vx-r.x)>55||r.pose!=="idle");n++)r=await run(17);await p.evaluate(()=>window.fourPull=false);
  assert(r.x<1250&&!r.vwall&&Math.abs(r.vx-r.x)<=55,JSON.stringify(r));
  let key=r.vx>=r.x?"d":"a";await p.keyboard.down(key);
  for(let n=0;n<80&&Math.abs(r.vx-r.x)>33;n++)r=await run(8);
  const kind=throw2?"throw2":"throw1",button=throw2?"u":"j",start=r.vhp,qi=r.qi,vqi=r.vqi,tick=r.tick,cues=await p.evaluate(()=>window.bleachSound.length),baseline=await p.evaluate(k=>({draw:window.wankaiDraw[k],catchDraw:window.bleachCatchDraw,magicDraw:window.bleachMagicDraw}),kind),frames=new Set(),hits=new Map(),ys=[],freeze=new Set();let seen=false,flash=false,shake=false;
  await p.keyboard.down(button);
  for(let n=0;n<500;n++){r=await run(8);if(r.phase==="naruto-sw-"+kind){frames.add(r.frame);if(!seen){seen=true;await p.keyboard.up(button);await p.keyboard.up(key);}}if(r.vair)ys.push([r.vvy,r.vyPos]);const impact=throw2?r.heavyFx:r.slashFx;flash||=impact.shine>0;shake||=impact.shakeY!==0;freeze.add(r.freeze);
   for(const h of r.contacts)if(h.tick>tick&&h.attacker==="p1")hits.set(h.tick,h);
   if(seen&&r.phase==="naruto-sw-move"&&r.vpose==="idle")break;
  }
  await p.keyboard.up(button);await p.keyboard.up(key);
  const pcm=await p.evaluate(n=>window.bleachSound.slice(n).map(v=>v[0]),cues),art=await p.evaluate(k=>({draw:window.wankaiDraw[k],catchDraw:window.bleachCatchDraw,magicDraw:window.bleachMagicDraw}),kind),data={r,start,qi,vqi,frames:[...frames],hits:[...hits.values()],ys,freeze:[...freeze],flash,shake,pcm,art,baseline};
  assert(seen&&r.vhp===start-(throw2?150:50)&&Math.abs(r.qi-qi-(throw2?45.5:18.5))<1e-7&&Math.abs(r.vqi-vqi-(throw2?12:4))<1e-7&&hits.size===2&&[...hits.values()].map(h=>h.frame).join()===(throw2?"566,573":"543,548")&&[...hits.values()].map(h=>h.hitType).join()===(throw2?"11,3":"11,6")&&flash&&shake&&freeze.has(24)&&pcm.includes(5344)&&pcm.includes(throw2?8064:9024)&&art.draw-baseline.draw>10&&art.catchDraw-baseline.catchDraw>2&&art.magicDraw===baseline.magicDraw&&ys.length&&r.phase==="naruto-sw-move"&&r.frame===1&&(!throw2||pcm.includes(26262)&&pcm.includes(15296)),JSON.stringify(data));console.log(JSON.stringify(data));return;
 }
 if(upI||neutralI||downI){
  // Earn the exact 100 or 300 native qi from real reverse whiffs,
  // not from a modified life bar or a synthesized actor.
  const before=r.vhp,charges=[];
  assert(r.dir===-1&&r.vx>r.x,JSON.stringify(r));
  for(let i=0;i<(downI?30:10);i++){
   // Idle auto-facing is source-native; face away again by real walking.
   await p.keyboard.down("a");r=await run(50);await p.keyboard.up("a");assert(r.dir===-1&&r.vx>r.x);
   await p.keyboard.down("u");r=await run(34);await p.keyboard.up("u");
   for(let j=0;j<260&&(r.phase!=="naruto-sw-move"||r.shots||r.qi<(i+1)*10);j++)r=await run(15);
   charges.push([r.qi,r.vhp]);assert(r.qi===(i+1)*10&&r.vhp===before&&r.phase==="naruto-sw-move",JSON.stringify({r,charges}));
  }
  if(downI){
   // Thirty reverse casts naturally drove this encounter toward the left
   // wall. Reposition both fighters by actual movement and legitimate AI
   // pursuit rolls; wall-counter physics are not the midstage proof.
   await p.evaluate(()=>window.fourPull=true);await p.keyboard.down("d");
   for(let n=0;n<420&&r.x<1000;n++)r=await run(17);
   await p.keyboard.up("d");
   for(let n=0;n<420&&(r.vx<700||Math.abs(r.vx-r.x)>55||r.pose!=="idle"||r.vpose!=="idle");n++)r=await run(17);
   await p.evaluate(()=>window.fourPull=false);assert(r.x>=990&&r.vx>=700&&!r.vwall&&Math.abs(r.vx-r.x)>=20&&Math.abs(r.vx-r.x)<=55&&r.dir===Math.sign(r.vx-r.x),JSON.stringify(r));
  }else await approach();
  const start=r.vhp,qi=r.qi,vqi=r.vqi,tick=r.tick,cues=await p.evaluate(()=>window.bleachSound.length),frames=new Set(),hits=new Map(),frozen=new Set(),steel=new Set(),shines=new Set(),ys=[];
  if(downI){
   const baseline=await p.evaluate(()=>window.wankaiDraw.wiFace),pts2=[];for(const [i,key] of ["KeyS","KeyI"].entries()){const z=await p.locator('#local-duel-controls .p1 [data-key="'+key+'"]').boundingBox();assert(z);pts2.push({id:7+i,x:z.x+z.width/2,y:z.y+z.height/2});}
   await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:pts2});let seen=false,face=false,stacked=false;
   for(let i=0;i<1000;i++){r=await run(8);if(r.phase==="naruto-sw-si"){frames.add(r.frame);if(!seen){seen=true;await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});}
     if(r.cut)frozen.add([r.tick,r.vframe,r.vx,r.vhp].join(":"));if(r.shine)shines.add(r.shine);if(r.superSteel)steel.add(r.frame);face||=r.face>=2;stacked||=r.siShines?.length===2;
    }for(const h of r.contacts)if(h.tick>tick&&h.attacker==="p1")hits.set(h.tick,h);if(r.vair)ys.push([r.vvy,r.vyPos]);if(seen&&r.phase==="naruto-sw-move"&&r.vpose==="idle")break;
   }
   const pcm=await p.evaluate(n=>window.bleachSound.slice(n).map(v=>v[0]),cues),art=await p.evaluate(()=>window.wankaiDraw),data={r,start,qi,vqi,charges,frames:[...frames],hits:[...hits.values()],frozen:[...frozen],steel:[...steel],shines:[...shines],face,stacked,ys,pcm,art,baseline};
   assert(seen&&face&&stacked&&frozen.size===1&&r.vhp===start-700&&r.qi===0&&Math.abs(r.vqi-vqi-52)<1e-7&&hits.size===5&&[...hits.values()].map(h=>h.frame).join()==="860,864,868,872,878"&&steel.has(856)&&steel.has(862)&&!steel.has(863)&&shines.has("#ffffff")&&shines.has("#650a0c")&&pcm.includes(12691)&&pcm.includes(11520)&&art.si>80&&art.wiFace-baseline>2&&r.phase==="naruto-sw-move"&&r.frame===1,JSON.stringify(data));console.log(JSON.stringify(data));return;
  }
  if(neutralI){
   const baseline=await p.evaluate(()=>window.wankaiDraw.iFace),z=await p.locator('#local-duel-controls .p1 [data-key="KeyI"]').boundingBox();assert(z);
   await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:z.x+z.width/2,y:z.y+z.height/2}]});let seen=false,face=false;const bullets=new Map(),ordinals=new Set();
   for(let i=0;i<700;i++){r=await run(8);if(r.phase==="naruto-sw-i"){
     frames.add(r.frame);if(!seen){seen=true;await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});}
     if(r.cut)frozen.add([r.tick,r.vframe,r.vx,r.vhp].join(":"));if(r.shine)shines.add(r.shine);face||=r.face>=2;
    }for(const s of r.superShots){ordinals.add(s.originFrame);if(!bullets.has(s.originFrame))bullets.set(s.originFrame,new Set());bullets.get(s.originFrame).add(s.frame);}
    for(const h of r.contacts)if(h.tick>tick&&h.attacker==="p1")hits.set(h.tick,h);if(r.vair)ys.push([r.vvy,r.vyPos]);
    if(seen&&r.phase==="naruto-sw-move"&&r.vpose==="idle"&&!r.shots)break;
   }
   const pcm=await p.evaluate(n=>window.bleachSound.slice(n).map(v=>v[0]),cues),art=await p.evaluate(()=>window.wankaiDraw),data={r,start,qi,vqi,charges,frames:[...frames],hits:[...hits.values()],frozen:[...frozen],shines:[...shines],face,ys,pcm,art,baseline,bullets:[...bullets].map(([k,v])=>[k,[...v]])};
   assert(seen&&face&&frozen.size===1&&r.vhp===start-350&&r.qi===35&&Math.abs(r.vqi-vqi-28)<1e-7&&hits.size===3&&[...hits.values()].map(h=>h.sourceId).join()==="bs,bs,bs1"&&[...hits.values()].map(h=>h.frame).join()==="631,637,643"&&[...ordinals].join()==="631,637,643"&&shines.has("#650a0c")&&pcm.filter(n=>n===12691).length===3&&art.i>30&&art.iFace-baseline>2&&r.phase==="naruto-sw-move"&&r.frame===1,JSON.stringify(data));console.log(JSON.stringify(data));return;
  }
  const pts2=[];for(const [i,key] of ["KeyW","KeyI"].entries()){const z=await p.locator('#local-duel-controls .p1 [data-key="'+key+'"]').boundingBox();assert(z);pts2.push({id:7+i,x:z.x+z.width/2,y:z.y+z.height/2});}
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:pts2});let seen=false,face=false,stacked=false;
  for(let i=0;i<650;i++){r=await run(8);if(r.phase==="naruto-sw-wi"){
    frames.add(r.frame);if(!seen){seen=true;await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});}
    if(r.cut)frozen.add([r.tick,r.vframe,r.vx,r.vhp].join(":"));if(r.superSteel)steel.add(r.frame);if(r.shine)shines.add(r.shine);face||=r.face>=2;stacked||=r.wiShines?.length===2;
   }for(const h of r.contacts)if(h.tick>tick&&h.attacker==="p1")hits.set(h.tick,h);if(r.vair)ys.push([r.vvy,r.vyPos]);
   if(seen&&r.phase==="naruto-sw-move"&&r.vpose==="idle")break;
  }
  const pcm=await p.evaluate(n=>window.bleachSound.slice(n).map(v=>v[0]),cues),art=await p.evaluate(()=>window.wankaiDraw);
  const data={r,start,qi,vqi,charges,frames:[...frames],hits:[...hits.values()],frozen:[...frozen],steel:[...steel],shines:[...shines],face,stacked,ys,pcm,art};
  // F747 contact freezes 24 wall callbacks; the white flash naturally expires before F748.
  const hitFrame=[...hits.values()][0]?.frame;
  assert(seen&&face&&(hitFrame===747?!stacked:stacked)&&frozen.size===1&&r.vhp===start-350&&r.qi===0&&r.vqi===vqi+20&&hits.size===1&&[...hits.values()][0].hitType===3&&steel.has(743)&&steel.has(761)&&!steel.has(762)&&shines.has("#ffffff")&&shines.has("#600018")&&pcm.includes(12691)&&pcm.includes(9216)&&art.wi>30&&art.wiFace>2&&r.phase==="naruto-sw-move"&&r.frame===1,JSON.stringify(data));console.log(JSON.stringify(data));return;
 }
 if(downJ){
  await approach();const start=r.vhp,qi=r.qi,tick=r.tick,cues=await p.evaluate(()=>window.bleachSound.length),frames=new Set(),hits=new Map(),slows=new Set(),shadows=new Set(),dust=new Set(),ys=[];
  const pts2=[];for(const [i,key] of ["KeyS","KeyJ"].entries()){const z=await p.locator('#local-duel-controls .p1 [data-key="'+key+'"]').boundingBox();assert(z);pts2.push({id:7+i,x:z.x+z.width/2,y:z.y+z.height/2});}
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:pts2});let seen=false;
  for(let i=0;i<470;i++){r=await run(8);if(r.phase==="naruto-sw-sj"){frames.add(r.frame);if(!seen){seen=true;await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});}}
   slows.add(r.slowLeft);for(const sh of r.sjFx.shadow)shadows.add(sh.frame);for(const d of r.sjFx.dust)dust.add(d.frame);
   for(const h of r.contacts)if(h.tick>tick&&h.attacker==="p1")hits.set(h.tick,h);
   if(r.vair)ys.push([r.vvy,r.vyPos]);
   if(seen&&r.phase==="naruto-sw-move"&&r.vpose==="idle")break;
  }
  const pcm=await p.evaluate(n=>window.bleachSound.slice(n).map(v=>v[0]),cues),art=await p.evaluate(()=>window.wankaiDraw),data={r,start,qi,frames:[...frames],hits:[...hits.values()],pcm,slows:[...slows],shadows:[...shadows],dust:[...dust],ys,art};
  assert(seen&&r.vhp===start-100&&Math.abs(r.qi-qi-27)<1e-7&&hits.size===1&&[...hits.values()][0].hitType===5&&pcm.includes(17952)&&slows.has(30)&&slows.has(0)&&shadows.size>3&&[...shadows].every(f=>f<318||f>324)&&dust.size>3&&art.sj>10&&art.sjShadow>2&&r.phase==="naruto-sw-move"&&r.frame===1,JSON.stringify(data));console.log(JSON.stringify(data));return;
 }
 if(upU){
  await approach();const start=r.vhp,qi=r.qi,tick=r.tick,cues=await p.evaluate(()=>window.bleachSound.length),frames=new Set(),hits=new Map(),ys=[];
  const pts2=[];for(const [i,key] of ["KeyW","KeyU"].entries()){const z=await p.locator('#local-duel-controls .p1 [data-key="'+key+'"]').boundingBox();assert(z);pts2.push({id:7+i,x:z.x+z.width/2,y:z.y+z.height/2});}
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:pts2});let seen=false;
  for(let i=0;i<420;i++){r=await run(8);if(r.phase==="naruto-sw-wu"){frames.add(r.frame);if(!seen){seen=true;await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});}}
   for(const h of r.contacts)if(h.tick>tick&&h.attacker==="p1")hits.set(h.tick,h);
   if(r.vair)ys.push([r.vvy,r.vyPos]);
   if(seen&&r.phase==="naruto-sw-move"&&r.vpose==="idle")break;
  }
  const pcm=await p.evaluate(n=>window.bleachSound.slice(n).map(v=>v[0]),cues);
  assert(seen&&r.vhp===start-90&&Math.abs(r.qi-qi-25.3)<1e-7&&hits.size===4&&pcm.filter(n=>n===8261).length===4&&r.phase==="naruto-sw-move"&&r.frame===1,JSON.stringify({r,frames:[...frames],hits:[...hits.values()],pcm,start,qi,ys}));
  console.log(JSON.stringify({start,after:r.vhp,qi:r.qi,frames:[...frames],pcm,hits:[...hits.values()],minY:Math.min(...ys.map(x=>x[1]))}));return;
 }
 if(upJ){
  await approach();const start=r.vhp,qi=r.qi,tick=r.tick,cues=await p.evaluate(()=>window.bleachSound.length),frames=new Set(),hits=new Map(),clawFrames=new Set(),snap=new Set();
  const pts2=[];for(const [i,key] of ["KeyW","KeyJ"].entries()){const z=await p.locator('#local-duel-controls .p1 [data-key="'+key+'"]').boundingBox();assert(z);pts2.push({id:7+i,x:z.x+z.width/2,y:z.y+z.height/2});}
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:pts2});let seen=false;
  for(let i=0;i<420;i++){r=await run(8);if(r.phase==="naruto-sw-wj"){frames.add(r.frame);if(!seen){seen=true;await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});}}
   for(const h of r.contacts)if(h.tick>tick&&h.attacker==="p1")hits.set(h.tick,h);
   for(const c of r.clones)if(c.symbol===1612){clawFrames.add(c.frame);snap.add(c.x);}
   if(seen&&r.phase==="naruto-sw-move"&&r.vpose==="idle"&&!r.clones.length)break;
  }
  const pcm=await p.evaluate(n=>window.bleachSound.slice(n).map(v=>v[0]),cues);
  assert(seen&&r.vhp===start-120&&Math.abs(r.qi-qi-15.6)<1e-7&&hits.size===1&&[...hits.values()][0].cloneSymbol===1612&&pcm.filter(n=>n===8566).length===2&&snap.size===1&&clawFrames.has(23)&&r.phase==="naruto-sw-move"&&r.frame===1,JSON.stringify({r,frames:[...frames],hits:[...hits.values()],pcm,start,qi,snap:[...snap],clawFrames:[...clawFrames]}));console.log(JSON.stringify({start,after:r.vhp,qi:r.qi,frames:[...frames],pcm,hits:[...hits.values()],snap:[...snap],clawFrames:[...clawFrames]}));return;
 }
 if(neutralU){
  await approach();
  const start=r.vhp,qi=r.qi,tick=r.tick,cues=await p.evaluate(()=>window.bleachSound.length),frames=new Set(),hits=new Map();
  const z=await p.locator('#local-duel-controls .p1 [data-key="KeyU"]').boundingBox();assert(z);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:z.x+z.width/2,y:z.y+z.height/2}]});
  let seen=false;
  for(let i=0;i<400;i++){r=await run(8);if(r.phase==="naruto-sw-u"){frames.add(r.frame);if(!seen){seen=true;await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});}}
   for(const h of r.contacts)if(h.tick>tick&&h.attacker==="p1")hits.set(h.tick,h);
   if(seen&&r.phase==="naruto-sw-move"&&r.vpose==="idle"&&!r.shots)break;
  }
  const pcm=await p.evaluate(n=>window.bleachSound.slice(n).map(v=>v[0]),cues);
  assert(seen&&r.vhp===start-60&&Math.abs(r.qi-qi-16)<1e-7&&hits.size===1&&[...hits.values()][0].frame===389&&pcm.includes(12691)&&r.phase==="naruto-sw-move"&&r.frame===1,JSON.stringify({r,frames:[...frames],hits:[...hits.values()],pcm,start,qi}));
  console.log(JSON.stringify({start,after:r.vhp,qi:r.qi,frames:[...frames],pcm,hits:[...hits.values()]}));return;
 }
 if(steelProof){
  await approach();const hp=r.hp,baseQi=r.qi,tick=r.tick,cues=await p.evaluate(()=>window.bleachSound.length);
  await p.evaluate(()=>window.fourSteelCpu=true);let ready=false;
  for(let i=0;i<100;i++){r=await run(8);if(r.vpose==="j1"&&r.vframe>=162&&r.vframe<=163){ready=true;break;}}
  await p.evaluate(()=>window.fourSteelCpu=false);assert(ready,JSON.stringify(r));await p.keyboard.down("s");await p.keyboard.down("u");
  let h=null,seen=false,released=false;const frames=new Set(),gaps=new Set();
  for(let i=0;i<600;i++){r=await run(8);if(r.phase==="naruto-sw-down-u"){seen=true;frames.add(r.frame);
   if(!released){released=true;await p.keyboard.up("s");await p.keyboard.up("u");}}
   h??=r.contacts.find(c=>c.kind==="steel"&&c.tick>tick&&c.actionFrame>=404&&c.actionFrame<=410);if(h){gaps.add(r.gap);if(r.gap)assert(!r.allow);}
   if(seen&&h&&r.phase==="naruto-sw-move"&&r.vpose==="idle")break;
  }
  const pcm=await p.evaluate(n=>window.bleachSound.slice(n).map(z=>z[0]),cues);
  assert(seen&&released&&h&&r.sym===1858&&r.id==="naruto"&&r.hp===hp-13&&r.phase==="naruto-sw-move"&&r.frame===1&&h.energyBefore-h.energyAfter===8&&Math.abs(h.qiAfter-h.qiBefore-1.6)<1e-7&&gaps.has(4)&&gaps.has(0)&&pcm.includes(11291),JSON.stringify({r,h,frames:[...frames],gaps:[...gaps],pcm}));
  console.log(JSON.stringify({actor:1858,steel:{frame:h.actionFrame,hp:[hp,r.hp],energy:[h.energyBefore,h.energyAfter],qi:[h.qiBefore,h.qiAfter],secondary:h.vec2X},frames:[...frames],gaps:[...gaps],pcm,finalQi:r.qi}));return;
 }
 if(downU){
  const cast=async(far,fromJ3=false)=>{const before=r.vhp,qi=r.qi,tick=r.tick,cues=await p.evaluate(()=>window.bleachSound.length),frames=new Set(),hits=new Map(),steel=new Set(),fly=new Set();let shine=false,seen=false,released=false,pts2=[];
   if(fromJ3){await p.keyboard.down("j");for(let i=0;i<140;i++){r=await run(9);if(r.phase==="naruto-sw-j"&&r.frame===178){await p.keyboard.up("j");break;}}}
   if(far||fromJ3){await p.keyboard.down("s");await p.keyboard.down("u");}
   else {for(const [i,k] of ["KeyS","KeyU"].entries()){const z=await p.locator('#local-duel-controls .p1 [data-key="'+k+'"]').boundingBox();assert(z);pts2.push({id:i+7,x:z.x+z.width/2,y:z.y+z.height/2});}await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:pts2});}
   for(let i=0;i<460;i++){try{r=await run(9);}catch(e){console.log("fourDownU state",JSON.stringify(await read()),"far",far,"fromJ3",fromJ3);throw e;}if(r.phase==="naruto-sw-down-u"){seen=true;frames.add(r.frame);if(r.steel)steel.add(r.frame);shine||=r.shine==="#f81020";
    if(!released){released=true;if(far||fromJ3){await p.keyboard.up("s");await p.keyboard.up("u");}else await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});}}
    for(const h of r.contacts)if(h.tick>tick&&h.attacker==="p1")hits.set(h.tick,h);if(r.vpose==="bisha-fly")fly.add(r.vframe);
    if(seen&&r.phase==="naruto-sw-move"&&r.vpose==="idle")break;
   }
   const pcm=await p.evaluate(n=>window.bleachSound.slice(n).map(z=>z[0]),cues),rows=[...hits.values()].map(h=>[h.frame,h.hitType,h.hpAfter]),expected=far?0:fromJ3?100:110;
   assert(seen&&released&&shine&&r.phase==="naruto-sw-move"&&r.frame===1&&r.sym===1858&&[404,409,410,411,421,425].every(n=>frames.has(n))&&steel.size===7,JSON.stringify({r,frames:[...frames],steel:[...steel],shine,rows,pcm}));
   assert.equal(r.vhp,before-expected,JSON.stringify({rows,pcm,r}));assert(Math.abs(r.qi-qi-10-expected*.17)<1e-6);assert.equal(pcm.filter(n=>n===11291).length,1);
   const ownRows=rows.filter(h=>h[0]>=403&&h[0]<=425);assert.equal(ownRows.length,far||fromJ3?0:1);if(!far&&!fromJ3)assert(ownRows[0][0]>=409&&ownRows[0][0]<=418&&ownRows[0][1]===5&&fly.size>=4);
   return {before,after:r.vhp,qi:r.qi,frames:[...frames],steel:[...steel],shine,rows,pcm,fly:[...fly]};};
  const retreat=r.vx>r.x?"a":"d";await p.keyboard.down(retreat);for(let i=0;i<300&&Math.abs(r.vx-r.x)<260;i++)r=await run(17);await p.keyboard.up(retreat);r=await run(68);assert(Math.abs(r.vx-r.x)>220,JSON.stringify(r));const far=await cast(true);await approach();const near=await cast(false);await approach();const derived=await cast(false,true);
  console.log(JSON.stringify({actor:1858,id:r.id,far,near,derived}));return;
 }
 if(ko){await trialFourTailKo(p,{read,run,approach},ko===4?4:ko===3?3:1);return;}
 if(hurt){
  await approach();const life=r.hp,qi=r.qi,vhp=r.vhp,vqi=r.vqi,frames=new Set(),gaps=new Set();let h;
  await p.evaluate(()=>window.fourCpu=true);for(let i=0;i<350;i++){r=await run(9);h??=r.contacts.find(v=>v.sourceAction==="naruto-four-tail-hurt");
   if(r.phase==="naruto-sw-hurt"){frames.add(r.frame);gaps.add(r.gap);if(r.gap)assert(!r.allow);}
   if(h&&r.phase==="naruto-sw-move"&&r.allow)break;}
  await p.evaluate(()=>window.fourCpu=false);
  assert(h&&r.sym===1858&&r.id==="naruto"&&r.frame===1&&r.phase==="naruto-sw-move"&&frames.has(940)&&frames.has(947)&&gaps.has(4)&&gaps.has(0),JSON.stringify({r,frames:[...frames],gaps:[...gaps],h}));
  assert.equal(h.hitType,2);assert.equal(r.hp,life-20);assert.equal(r.vhp,vhp);assert.equal(r.qi,qi+1.6);assert.equal(r.vqi,vqi+3.4);
  console.log(JSON.stringify({form:r.sym,id:r.id,hp:[life,r.hp],type:h.hitType,frames:[...frames],gaps:[...gaps],ownQi:r.qi,otherQi:r.vqi}));return;
 }
 if(chain||fourth){
  const combo=async far=>{const before=r.vhp,qi=r.qi,tick=r.tick,cues=await p.evaluate(()=>window.bleachSound.length),frames=new Set(),hits=new Map(),speeds=new Map(),clones=new Set(),ys=[];let released=false;
   await p.keyboard.down("j");for(let i=0;i<450;i++){r=await run(8);
    if(r.phase==="naruto-sw-j"){frames.add(r.frame);if([132,152,173,200].includes(r.frame))speeds.set(r.frame,Math.max(speeds.get(r.frame)??0,r.vec*r.dir));
     if(!released&&r.frame>=(fourth?202:173)){released=true;await p.keyboard.up("j");}}
    for(const h of r.contacts)if(h.tick>tick&&h.attacker==="p1")hits.set(h.tick,h);if(fourth){for(const v of r.clones??[])clones.add([v.symbol,v.frame,v.x,v.y].join(":"));if(r.vair)ys.push([r.vvy,r.vyPos]);}
    if(released&&r.phase==="naruto-sw-move"&&r.vpose==="idle"&&r.frame===1)break;
   }await p.keyboard.up("j");const pcm=await p.evaluate(n=>window.bleachSound.slice(n).map(z=>z[0]),cues),data={before,after:r.vhp,qi:r.qi,frames:[...frames],hits:[...hits.values()].map(h=>[h.frame,h.hitType,h.hpAfter]),speeds:[...speeds],pcm,clones:[...clones],ys};
   assert(released&&r.phase==="naruto-sw-move"&&r.frame===1&&r.sym===1858&&(fourth?[155,174,202,208,222,233]:[155,174,191]).every(n=>frames.has(n)),JSON.stringify({r,data}));
   assert.deepEqual([...speeds].slice(0,3),[[132,3],[152,5],[173,13]]);assert(pcm.filter(n=>n===8064).length>=2,JSON.stringify(data));assert.equal(pcm.filter(n=>n===8261).length,1,JSON.stringify(data));
   assert.equal(r.vhp,before-(far?0:100)-(fourth?80:0),JSON.stringify(data));assert(Math.abs(r.qi-qi-(far?0:17)-(fourth?10.4:0))<1e-7);assert.equal(hits.size,(far?0:3)+(fourth?1:0));
   if(fourth){assert(pcm.includes(9216)&&data.clones.length>5&&data.ys.some(v=>v[0]<=-12.5),JSON.stringify(data));const hand=[...hits.values()].at(-1);assert.equal(hand.cloneSymbol,1460);assert(hand.frame<=3&&hand.hitType===6);const positions=new Set(data.clones.map(v=>v.split(":").slice(2).join(":")));assert.equal(positions.size,1);}return data;};
  await p.keyboard.down("a");r=await run(380);await p.keyboard.up("a");r=await run(120);const far=await combo(true);await approach();const near=await combo(false);
  console.log(JSON.stringify({actor:1858,id:r.id,far,near}));return;
 }
 if(firstJ){
  const strike=async far=>{const cues=await p.evaluate(()=>window.bleachSound.length),before=r.vhp,tick=r.tick,qi=r.qi,frames=new Set(),hits=new Map(),speeds=[];
   await p.keyboard.down("j");await p.clock.runFor(17);await p.keyboard.up("j");
   for(let i=0;i<130;i++){r=await run(9);if(r.phase==="naruto-sw-j"){frames.add(r.frame);if(r.frame===132)speeds.push(r.vec*r.dir);}
    for(const h of r.contacts)if(h.tick>tick&&h.attacker==="p1")hits.set(h.tick,h);
    if(frames.size&&r.phase==="naruto-sw-move"&&r.frame===1&&r.vpose==="idle")break;}
   const pcm=await p.evaluate(n=>window.bleachSound.slice(n).map(z=>z[0]),cues);assert(frames.has(132)&&frames.has(143)&&speeds.includes(3)&&r.sym===1858&&r.frame===1&&r.id==="naruto"&&pcm.filter(n=>n===8064).length===1,JSON.stringify({r,frames:[...frames],speeds,pcm}));
   assert.equal(r.vhp,before-(far?0:25));assert.equal(r.qi,qi+(far?0:4.25));assert.equal(hits.size,far?0:1);
   if(!far){const h=[...hits.values()][0];assert(h.frame>=132&&h.frame<=135&&h.hitType===1);}
   return {before,after:r.vhp,qi:r.qi,frames:[...frames],hits:[...hits.values()].map(h=>[h.frame,h.hitType,h.hpAfter]),pcm};};
  const far=await strike(true);await approach();const near=await strike(false);
  console.log(JSON.stringify({actor:1858,id:r.id,far,near}));
 }
}
