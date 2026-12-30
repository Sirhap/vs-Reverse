import assert from 'node:assert/strict';
export async function exerciseItachiDownJ({p,c,route}){
 const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
 async function wait(ok,label){for(let i=0;i<700;i++){const r=await read();if(ok(r))return r;await p.clock.runFor(22);}throw Error(label+' '+JSON.stringify(await read()));}
 const idle=()=>wait(r=>r.p1.pose==='idle'&&r.p2.pose==='idle'&&!r.itachiClones?.length&&!r.itachiShots?.length&&r.p1.hp===1000,'both recovered');
 const media=()=>p.evaluate(()=>itachiGroundObserved),cdp=await c.newCDPSession(p);
 const down=p.locator('#local-duel-controls [data-key="ArrowDown"]'),j=p.locator('#local-duel-controls [data-key="Numpad1"]');
 assert(await down.isVisible()&&await j.isVisible());
 async function start(touch){if(touch){const [a,b]=await Promise.all([down.boundingBox(),j.boundingBox()]);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a.x+a.width/2,y:a.y+a.height/2,id:1},{x:b.x+b.width/2,y:b.y+b.height/2,id:2}]});}else{await p.keyboard.down('ArrowDown');await p.keyboard.down('Numpad1');}}
 async function stop(touch){if(touch)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else{await p.keyboard.up('Numpad1');await p.keyboard.up('ArrowDown');}}
 const approach=async(dir,gap=90)=>{const key=dir>0?'ArrowRight':'ArrowLeft';await p.keyboard.down(key);await wait(r=>Math.abs(r.p2.x-r.p1.x)<=gap&&r.p2.facing===dir,'real approach');await p.keyboard.up(key);await idle();};
 async function cast(dir,touch,whiff=false,grant=null){
  const before=await idle(),baseline=await media();let grantReceipt=null;
  if(grant){const [lo,hi]=grant;await p.keyboard.down('Numpad1');await wait(r=>r.p2.frame>=lo&&r.p2.frame<hi,'source J before grant');await p.keyboard.up('Numpad1');grantReceipt=await wait(r=>r.p2.frame>=hi&&r.p2.frame<hi+3,'exact source grant');}
  await start(touch);const entry=await wait(r=>r.p2.active==='itachi-down-j','native S+J');await stop(touch);
  if(grantReceipt){assert(entry.tick-grantReceipt.tick<=2);assert.equal(entry.p2.itachiDownJ.from,grant[2]);}
  await wait(r=>r.itachiClones?.length===1,'independent #169');await idle();
  const trace=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),before.tick),hits=trace.flatMap(r=>r.contacts).filter(h=>h.attacker==='p2');
  const clones=trace.flatMap(r=>r.itachiClones??[]),m=await media(),pcm=m.pcm.slice(baseline.pcm.length),sources=[...new Set(trace.flatMap(r=>r.itachiChainFx?.effects?.map(e=>e.source)??[]))];
  const bodyFrames=[...new Set(trace.filter(r=>r.p2.active==='itachi-down-j').map(r=>r.p2.frame))];
  const art={root:m.downJ-baseline.downJ,clone:m.clone-baseline.clone,rotated:m.cloneRotated-baseline.cloneRotated,dim:m.cloneDim-baseline.cloneDim,black:m.cloneBlack-baseline.cloneBlack,fire:m.cloneFire-baseline.cloneFire};
  const witness={dir,touch,whiff,grant:grantReceipt?.p2.frame??null,entry:[entry.p2.frame,entry.p2.itachiDownJ.from],hits:hits.map(h=>[h.id,h.detachedSymbol,h.sourceFrame,h.hpBefore,h.hpAfter,h.hitType,h.hurtVelocity,h.sourceQi]),bodyFrames,first:clones[0],last:clones.at(-1),trigger:clones.find(q=>q.phase==='hit'),cloneFrames:[...new Set(clones.map(q=>q.frame))],contactWindow:trace.filter(r=>r.itachiClones?.some(q=>q.frame>=52&&q.frame<=54)).map(r=>({tick:r.tick,world:r.world,ran:r.worldRan,p1:[r.p1.x,r.p1.y,r.p1.frame,r.p1.cachedBodyFrame,r.p1.canBeHit,r.p1.isAllowBeHit,r.p1.hitGap],clone:r.itachiClones.filter(q=>q.frame>=52&&q.frame<=54)})),art,pcm,sources,resources:[...new Set(trace.map(r=>[r.p1.qi,r.p2.qi,r.p1.energy,r.p2.energy].join()))]};console.log(JSON.stringify(witness));
  assert(art.root>0&&art.clone>0&&art.black>0);if(touch)assert(m.cloneTouch>baseline.cloneTouch);assert(bodyFrames.includes(248)&&bodyFrames.includes(252)&&bodyFrames.includes(267));
  assert(trace.some(r=>r.p2.frame===257&&r.p2.actionState===40));assert(clones.some(q=>q.frame===3&&q.vecX===3*dir));
  assert(trace.every(r=>r.p2.qi===300&&r.p2.energy===100));assert(clones.every(q=>q.facing===dir&&q.y===570));
  assert.equal(pcm.filter(x=>x.join()==='11025,1,12701').length,1);assert.equal(pcm.filter(x=>x.join()==='11025,2,16632').length,1);
  const detached=hits.filter(h=>h.detachedSymbol===169);
  if(whiff){assert.equal(detached.length,0);assert(clones.every(q=>q.phase==='travel'));assert.equal(clones.at(-1).frame,50);assert.equal(art.rotated,0);assert(art.dim>0);assert(!sources.includes(825)&&!pcm.some(x=>x[2]===51350));}
  else{assert.equal(detached.length,1);const [h]=detached;assert.equal(h.id,'kj1');assert.equal(h.hitType,7);assert.equal(h.hitVO.hurtType,1);assert.equal(h.hpAfter,870);assert([53,54].includes(h.sourceFrame));assert.deepEqual(h.hurtVelocity,{x:10*dir,y:-8});assert(Math.abs(h.sourceQi.gain-16.9)<1e-9);assert(art.rotated>0&&art.fire>0);assert(sources.includes(825)&&sources.includes(543)&&sources.includes(261));assert.equal(pcm.filter(x=>x.join()==='22050,1,51350').length,1);assert(clones.some(q=>q.triggerFrame>=3&&q.triggerFrame<=48));assert.equal(clones.at(-1).frame,65);assert.equal(trace.filter(r=>!r.worldRan&&r.itachiClones?.some(q=>q.frame===h.sourceFrame)).length,23);}
 }
 if(route==='left'){await approach(-1);await cast(-1,false);}
 else if(route==='mirror'){
  await p.keyboard.down('d');await wait(r=>r.p1.x>=500&&r.p1.y===570,'central floor');await p.keyboard.up('d');await idle();
  await p.keyboard.down('ArrowLeft');await p.keyboard.down('Numpad2');await wait(r=>r.p2.y<530,'jump');await p.keyboard.up('Numpad2');await wait(r=>r.p1.x-r.p2.x>130,'cross');await p.keyboard.up('ArrowLeft');await idle();
  await approach(1);await cast(1,true);await p.keyboard.down('ArrowLeft');await wait(r=>r.p2.facing===-1&&r.p2.pose==='walk','reverse');await p.keyboard.up('ArrowLeft');await idle();await cast(-1,false,true);
 }else if(route==='grants'){
  for(const g of [[137,144,'k1'],[155,161,'k2'],[175,185,'k3']]){await p.keyboard.down('ArrowRight');await wait(r=>r.p2.facing===1&&r.p2.pose==='walk','face away for grant');await p.keyboard.up('ArrowRight');await idle();await cast(1,false,true,g);}
 }else throw Error('unknown route');
}
