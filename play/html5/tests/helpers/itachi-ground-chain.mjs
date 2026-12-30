import assert from 'node:assert/strict';
import {assertItachiFreeze} from './itachi-freeze-proof.mjs';
export async function exerciseItachiGroundChain({p,c}){
 const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
 async function wait(pred,label){for(let i=0;i<600;i++){const r=await read();if(pred(r))return r;await p.clock.runFor(22);}throw Error(label+' '+JSON.stringify(await read()));}
 const idle=()=>wait(r=>r.p1.pose==='idle'&&r.p2.pose==='idle'&&r.p1.hp===1000,'both recovered');
 const rows=from=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),from);
 const cdp=await c.newCDPSession(p),z=await p.locator('#local-duel-controls [data-key="Numpad1"]').boundingBox();assert(z);
 const press=()=>cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:z.x+z.width/2,y:z.y+z.height/2,id:1}]});
 const release=()=>cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 const approach=async dir=>{const key=dir>0?'ArrowRight':'ArrowLeft';await p.keyboard.down(key);await wait(r=>Math.abs(r.p2.x-r.p1.x)<30&&r.p2.facing===dir,'true melee');await p.keyboard.up(key);await idle();};
 async function chain(dir,touch,whiff=false){
  const before=await idle(),start=before.tick,observed=await p.evaluate(()=>({chain:itachiGroundObserved.chain,tint:itachiGroundObserved.tint,pcm:itachiGroundObserved.pcm.length}));
  if(touch)await press();else await p.keyboard.down('Numpad1');
  await wait(r=>r.p2.frame>=203&&r.p2.frame<=233,'true adjacent fourth attack');
  if(touch)await release();else await p.keyboard.up('Numpad1');
  await idle();const trace=await rows(start),hits=trace.flatMap(r=>r.contacts).filter(h=>h.attacker==='p2');
  const resourceStates=[...new Set(trace.map(r=>JSON.stringify([r.p1.qi,r.p2.qi,r.p1.energy,r.p2.energy])))].map(JSON.parse);
  const frames=[...new Set(trace.map(r=>r.p2.frame))],media=await p.evaluate(()=>itachiGroundObserved);console.log(JSON.stringify({dir,touch,whiff,hits:hits.map(h=>[h.id,h.hpBefore,h.hpAfter,h.hitType,h.hurtVelocity,h.sourceFrame]),frames,resourceStates,position:[before.p1.x,before.p2.x],active:trace.filter(r=>[139,159,160,181,182,183,211,212].includes(r.p2.frame)&&r.worldRan).map(r=>[r.p2.frame,r.p1.x,r.p1.y,r.p2.x,r.p2.y]),media:{chain:media.chain-observed.chain,tint:media.tint-observed.tint,pcm:media.pcm.slice(observed.pcm),fx:[...new Set(media.fx.map(x=>x.join(',')))]}}));
  assert(frames.some(f=>f>=155&&f<171)&&frames.some(f=>f>=175&&f<197)&&frames.some(f=>f>=203&&f<234));
  for(const [f,v] of [[139,7],[157,15],[178,10]])assert(trace.some(r=>r.p2.frame===f&&Math.abs(r.p2.vecX-dir*v)<.01),`move ${f}`);
  assert(media.chain-observed.chain>45&&media.tint-observed.tint>0);
  assert(resourceStates.every(q=>q[1]===before.p2.qi&&q[3]===before.p2.energy));
  const pcm=media.pcm.slice(observed.pcm);for(const [hz,n,count] of [[44100,8064,2],[11025,5472,1],[11025,4130,2],[11025,7200,1]])assert.equal(pcm.filter(x=>x.join()===`${hz},1,${n}`).length,count);
  if(whiff)assert.equal(hits.length,0);else{
   assert.deepEqual(hits.map(h=>h.id),['k1','k2','k3','k4']);assert.deepEqual(hits.map(h=>h.hpAfter),[970,930,850,750]);assert.deepEqual(hits.map(h=>h.hitType),[1,2,3,6]);
   assert.deepEqual(hits.map(h=>h.hurtVelocity),[{x:dir,y:0},{x:3*dir,y:0},{x:3*dir,y:0},{x:-dir,y:-13}]);assert(trace.some(r=>r.p1.y<570));
   assertItachiFreeze(trace,[['k1',1,3],['k2',2,3],['k3',3,24],['k4',6,24]]);
   for(const [hz,n] of [[22050,7423],[22050,16128],[11025,8064],[22050,9024]])assert(pcm.some(x=>x.join()===`${hz},1,${n}`),`hit pcm ${n}`);
   const sources=new Set(trace.flatMap(r=>r.itachiChainFx?.effects?.map(e=>e.source)??[]));assert.deepEqual([...sources].sort((a,b)=>a-b),[507,651,662]);
  }
 }
 const route=process.env.BVN_ITACHI_GROUND_ROUTE??'left';
 if(route==='left'){await approach(-1);await chain(-1,false);}
 else if(route==='mirror'){
  await p.keyboard.down('d');await wait(r=>r.p1.x>=500&&r.p1.y===570,'central P1 floor');await p.keyboard.up('d');await idle();
  await p.keyboard.down('ArrowLeft');await p.keyboard.down('Numpad2');await wait(r=>r.p2.y<530,'jump');await p.keyboard.up('Numpad2');await wait(r=>r.p1.x-r.p2.x>80,'cross');await p.keyboard.up('ArrowLeft');await idle();
  await approach(1);await chain(1,true);
  await p.keyboard.down('ArrowLeft');await wait(r=>r.p2.facing===-1&&r.p2.pose==='walk','reverse direction');await p.keyboard.up('ArrowLeft');await idle();await chain(-1,false,true);
 }else throw Error('route');
}
