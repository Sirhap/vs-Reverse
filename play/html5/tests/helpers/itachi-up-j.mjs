import {assertItachiFreeze} from "./itachi-freeze-proof.mjs";
import assert from 'node:assert/strict';
export async function exerciseItachiUpJ({p,c,route}){
 const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
 async function wait(ok,label){for(let i=0;i<420;i++){const r=await read();if(ok(r))return r;await p.clock.runFor(22);}throw Error(label+' '+JSON.stringify(await read()));}
 const idle=()=>wait(r=>r.p1.pose==='idle'&&r.p2.pose==='idle'&&!r.itachiUpUShots?.length&&!r.itachiDownUClones?.length&&!r.itachiClones?.length&&!r.itachiShots?.length&&r.p1.hp===1000,'both recovered');
 const media=()=>p.evaluate(()=>itachiGroundObserved),cdp=await c.newCDPSession(p);
 const up=p.locator('#local-duel-controls [data-key="ArrowUp"]'),u=p.locator('#local-duel-controls [data-key="Numpad1"]');
 assert(await up.isVisible()&&await u.isVisible());
 async function start(touch){if(touch){const [a,b]=await Promise.all([up.boundingBox(),u.boundingBox()]);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a.x+a.width/2,y:a.y+a.height/2,id:1},{x:b.x+b.width/2,y:b.y+b.height/2,id:2}]});}else{await p.keyboard.down('ArrowUp');await p.keyboard.down('Numpad1');}}
 async function stop(touch){if(touch)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else{await p.keyboard.up('Numpad1');await p.keyboard.up('ArrowUp');}}
 const approach=async(dir,gap=36)=>{const key=dir>0?'ArrowRight':'ArrowLeft';await p.keyboard.down(key);await wait(r=>Math.abs(r.p2.x-r.p1.x)<=gap&&r.p2.facing===dir,'real approach');await p.keyboard.up(key);await idle();};
 async function cast(dir,touch,whiff=false){
  const before=await idle(),base=await media();assert.equal(before.p2.facing,dir);
  console.log('before',before.p1.x,before.p1.facing,before.p2.x,before.p2.facing);
  await start(touch);await wait(r=>r.p2.active==='itachi-up-j','stance');await stop(touch);
  await wait(r=>r.p2.frame===416,'armed');
  if(!whiff){
   await p.keyboard.down('j');await wait(r=>r.p1.pose==='attack','Ichigo J');await p.keyboard.up('j');
  }
  await idle();
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),before.tick);
  const hits=rows.flatMap(r=>r.contacts),m=await media(),pcm=m.pcm.slice(base.pcm.length);
  const frames=[...new Set(rows.map(r=>r.p2.frame))],effects=[...new Set(rows.flatMap(r=>r.itachiChainFx.effects.map(e=>e.source)))];
  const stance=m.stance-base.stance,masks=m.masks-base.masks;
  const slow=rows.filter(r=>r.itachiSlow?.left>0),warp=rows.find(r=>r.p2.frame===457);
  console.log(JSON.stringify({dir,touch,whiff,frames,hits,stance,masks,effects,pcm,slow:slow.length,warp:warp&&[warp.p1.x,warp.p2.x,warp.p1.y,warp.p2.y]}));
  assert(rows.every(r=>r.p2.energy===100&&r.p2.qi===300&&r.p2.hp===before.p2.hp));
  const stamp=f=>rows.find(r=>r.p2.frame===f)?.p2.itachiUpJ;
  assert(stance&&stamp(413).state===11&&stamp(414).grant&&stamp(414).state===16);
  if(touch)assert(m.upJTouch-base.upJTouch>=2);
  for(const n of [12672,6086,16632,3544])assert.equal(pcm.filter(a=>a.join()==='11025,1,'+n).length,whiff&&n!==12672?0:1);
  if(whiff){
   assert(!hits.length&&!masks&&!slow.length&&rows.every(r=>r.p1.hp===1000));
   assert(stamp(436).grant&&!stamp(437).grant&&stamp(437).state===40&&frames.includes(439));
  }else{
   assert.deepEqual(hits.map(h=>[h.id,h.kind,h.hpAfter]),[['k1','counter',before.p2.hp],['kj2','hit',880]]);
   assert(hits[0].itachiGrantFrame>=414&&hits[0].itachiGrantFrame<=436);
   assert(hits[1].hitVO.isBreakDef&&hits[1].hitType===6&&hits[1].hurtVelocity.y===10&&hits[1].sourceFrame===462);
   assert(stamp(451).state===16&&!stamp(451).grant&&!stamp(451).body&&stamp(462).attack&&!stamp(465).attack);
   assert.equal(slow.length,60);assert(slow.every((r,i)=>r.itachiSlow.left===60-i&&r.itachiSlow.speedPlus===1/3));
   assert.equal(warp.p1.x,warp.p2.x);assert.equal(warp.p1.y,warp.p2.y);assert.equal(warp.p2.facing,dir);
   assertItachiFreeze(rows,[['kj2',6,24]]);
   assert(masks>=70&&frames.includes(472)&&[507,280,246].every(id=>effects.includes(id)));
  }
 }
 if(["early","open","close"].includes(route)){
  await approach(-1);
  const before=await idle(),base=await media();
  if(route==="close"){
   await start(false);await wait(r=>r.p2.frame===412||r.p2.frame===413,"stance");await stop(false);
   await wait(r=>r.p2.frame===432,"closing window");
   await p.keyboard.down("j");await wait(r=>r.p1.pose==="attack","Ichigo J");await p.keyboard.up("j");
  }else{
   await p.keyboard.down("j");await wait(r=>r.p1.frame===(route==="early"?130:129),"first J poll");
   await p.keyboard.up("j");await start(false);await wait(r=>r.p2.active==="itachi-up-j"||r.contacts.length,"enter");await stop(false);
  }
  await idle();
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),before.tick);
  const hits=rows.flatMap(r=>r.contacts),m=await media(),pcm=m.pcm.slice(base.pcm.length).map(a=>a[2]);
  const frames=[...new Set(rows.map(r=>r.p2.frame))];
  console.log(JSON.stringify({route,hits,frames,pcm}));
  if(route==="early"){
   assert.deepEqual(hits.map(h=>[h.kind,h.hpAfter]),[["hit",960]]);
   assert(frames.includes(412)&&frames.includes(968)&&!frames.includes(451)&&m.masks===base.masks);
   assert(!pcm.some(n=>[12672,6086,16632,3544].includes(n)));
  }else{
   assert.deepEqual(hits.map(h=>[h.kind,h.hpAfter]),[["counter",1000],["hit",880]]);
   assert.equal(hits[0].itachiGrantFrame,route==="open"?414:436);
   assert(m.masks>base.masks&&frames.includes(451));
   for(const n of [12672,6086,16632,3544])assert.equal(pcm.filter(x=>x===n).length,1,"PCM "+n);
  }
 }else if(route==='late'){
  await approach(-1);
  const before=await idle(),base=await media();
  await start(false);await wait(r=>r.p2.active==='itachi-up-j','stance');await stop(false);
  await wait(r=>r.p2.frame===434,'late poll');
  await p.keyboard.down('j');await wait(r=>r.p1.pose==='attack','late Ichigo J');await p.keyboard.up('j');
  await idle();
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),before.tick);
  const hits=rows.flatMap(r=>r.contacts),frames=[...new Set(rows.map(r=>r.p2.frame))],m=await media();
  console.log(JSON.stringify({frames,hits,pcm:m.pcm.slice(base.pcm.length)}));
  assert(rows.some(r=>r.p2.frame===437&&r.p2.itachiUpJ?.state===40&&!r.p2.itachiUpJ.grant));
  assert.deepEqual(hits.map(h=>[h.id,h.kind,h.hpBefore,h.hpAfter]),[['k1','hit',before.p2.hp,before.p2.hp-40]]);
  assert(frames.includes(968)&&!frames.includes(451)&&m.masks===base.masks&&rows.every(r=>!r.itachiSlow?.left));
  assert(!m.pcm.slice(base.pcm.length).some(a=>[6086,16632,3544].includes(a[2])));
 }else if(route==='left'){await cast(-1,false,true);await approach(-1);await cast(-1,false);}
 else if(route==='mirror'){
  await p.keyboard.down('d');await wait(r=>r.p1.x>=500&&r.p1.y===570,'central floor');await p.keyboard.up('d');await idle();
  await p.keyboard.down('ArrowLeft');await p.keyboard.down('Numpad2');await wait(r=>r.p2.y<530,'jump');await p.keyboard.up('Numpad2');await wait(r=>r.p1.x-r.p2.x>130,'cross');await p.keyboard.up('ArrowLeft');await idle();
  await p.keyboard.down('a');await wait(r=>r.p1.facing===-1,'turn toward');await p.keyboard.up('a');await idle();
  await approach(1);await cast(1,true);
 }else throw Error('unknown route');
}
