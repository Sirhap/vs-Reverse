import assert from 'node:assert/strict';
import {assertItachiFreeze} from './itachi-freeze-proof.mjs';
export async function exerciseItachiDownU({p,c,route}){
 const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
 async function wait(ok,label){for(let i=0;i<700;i++){const r=await read();if(ok(r))return r;await p.clock.runFor(22);}throw Error(label+' '+JSON.stringify(await read()));}
 const idle=()=>wait(r=>r.p1.pose==='idle'&&r.p2.pose==='idle'&&!r.itachiDownUClones?.length&&!r.itachiClones?.length&&!r.itachiShots?.length&&r.p1.hp===1000,'both recovered');
 const media=()=>p.evaluate(()=>itachiGroundObserved),cdp=await c.newCDPSession(p);
 const down=p.locator('#local-duel-controls [data-key="ArrowDown"]'),u=p.locator('#local-duel-controls [data-key="Numpad4"]');
 assert(await down.isVisible()&&await u.isVisible());
 async function start(touch){if(touch){const [a,b]=await Promise.all([down.boundingBox(),u.boundingBox()]);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a.x+a.width/2,y:a.y+a.height/2,id:1},{x:b.x+b.width/2,y:b.y+b.height/2,id:2}]});}else{await p.keyboard.down('ArrowDown');await p.keyboard.down('Numpad4');}}
 async function stop(touch){if(touch)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else{await p.keyboard.up('Numpad4');await p.keyboard.up('ArrowDown');}}
 const approach=async(dir,gap=90)=>{const key=dir>0?'ArrowRight':'ArrowLeft';await p.keyboard.down(key);await wait(r=>Math.abs(r.p2.x-r.p1.x)<=gap&&r.p2.facing===dir,'real approach');await p.keyboard.up(key);await idle();};
 async function cast(dir,touch,whiff=false,grant=null){
  const before=await idle(),baseline=await media();let grantReceipt=null;
  if(grant){const [lo,hi]=grant;await p.keyboard.down('Numpad1');await wait(r=>r.p2.frame>=lo&&r.p2.frame<hi,'source J before grant');await p.keyboard.up('Numpad1');grantReceipt=await wait(r=>r.p2.frame>=hi&&r.p2.frame<hi+3,'exact source grant');}
  await start(touch);const entry=await wait(r=>r.p2.active==='itachi-down-u','native S+U');await stop(touch);
  if(grantReceipt){assert(entry.tick-grantReceipt.tick<=2);assert.equal(entry.p2.itachiDownU.from,grant[2]);}
  await wait(r=>r.itachiDownUClones?.length===1,'independent #285');await idle();
  const trace=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),before.tick),hits=trace.flatMap(r=>r.contacts).filter(h=>h.attacker==='p2'&&h.detachedSymbol===285);
  const clones=trace.flatMap(r=>r.itachiDownUClones??[]),m=await media(),pcm=m.pcm.slice(baseline.pcm.length),sources=[...new Set(trace.flatMap(r=>r.itachiChainFx?.effects?.map(e=>e.source)??[]))];
  const bodyFrames=[...new Set(trace.filter(r=>r.p2.active==='itachi-down-u').map(r=>r.p2.frame))];
  const art={root:m.downU-baseline.downU,rootTint:m.downUTint-baseline.downUTint,clone:m.cloneU-baseline.cloneU,flips:m.cloneUFlip-baseline.cloneUFlip,tint:m.cloneUTint-baseline.cloneUTint,black:m.cloneBlack-baseline.cloneBlack,slash:m.fx.slice(baseline.fx.length).filter(x=>x.join()==="116,605").length};
  const windows=trace.filter(r=>r.worldRan&&r.itachiDownUClones?.some(q=>[26,27,28,29,30,38,39].includes(q.frame))).map(r=>({tick:r.tick,p1:[r.p1.x,r.p1.y,r.p1.hp,r.p1.frame,r.p1.cachedBodyFrame,r.p1.canBeHit,r.p1.hitGap],clone:r.itachiDownUClones[0]}));
  console.log(JSON.stringify({dir,touch,whiff,grant:grantReceipt?.p2.frame??null,before:[before.p1.x,before.p2.x],entry:[entry.p2.frame,entry.p2.itachiDownU.from],hits:hits.map(h=>[h.id,h.detachedSymbol,h.sourceFrame,h.hpBefore,h.hpAfter,h.hitType,h.hurtVelocity,h.sourceQi]),bodyFrames,first:clones[0],last:clones.at(-1),trigger:clones.find(q=>q.phase==='hit'),cloneFrames:[...new Set(clones.map(q=>q.frame))],art,pcm,sources,windows}));
  assert(art.root>0&&art.rootTint>0&&art.clone>0&&art.black>0);if(touch)assert(m.cloneUTouch>baseline.cloneUTouch);assert(bodyFrames.includes(479)&&bodyFrames.includes(480)&&bodyFrames.includes(504));
  assert(trace.some(r=>r.p2.frame===496&&r.p2.actionState===40));assert(clones.some(q=>q.frame===3&&q.vecX===15*dir));assert(clones.every(q=>q.facing===dir));
  assert(trace.every(r=>r.p2.qi===300&&r.p2.energy===100));assert.equal(pcm.filter(x=>x.join()==='11025,1,10656').length,1);
  if(whiff){assert.equal(hits.length,0);assert(clones.every(q=>q.phase==='travel'));assert.equal(clones.at(-1).frame,24);assert(!pcm.some(x=>[5775,6048].includes(x[2])));assert.equal(pcm.filter(x=>x.join()==="11025,1,4130").length,grant?.[2]==="k3"?1:0);assert(art.tint>0);}
  else{
   assert.deepEqual(hits.map(h=>[h.id,h.hpBefore,h.hpAfter,h.hitType,h.hitVO.hurtType]),[['zh2',1000,970,1,0],['zh21',970,920,3,0]]);
   assert([28,29,30].includes(hits[0].sourceFrame)&&[38,39].includes(hits[1].sourceFrame));
   assert.deepEqual(hits.map(h=>h.hurtVelocity),[{x:3*dir,y:-11},{x:2*dir,y:-8}]);assertItachiFreeze(trace,[['zh2',1,3],['zh21',3,24]]);assert(Math.abs(hits[0].sourceQi.gain-3.9)<1e-9);assert.equal(hits[1].sourceQi.gain,6.5);
   assert(clones.some(q=>q.triggerFrame>=3&&q.triggerFrame<=22));assert.equal(clones.at(-1).frame,46);assert(art.flips>0&&art.tint>0&&art.slash>0&&sources.includes(651));assert.equal(pcm.filter(x=>x.join()==="22050,1,7423").length,1);
   for(const [n,count] of [[5775,1],[6048,1],[4130,2]])assert.equal(pcm.filter(x=>x.join()==='11025,1,'+n).length,count);
  }
 }
 if(route==='left'){await approach(-1);await cast(-1,false);}
 else if(route==='mirror'){
  await p.keyboard.down('d');await wait(r=>r.p1.x>=500&&r.p1.y===570,'central floor');await p.keyboard.up('d');await idle();
  await p.keyboard.down('ArrowLeft');await p.keyboard.down('Numpad2');await wait(r=>r.p2.y<530,'jump');await p.keyboard.up('Numpad2');await wait(r=>r.p1.x-r.p2.x>130,'cross');await p.keyboard.up('ArrowLeft');await idle();
  await approach(1);await cast(1,true);await p.keyboard.down('ArrowLeft');await wait(r=>r.p2.facing===-1&&r.p2.pose==='walk','reverse');await p.keyboard.up('ArrowLeft');await idle();await cast(-1,false,true);
 }else if(route==='grants'){
  const faceAway=async()=>{await p.keyboard.down('ArrowRight');await wait(r=>r.p2.facing===1&&r.p2.pose==='walk','face away for grant');await p.keyboard.up('ArrowRight');await idle();};
  for(const g of [[137,144,'k1'],[175,185,'k3']]){await faceAway();await cast(1,false,true,g);}
  for(const [label,frame] of [['early-k1',137],['k2-no-zhao2',161]]){
   await faceAway();const before=await idle(),baseline=await media();
   await p.keyboard.down('Numpad1');const opposed=await wait(r=>r.p2.frame>=frame&&r.p2.frame<=frame+1,'actual '+label);await p.keyboard.up('Numpad1');
   await start(false);await p.clock.runFor(44);await stop(false);await idle();
   const trace=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),before.tick);
   assert(!trace.some(r=>r.p2.active==='itachi-down-u'||r.itachiDownUClones?.length));assert(!(await media()).pcm.slice(baseline.pcm.length).some(x=>x[2]===10656));
   console.log(JSON.stringify({refused:label,frame:opposed.p2.frame,roots:0,children:0}));
  }
  await p.keyboard.down('ArrowRight');const walk=await wait(r=>r.p2.pose==='walk'&&r.p2.facing===1,'actual walking');
  await p.keyboard.down('ArrowDown');await p.keyboard.down('Numpad4');await p.clock.runFor(44);await p.keyboard.up('Numpad4');await p.keyboard.up('ArrowDown');await p.keyboard.up('ArrowRight');await idle();
  const trace=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),walk.tick);
  assert(!trace.some(r=>r.p2.active==='itachi-down-u'||r.itachiDownUClones?.length));console.log(JSON.stringify({refused:'walking-held-direction',frame:walk.p2.frame,roots:0,children:0}));
 }
 else throw Error('unknown route');
}
