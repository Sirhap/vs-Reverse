import assert from "node:assert/strict";
export async function trialOneILive(p,{read,run},upper=false,maximum=false){
 let r=await read();
 assert.equal(r.qi,0);if(upper||maximum)await p.keyboard.down(upper?"w":"s");await p.keyboard.down("i");r=await run(80);await p.keyboard.up("i");if(upper||maximum)await p.keyboard.up(upper?"w":"s");assert.equal(r.phase,maximum?"naruto-yw-guard":"naruto-yw-move");assert.equal(r.qi,0);
 for(let n=0;n<100&&r.phase!=="naruto-yw-move";n++)r=await run(10);assert.equal(r.phase,"naruto-yw-move");
 // Original one-tail S+U earns 10 even on a whiff. Use the genuine input, not gauge assignment.
 const before=r.vhp;await p.keyboard.down("s");await p.keyboard.down("u");for(let n=0;n<900&&r.qi<(maximum?300:100);n++)r=await run(120);
 await p.keyboard.up("u");await p.keyboard.up("s");for(let n=0;n<240&&r.phase!=="naruto-yw-move";n++)r=await run(17);assert(maximum?r.qi===300:r.qi>=100);
 const key=r.vx>r.x?"d":"a";await p.keyboard.down(key);for(let n=0;n<370&&Math.abs(r.vx-r.x)>(maximum?140:upper?52:100);n++)r=await run(12);await p.keyboard.up(key);r=await run(34);
 const q=r.qi,hp=r.vhp,t=r.tick,audio=await p.evaluate(()=>window.bleachSound.length),hits=new Map(),freeze=new Set(),steels=new Set(),colors=new Set(),frames=new Set();let seen=false,face=false,finish=false;
 if(upper||maximum)await p.keyboard.down(upper?"w":"s");await p.keyboard.down("i");for(let n=0;n<1100;n++){r=await run(12);if(r.phase===(maximum?"naruto-yw-si":upper?"naruto-yw-wi":"naruto-yw-i")){
 if(!seen){await p.keyboard.up("i");if(upper||maximum)await p.keyboard.up(upper?"w":"s");seen=true;}frames.add(r.frame);if(r.steel)steels.add(r.frame);if(r.cut)freeze.add([r.vhp,r.vx,r.vframe,r.tick].join(":"));if(r.face>=2)face=true;if(r.shine)colors.add(r.shine);for(const v of (maximum?r.siShines:r.wiShines)??[])colors.add(v.color);}
 for(const h of r.contacts)if(h.tick>t&&h.attacker==="p1")hits.set(h.tick,h);
 if(seen&&r.phase==="naruto-yw-move"&&r.vpose==="idle"){finish=true;break;}
 }
 await p.keyboard.up("i");const pcm=await p.evaluate(i=>window.bleachSound.slice(i),audio),art=await p.evaluate(()=>window.wankaiDraw),hs=[...hits.values()],damage=hs.reduce((v,h)=>v+(h.hitType===4?30:130),0);
 console.log(JSON.stringify({before,hp,now:r.vhp,q,qi:r.qi,seen,finish,hs,pcm,art,colors:[...colors],freeze:[...freeze],steels:[...steels],frames:[...frames]}));
 if(maximum){
  assert(finish&&art.oneSI>35&&art.oneSIFace>4&&face&&freeze.size===1&&steels.size===40&&steels.has(707)&&steels.has(746)&&colors.has("#ffffff")&&colors.has("#650a0c"));
  assert(pcm.some(v=>v[0]===29952)&&pcm.some(v=>v[0]===12691)&&hs.length===1&&hs[0].hitType===5&&hs[0].frame>=711&&hs[0].frame<=726&&r.vhp===hp-500&&r.qi===0);return;
 }
 if(upper){
  assert(finish&&art.oneWI>25&&art.oneWIFace>2&&face&&freeze.size===1&&steels.size===20&&steels.has(610)&&steels.has(629)&&colors.has("#ffffff")&&colors.has("#600018"));
  assert(pcm.some(v=>v[0]===25808)&&hs.length===1&&hs[0].hitType===3&&hs[0].frame>=614&&hs[0].frame<=619&&r.vhp===hp-350&&r.qi===q-100);return;
 }
 assert(finish&&art.oneI>30&&art.oneIFace>2&&face&&freeze.size===1&&[523,524,525,526,527].every(f=>steels.has(f))&&steels.size===5&&colors.has("#0098f8")&&colors.has("#ffffff"));
 for(const n of [18432,9792,12691,24192])assert(pcm.some(v=>v[0]===n));
 assert.deepEqual(hs.map(h=>h.frame),[528,532,536,540,544,548,552,556,560,564]);
 assert(hs.length===10&&hs.at(-1).hitType===5&&hs.at(-1).frame>=564&&hs.at(-1).frame<=566&&hs.slice(0,-1).every(h=>h.hitType===4&&h.frame>=528&&h.frame<=563)&&r.vhp===hp-damage&&r.qi===q-100);
}
