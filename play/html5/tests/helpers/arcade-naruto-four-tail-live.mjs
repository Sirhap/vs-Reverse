import assert from "node:assert/strict";
// Keep the ordinary round playing: all 600 qi for the two transformations
// comes from real attacks, not a test write to either fighter.
export async function trialNarutoFourTail(p,{read,run,cdp,pts}){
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
}
