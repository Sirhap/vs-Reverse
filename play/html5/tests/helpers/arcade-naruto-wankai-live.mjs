import assert from "node:assert/strict";
export async function trialNarutoWankai(p,jProof=false){
 const read=()=>p.evaluate(()=>{const g=window.bvnStockBleachFirstIntro.ground,a=g.p1,v=g.p2;
  return {reason:g.reason,tick:g.tick,id:a.id,frame:a.frame,phase:a.active,sym:a.actorSymbol,pose:a.pose,cue:a.bishaState?.cue,cut:a.bishaState?.casterOnly,shake:a.bishaState?.shake,
   hp:a.hp,hpMax:a.hpMax,qi:a.qi,y:a.y,x:a.x,vx:v.x,vframe:v.frame,vhp:v.hp,vpose:v.pose,shots:g.shots.length,face:g.bisha.face,shine:g.bisha.shine?.color,vec:a.vecX,heavy:a.heavy,contacts:g.contacts.slice(-3)};});
 const run=async ms=>{await p.clock.runFor(ms);const r=await read();assert(!r.reason,JSON.stringify(r));return r;};
 let r=await read();await p.keyboard.down("s");await p.keyboard.down("u");
 for(let i=0;i<450&&r.qi<300;i++)r=await run(180);assert.equal(r.qi,300);await p.keyboard.up("s");await p.keyboard.up("u");
 for(let i=0;i<400&&(r.pose!=="idle"||r.vpose!=="idle"||r.shots);i++)r=await run(24);
 const initial=r;assert.equal(r.pose,"idle");const startAudio=await p.evaluate(()=>window.bleachSound.length),cdp=await p.context().newCDPSession(p),pts=[];
 for(const [i,key] of ["KeyJ","KeyK"].entries()){const b=await p.locator('#local-duel-controls .p1 [data-key="'+key+'"]').boundingBox();assert(b);pts.push({id:i+1,x:b.x+b.width/2,y:b.y+b.height/2});}
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:pts});let held=true,shone=false,face=false;const frozen=new Set(),symbols=new Set();
 for(let i=0;i<630;i++){r=await run(17);
  if(r.phase==="naruto-wankai"){if(held){await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});held=false;}
   symbols.add(r.sym);if(r.cut)frozen.add([r.tick,r.vx,r.vframe,r.vhp].join(":"));shone||=r.shine==="#ffff00";face||=r.face>=2;
   assert(r.id==="naruto"&&r.qi===0&&r.hp===initial.hp);}
  if(r.phase==="naruto-yw-move")break;
 }
 assert(!held&&symbols.has(737)&&symbols.has(1302)&&r.phase==="naruto-yw-move"&&r.id==="naruto"&&r.hp===initial.hp&&r.hpMax===initial.hpMax&&r.frame===1&&r.heavy===4&&frozen.size===1&&face&&shone,JSON.stringify({r,symbols:[...symbols],frozen:[...frozen],face,shone}));
 const stepStart=await p.evaluate(()=>window.bleachSound.length);await p.keyboard.down("a");let walking=await run(450);await p.keyboard.up("a");r=await run(68);
 assert(walking.phase==="naruto-yw-move"&&walking.pose==="walk"&&walking.vec===-10&&r.x<initial.x&&r.frame===1);
 const steps=await p.evaluate(n=>window.bleachSound.slice(n).map(v=>v[0]),stepStart);assert(steps.filter(n=>[16128,13824].includes(n)).length>=2);
 const evidence=await p.evaluate(n=>({samples:window.bleachSound.slice(n).map(v=>v[0]),art:window.wankaiDraw}),startAudio);
 assert([29952,85114,185321].every(v=>evidence.samples.includes(v)));assert(evidence.art.cast>240&&evidence.art.form>1);
 console.log(JSON.stringify({symbols:[...symbols],freeze:[...frozen],hp:r.hp,id:r.id,walk:walking.vec,steps,face,shone,...evidence}));
 if(!jProof)return;
 const controls=async key=>{await p.keyboard.down(key);const out=await run(17);await p.keyboard.up(key);return out;};
 const punch=async()=>{let row=await controls("j"),frames=new Set();for(let i=0;i<62;i++){if(row.phase==="naruto-yw-j")frames.add(row.frame);if(row.phase==="naruto-yw-move"&&frames.size)break;row=await run(17);}
  assert(frames.has(134)&&frames.has(135)&&row.id==="naruto"&&row.phase==="naruto-yw-move");return row;};
 const before=r.vhp;let far=await punch();assert.equal(far.vhp,before);assert.equal(far.qi,0);
 await p.keyboard.down("d");for(let i=0;i<235;i++){r=await run(17);if(r.vx-r.x<=32)break;}await p.keyboard.up("d");r=await run(34);
 const near=await punch();assert.equal(near.vhp,before-20,JSON.stringify(near));assert(Math.abs(near.qi-3.4)<1e-10);
 const hits=near.contacts.filter(h=>h.attacker==="p1"&&h.hitType===1&&h.hpAfter===before-20);assert.equal(hits.length,1);assert([135,136].includes(hits[0].frame));
 console.log(JSON.stringify({selected:near.id,actor:near.sym,far:far.vhp,before,near:near.vhp,frame:hits[0].frame,qi:near.qi}));
}
