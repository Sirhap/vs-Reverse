import assert from "node:assert/strict";
import {XIANSHI_STAGE} from "../../core/xianshi-stage.mjs";
export async function verifyByakuyaDirectionU({p,wait,read,ready,rows,cdp,near,mirror,spell}){
 const up=spell==="up",down=!up,key=up?"ArrowUp":"ArrowDown",start=up?383:338,pre=(await read()).f;
 const mark=await p.evaluate(()=>[byakuyaObserved.spell,byakuyaObserved.type5,byakuyaObserved.shadow,byakuyaObserved.formats.length,byakuyaObserved.directionTouches.length]);
 if(mirror){await p.keyboard.down(key);await p.keyboard.down("Numpad4");}else{
  const points=[];for(const k of [key,"Numpad4"]){const q=await p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox();assert(q?.width);points.push({id:points.length+1,x:q.x+q.width/2,y:q.y+q.height/2});}
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});
 }
 await wait(w=>w.f.p2.active==="byakuya-ground-u"&&[start,start+1].includes(w.f.p2.frame),"direction skill "+spell,4);
 if(mirror){await p.keyboard.up("Numpad4");await p.keyboard.up(key);}else await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 await wait(w=>w.f.p2.frame===(up?405:360),"original endAct",5);await wait(ready,"true victim/caster recover",11);
 const hist=await rows(pre.tick),acts=hist.filter(r=>r.p2.active==="byakuya-ground-u"),contacts=hist.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2");
 const hits=contacts.map(h=>[h.id,h.sourceFrame,h.hitType,h.hpAfter,h.hurtVelocity.x,h.hurtVelocity.y]);
 const stopped=hist.filter(r=>r.contacts.some(h=>h.attacker==="p2")).map(r=>{let n=0;while(hist.some(z=>z.tick===r.tick+n+1&&!z.worldRan))n++;return n;});
 const media=await p.evaluate(([a,b,c,d,e])=>({draws:byakuyaObserved.spell-a,paint5:byakuyaObserved.type5-b,shadows:byakuyaObserved.shadow-c,pcm:byakuyaObserved.formats.slice(d),touch:byakuyaObserved.directionTouches.slice(e)}),mark);
 const recovery=[...new Set(hist.map(r=>r.p1.active))],ends=[...new Set(hist.filter(r=>r.p2.pose==="jump").map(r=>r.p2.frame))],fx=[...new Set(hist.flatMap(r=>r.byakuyaChainFx.effects.map(e=>e.source)))];
 console.log(JSON.stringify({spell,mirror,near,hits,stopped,media,recovery,ends,fx}));
 assert(acts.length>=20&&media.draws>25&&acts.every(r=>r.p2.qi===300&&r.p2.energy===100));assert(acts.some(r=>r.byakuyaChainFx.direction.shine>5));
 if(!mirror)assert.deepEqual(media.touch.sort(),[key,"Numpad4"].sort());if(!near)assert.equal(hits.length,0);
 for(const [len,hz,ch,n] of [...(up?[[19584,44100,1,1],[14336,22050,1,1]]:[[19584,44100,1,1],[10491,22050,2,1]]),[12691,22050,1,0],[9216,11025,1,near&&down?1:0]])assert.equal(media.pcm.filter(x=>x.join()===[len,hz,ch].join()).length,n);
 if(down){assert.deepEqual(hits,near?[["zh2",350,5,900,12*pre.p2.facing,0]]:[]);assert.deepEqual(stopped,near?[23]:[]);assert.equal(fx.includes(679),near);assert.equal(media.paint5>0,near);assert.equal(recovery.includes("zhao3-fly"),near);assert.equal(media.shadows,0);}
 else{assert(acts.some(r=>r.p2.y<pre.p2.y-30)&&media.shadows>0);assert.equal(ends[0],61);const landed=hist.find(r=>r.p2.pose==="jump"&&r.p2.frame>=66&&r.p2.frame<=70);const supports=a=>a.y===XIANSHI_STAGE.playerBottom||XIANSHI_STAGE.floors.some(q=>a.x>q.xFrom&&a.x<q.xTo&&a.y===q.y);
  const stand=hist.find(r=>r.tick>landed?.tick&&r.p2.pose==="idle"&&r.p2.frame===1),landInfo={before:[pre.p2.x,pre.p2.y],first:landed&&[landed.p2.frame,landed.p2.x,landed.p2.y],stand:stand&&[stand.p2.x,stand.p2.y],surfaces:[XIANSHI_STAGE.playerBottom,...XIANSHI_STAGE.floors.map(q=>q.y)]};console.log(JSON.stringify({landing:landInfo}));
  assert(landed&&[66,67].includes(landed.p2.frame)&&supports(landed.p2)&&ends.includes(70)&&stand&&supports(stand.p2),"signed stage support and real F70→idle: "+JSON.stringify(landInfo));assert(acts.some(r=>r.p2.frame===400&&r.p2.actionState===40));if(near){const vx=8*pre.p2.facing;assert.deepEqual(hits,[["zh3",387,1,970,vx,-12],["zh3",391,1,940,vx,-9],["zh3",395,1,910,vx,-9],["zh32",400,1,860,vx,-9]]);assert.deepEqual(stopped,[2,2,2,2]);assert(recovery.includes("hurt")&&recovery.includes("zhao3-fly"));}assert.equal(media.pcm.filter(s=>s.join()==="7423,22050,1").length,near?4:0);}
}
export async function verifyByakuyaDirectionUGrants({p,wait,read,ready,rows}){
 const press=k=>p.keyboard.down(k),release=k=>p.keyboard.up(k),j="Numpad1",u="Numpad4",up="ArrowUp",down="ArrowDown",at=(f)=>wait(r=>r.f.p2.frame===f,"original frame "+f,4);
 async function keyRoot(k,f){await press(k);await wait(r=>[f,f+1].includes(r.f.p2.frame),"root "+f,4);await release(k);}
 async function upper(k,f){await press(up);await keyRoot(k,f);await release(up);}
 for(const route of ["j3-wu","wj-wu","walk-wu","walk-su-denied"]){
  await wait(ready,"ready "+route);const t=(await read()).f.tick;
  if(route==="j3-wu"){await keyRoot(j,131);await at(137);await keyRoot(j,148);await at(156);await keyRoot(j,168);await at(178);await upper(u,383);}
  if(route==="wj-wu"){await upper(j,235);await at(255);await upper(u,383);}
  if(route.startsWith("walk")){const k=(await read()).f.p2.facing===1?"ArrowRight":"ArrowLeft";await press(k);await at(13);
   if(route==="walk-wu"){await upper(u,383);await release(k);}
   else{await press(down);await press(u);const from=(await read()).f.tick;await wait(w=>w.f.tick>=from+9,"held unauthorised walk S+U",4);await release(u);await release(down);await release(k);}
  }
  if(route!=="walk-su-denied")await at(405);await wait(ready,"natural landing "+route,10);
  const hist=await rows(t),seen=hist.filter(r=>r.p2.active==="byakuya-ground-u"),denied=route==="walk-su-denied";assert.equal(seen.length===0,denied);assert(seen.every(r=>r.p2.frame>=383&&r.p2.frame<=408));assert(hist.every(r=>r.p2.qi===300&&r.p2.energy===100));
  console.log(JSON.stringify({route,frames:seen.length,contacts:hist.flatMap(r=>r.contacts).map(h=>[h.id,h.sourceFrame])}));
 }
}
