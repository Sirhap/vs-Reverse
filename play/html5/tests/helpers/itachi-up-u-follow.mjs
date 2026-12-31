import {assertItachiFreeze} from "./itachi-freeze-proof.mjs";
import assert from 'node:assert/strict';
export async function exerciseItachiFollow({p,c,route}){
 const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
 async function wait(ok,label){for(let i=0;i<850;i++){const r=await read();if(ok(r))return r;await p.clock.runFor(22);}throw Error(label+' '+JSON.stringify(await read()));}
 const idle=()=>wait(r=>r.p1.pose==='idle'&&r.p2.pose==='idle'&&!r.itachiUpUShots?.length&&!r.itachiDownUClones?.length&&!r.itachiClones?.length&&!r.itachiShots?.length&&r.p1.hp===1000,'both recovered');
 const media=()=>p.evaluate(()=>itachiGroundObserved),cdp=await c.newCDPSession(p);
 const up=p.locator('#local-duel-controls [data-key="ArrowUp"]'),u=p.locator('#local-duel-controls [data-key="Numpad4"]');
 assert(await up.isVisible()&&await u.isVisible());
 async function start(touch){if(touch){const [a,b]=await Promise.all([up.boundingBox(),u.boundingBox()]);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a.x+a.width/2,y:a.y+a.height/2,id:1},{x:b.x+b.width/2,y:b.y+b.height/2,id:2}]});}else{await p.keyboard.down('ArrowUp');await p.keyboard.down('Numpad4');}}
 async function stop(touch){if(touch)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else{await p.keyboard.up('Numpad4');await p.keyboard.up('ArrowUp');}}
 const approach=async(dir,gap=55)=>{const key=dir>0?'ArrowRight':'ArrowLeft';await p.keyboard.down(key);await wait(r=>Math.abs(r.p2.x-r.p1.x)<=gap&&r.p2.facing===dir,'real approach');await p.keyboard.up(key);await idle();};
 async function cast(dir,touch,miss=false,early=false){
  const before=await idle(),base=await media();assert.equal(before.p2.facing,dir);
  await start(touch);await wait(r=>r.p2.active==='itachi-up-u','first');await stop(touch);
  const gate=await wait(r=>r.p2.frame===(early?306:310),'grant poll');
  await start(touch);
  if(early)await p.clock.runFor(26);
  else await wait(r=>r.p2.active==='itachi-up-u-follow','second');
  await stop(touch);await idle();
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),before.tick);
  const hits=rows.flatMap(r=>r.contacts).filter(h=>h.attacker==='p2'),m=await media();
  const pcm=m.pcm.slice(base.pcm.length),segments=m.segments.slice(base.segments.length);
  const follow=rows.filter(r=>r.p2.active==='itachi-up-u-follow'&&r.worldRan);
  const frames=[...new Set(rows.map(r=>r.p2.frame))],effects=[...new Set(rows.flatMap(r=>r.itachiChainFx.effects.map(e=>e.source)))];
  const root=m.follow-base.follow,fx=m.followFx-base.followFx,fall=rows.find(r=>r.p2.frame===56);
  const peak=Math.min(...rows.map(r=>r.p2.y));
  console.log(JSON.stringify({dir,touch,miss,early,gate:gate.p2.frame,frames,hits,root,fx,peak,worlds:follow.length,fall:fall?.p2.y,effects,pcm,segments}));
  assert(rows.every(r=>r.p2.energy===100&&r.p2.qi===300));
  if(early){
   assert(!follow.length&&!root&&!fx&&!segments.length&&frames.includes(323));
  }else{
   assert(root>0&&fx>0&&frames.includes(339)&&frames.includes(352));
   assert.equal(peak,482.25);assert([539.25,545.25].includes(fall.p2.y));assert(frames.includes(65));
   assert.equal(follow.length,fall.p2.y===539.25?44:45);
   assert.deepEqual(segments,[[0,6500/44100,58730/44100]]);
   assert.equal(pcm.filter(a=>a.join()==='11025,1,16416').length,1);
   assert.equal(pcm.filter(a=>a.join()==='11025,1,4130').length,2);
   if(touch)assert(m.upUTouch-base.upUTouch>=4);
  }
  if(miss){
   assert(!hits.length&&rows.every(r=>r.p1.hp===1000));
   if(!early)assert(follow.some(r=>r.itachiUpUShots.length));
  }else{
   assert.deepEqual(hits.map(h=>[h.id,h.hitType,h.hpAfter,h.hurtVelocity]),[['zh3',6,940,{x:dir*3,y:-9}],['zh32',7,880,{x:dir*10,y:10}]]);
   assert(hits[1].sourceFrame>=339&&hits[1].sourceFrame<=342&&hits[1].hitVO.hurtType===1&&hits[1].hitRect.width>0);
   assertItachiFreeze(rows,[['zh3',6,24],['zh32',7,24]]);
   assert([507,825,280,246].every(id=>effects.includes(id)));
   assert(rows.some(r=>r.p1.frame===814)&&m.cloneFire>base.cloneFire);
  }
 }
 if(route==='left'){await approach(-1);await cast(-1,false);}
 else if(route==='mirror'){
  await p.keyboard.down('d');await wait(r=>r.p1.x>=500&&r.p1.y===570,'central floor');await p.keyboard.up('d');await idle();
  await p.keyboard.down('ArrowLeft');await p.keyboard.down('Numpad2');await wait(r=>r.p2.y<530,'jump');await p.keyboard.up('Numpad2');await wait(r=>r.p1.x-r.p2.x>130,'cross');await p.keyboard.up('ArrowLeft');await idle();
  await approach(1);await cast(1,true);await p.keyboard.down('ArrowLeft');await wait(r=>r.p2.facing===-1&&r.p2.x<=340&&r.p1.x-r.p2.x>150,'far reverse');await p.keyboard.up('ArrowLeft');await idle();await cast(-1,false,true);

  await p.keyboard.down('ArrowLeft');await wait(r=>r.p2.pose==='walk'&&r.p2.facing===-1,'turn away');await p.keyboard.up('ArrowLeft');await cast(-1,false,true,true);
 }else throw Error('unknown route');
}
