import assert from 'node:assert/strict';
export async function exerciseItachiUpU({p,c,route}){
 const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
 async function wait(ok,label){for(let i=0;i<850;i++){const r=await read();if(ok(r))return r;await p.clock.runFor(22);}throw Error(label+' '+JSON.stringify(await read()));}
 const idle=()=>wait(r=>r.p1.pose==='idle'&&r.p2.pose==='idle'&&!r.itachiUpUShots?.length&&!r.itachiDownUClones?.length&&!r.itachiClones?.length&&!r.itachiShots?.length&&r.p1.hp===1000,'both recovered');
 const media=()=>p.evaluate(()=>itachiGroundObserved),cdp=await c.newCDPSession(p);
 const up=p.locator('#local-duel-controls [data-key="ArrowUp"]'),u=p.locator('#local-duel-controls [data-key="Numpad4"]');
 assert(await up.isVisible()&&await u.isVisible());
 async function start(touch){if(touch){const [a,b]=await Promise.all([up.boundingBox(),u.boundingBox()]);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a.x+a.width/2,y:a.y+a.height/2,id:1},{x:b.x+b.width/2,y:b.y+b.height/2,id:2}]});}else{await p.keyboard.down('ArrowUp');await p.keyboard.down('Numpad4');}}
 async function stop(touch){if(touch)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else{await p.keyboard.up('Numpad4');await p.keyboard.up('ArrowUp');}}
 const approach=async(dir,gap=55)=>{const key=dir>0?'ArrowRight':'ArrowLeft';await p.keyboard.down(key);await wait(r=>Math.abs(r.p2.x-r.p1.x)<=gap&&r.p2.facing===dir,'real approach');await p.keyboard.up(key);await idle();};
 async function cast(dir,touch,whiff=false,grant=null){
  const before=await idle(),baseline=await media();assert.equal(before.p2.facing,dir);let permission=null;
  if(grant==='k4'){
   await p.keyboard.down('Numpad1');await wait(r=>r.p2.frame>=208&&r.p2.frame<217,'original J4');await p.keyboard.up('Numpad1');
   permission=await wait(r=>r.p2.frame>=217&&r.p2.frame<220,'actual F217 grant');
  }else if(grant==='down-u'){
   await p.keyboard.down('ArrowDown');await p.keyboard.down('Numpad4');await wait(r=>r.p2.active==='itachi-down-u','original S+U');await p.keyboard.up('Numpad4');await p.keyboard.up('ArrowDown');
   permission=await wait(r=>r.p2.frame>=489&&r.p2.frame<492&&r.itachiDownUClones?.length===1,'actual S+U F489 grant');
  }
  await start(touch);const entry=await wait(r=>r.p2.active==='itachi-up-u','native W+U');await stop(touch);if(permission){assert(entry.tick-permission.tick<=2);assert.equal(entry.p2.itachiUpU.from,grant);}
  await wait(r=>r.itachiUpUShots?.length===1,'independent #178');await idle();
  const trace=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),before.tick),hits=trace.flatMap(r=>r.contacts).filter(h=>h.attacker==='p2'&&h.detachedSymbol===178);
  const shots=trace.flatMap(r=>r.itachiUpUShots??[]),m=await media(),pcm=m.pcm.slice(baseline.pcm.length),sources=[...new Set(trace.flatMap(r=>r.itachiChainFx?.effects?.map(e=>e.source)??[]))];
  const rootFrames=[...new Set(trace.filter(r=>r.p2.active==='itachi-up-u').map(r=>r.p2.frame))],art={root:m.upU-baseline.upU,shot:m.upUShot-baseline.upUShot};
  console.log(JSON.stringify({dir,touch,whiff,grant:permission?.p2.frame??null,before:[before.p1.x,before.p2.x],entry:[entry.p2.frame,entry.p2.itachiUpU.from],hits:hits.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hitType,h.hurtVelocity,h.sourceQi]),rootFrames,first:shots[0],last:shots.at(-1),frames:[...new Set(shots.map(q=>q.frame))],trajectory:shots.filter((q,i)=>i%5===0),art,pcm,sources,overlap:trace.some(r=>r.itachiDownUClones?.length&&r.itachiUpUShots?.length)}));
  assert(art.root>0&&art.shot>0&&rootFrames.includes(303)&&rootFrames.includes(323));if(touch)assert(m.upUTouch>baseline.upUTouch);
  assert(trace.some(r=>r.p2.frame===319&&r.p2.actionState===40));assert(shots.every(q=>q.facing===dir));assert(trace.every(r=>r.p2.qi===300&&r.p2.energy===100));
  assert.equal(pcm.filter(x=>x.join()==='11025,1,7200').length,grant==='k4'?2:1);assert.equal(pcm.filter(x=>x.join()==='11025,1,4130').length,grant==='k4'?3:1);
  if(grant==='down-u')assert(trace.some(r=>r.itachiDownUClones?.length&&r.itachiUpUShots?.length));
  if(whiff){assert.equal(hits.length,0);assert(shots.every(q=>q.phase==='flight'));assert.equal(shots.at(-1).ttl,1);assert(shots.some(q=>q.velocityY>0)&&shots.some(q=>q.velocity*dir<0));assert(!sources.includes(507));}
  else{assert.equal(hits.length,1);const h=hits[0];assert.equal(h.id,'zh3');assert.equal(h.hitType,6);assert.equal(h.hitVO.hurtType,0);assert.equal(h.hpAfter,940);assert([1,2].includes(h.sourceFrame));assert.deepEqual(h.hurtVelocity,{x:3*dir,y:-9});assert.equal(h.sourceQi.gain,6);assert(sources.includes(507));assert.equal(pcm.filter(x=>x.join()==='22050,1,9024').length,1);assert.deepEqual([...new Set(shots.filter(q=>q.phase==='hit').map(q=>q.frame))],[7,8,9,10]);}
 }
 if(route==='left'){await approach(-1);await cast(-1,false);}
 else if(route==='mirror'){
  await p.keyboard.down('d');await wait(r=>r.p1.x>=500&&r.p1.y===570,'central floor');await p.keyboard.up('d');await idle();
  await p.keyboard.down('ArrowLeft');await p.keyboard.down('Numpad2');await wait(r=>r.p2.y<530,'jump');await p.keyboard.up('Numpad2');await wait(r=>r.p1.x-r.p2.x>130,'cross');await p.keyboard.up('ArrowLeft');await idle();
  await approach(1);await cast(1,true);await p.keyboard.down('ArrowLeft');await wait(r=>r.p2.facing===-1&&r.p2.x<=340&&r.p1.x-r.p2.x>150,'far reverse');await p.keyboard.up('ArrowLeft');await idle();await cast(-1,false,true);
 }else if(route==='grants'){
  const faceAway=async()=>{await p.keyboard.down('ArrowRight');await wait(r=>r.p2.facing===1&&r.p2.pose==='walk'&&r.p2.x-r.p1.x>=155,'far target facing');await p.keyboard.up('ArrowRight');await idle();};
  await faceAway();await cast(1,false,true,'k4');await faceAway();await cast(1,false,true,'down-u');
  await faceAway();const before=await idle(),baseline=await media();
  await p.keyboard.down('Numpad1');await wait(r=>r.p2.frame>=181&&r.p2.frame<185,'original J3');await p.keyboard.up('Numpad1');
  const refused=await wait(r=>r.p2.frame>=185&&r.p2.frame<188,'J3 no original W+U permission');await start(false);await p.clock.runFor(44);await stop(false);await idle();
  const trace=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),before.tick);
  assert(!trace.some(r=>r.p2.active==='itachi-up-u'||r.itachiUpUShots?.length));assert(!(await media()).pcm.slice(baseline.pcm.length).some(x=>x.join()==='11025,1,7200'));
  console.log(JSON.stringify({refused:'J3-no-zhao3',frame:refused.p2.frame,roots:0,shots:0}));
 }else throw Error('unknown route');
}
