import {trialFourTailKo} from "./arcade-naruto-four-tail-ko-live.mjs";
import assert from "node:assert/strict";
// Keep the ordinary round playing: all 600 qi for the two transformations
// comes from real attacks, not a test write to either fighter.
export async function trialNarutoFourTail(p,{read,run,cdp,pts},firstJ=false,hurt=false,chain=false,fourth=false,ko=false){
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
