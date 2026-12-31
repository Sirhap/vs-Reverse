import assert from "node:assert/strict";
export async function verifyByakuyaAirInput({p,wait,read,ready,rows,cdp,near,mirror,air}){
 const u=air==="u",key=u?"Numpad4":"Numpad1",start=u?101:85,before=(await read()).f;
 const mark=await p.evaluate(()=>[byakuyaObserved.airDraw??0,byakuyaObserved.formats.length,byakuyaObserved.directionTouches.length,byakuyaObserved.airCells?.length??0]);
 const button=async(k,on)=>{if(!on)return cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});const q=await p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox();assert(q?.width);return cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:4,x:q.x+q.width/2,y:q.y+q.height/2}]});};
 const press=k=>mirror?p.keyboard.down(k):button(k,true),release=k=>mirror?p.keyboard.up(k):button(k,false);
 await press("Numpad2");await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.frame>=46,"original grounded jump",5);await release("Numpad2");
 await wait(w=>w.f.p2.frame===56&&w.f.p2.y<before.p2.y-50,"ordinary original midair",4);await press(key);
 await wait(w=>w.f.p2.active==="byakuya-air"&&[start,start+1].includes(w.f.p2.frame),"original airborne input",4);await release(key);
 await wait(w=>w.f.p2.active==="byakuya-air"&&w.f.p2.frame===(u?125:98),"not interrupted",8);await wait(ready,"actor and victim recovery",8);
 const history=await rows(before.tick),acts=history.filter(r=>r.p2.active==="byakuya-air"),hs=history.flatMap(r=>r.contacts.filter(h=>h.attacker==="p2").map(h=>({hit:h,t:r.tick}))),kids=history.flatMap(r=>r.byakuyaChainFx.children),born=kids[0],marks=await p.evaluate(([d,s,t,c])=>({cells:(byakuyaObserved.airCells??[]).slice(c),draw:byakuyaObserved.airDraw-d,pcm:byakuyaObserved.formats.slice(s),touches:byakuyaObserved.directionTouches.slice(t)}),mark);
 const stop=hs.map(e=>{let n=0;while(history.some(z=>z.tick===e.t+n+1&&!z.worldRan))n++;return n;});
 const frames=[...new Set(kids.map(v=>v.frame))],effects=[...new Set(history.flatMap(r=>r.byakuyaChainFx.effects.map(v=>v.source)))];
 const cells=[...new Set(marks.cells.map(a=>a[0]))];delete marks.cells;const childHits=hs.map(({t})=>history.find(r=>r.tick===t).byakuyaChainFx.children.find(q=>q.symbol===(u?104:63))?.frame);console.log(JSON.stringify({air,near,mirror,cells,childHits,poses:[...new Set(acts.map(r=>r.p2.frame))],birth:born,frames,hits:hs.map(({hit})=>[hit.id,hit.sourceFrame,hit.detachedSymbol,hit.childFrame,hit.hpAfter,hit.hurtVelocity]),stop,marks,effects}));
 assert(acts.length>15&&acts.every(r=>r.p2.qi===300&&r.p2.energy===100));assert(marks.draw>20);assert(cells.includes(u?1305:291)&&cells.includes(u?1892:391)&&(!u||!cells.includes(1942)),"draw first/last live detached cells, not U removed F14");if(!mirror)assert(marks.touches.includes(key)&&marks.touches.includes("Numpad2"));
 assert(born&&born.symbol===(u?104:63)&&born.sourceFrame===(u?110:90));assert(frames.includes(u?9:4)&&frames.includes(u?13:10)&&!frames.includes(u?14:11));assert.equal(hs.length,Number(near));assert.equal(marks.pcm.filter(x=>x.join()===[u?22148:12691,22050,1].join()).length,1);
 if(near){const h=hs[0].hit;assert((u?[9,10]:[4,5]).includes(childHits[0]),"signed live child frame");assert.deepEqual([h.id,h.sourceFrame,h.detachedSymbol,h.hitType,h.hpAfter],[u?"tz":"tk",u?110:90,u?104:63,u?6:1,u?930:970]);assert.deepEqual(stop,[u?23:2]);assert.equal(effects.includes(507),u);assert.equal(marks.pcm.filter(x=>x[0]===(u?9024:7423)).length,1);}
 else {assert(!effects.includes(507));assert(!marks.pcm.some(x=>x[0]===9024||x[0]===7423));}
 const end=history.filter(r=>r.p2.pose==="jump"&&r.tick>acts.at(-1).tick);assert(end.some(r=>r.p2.frame===61)&&end.some(r=>r.p2.frame===70)&&history.at(-1).p2.frame===1);
}

export async function verifyByakuyaAirRoutes({p,wait,read,ready,rows}){
 const down=k=>p.keyboard.down(k),up=k=>p.keyboard.up(k),J="Numpad1",U="Numpad4",K="Numpad2",W="ArrowUp";
 const at=(f,label)=>wait(q=>q.f.p2.frame===f,label??"root "+f,4);
 for(const route of ["j-u","wu-j","wu-u"]){
  await wait(ready,"free wait "+route);const before=(await read()).f,t=before.tick;
  if(route==="j-u"){
   await down(K);await wait(q=>q.f.p2.pose==="jump","jump prep",4);await up(K);await at(56);
   await down(J);await wait(q=>q.f.p2.active==="byakuya-air"&&q.f.p2.frame<90,"initial air J",4);await up(J);await at(95);await down(U);
  }else{
   await down(W);await down(U);await wait(q=>q.f.p2.active==="byakuya-ground-u"&&q.f.p2.frame<387,"ground upper skill",4);await up(U);await up(W);
   await at(401);await down(route==="wu-j"?J:U);
  }
  const isJ=route==="wu-j",root=isJ?85:101,key=isJ?J:U;
  await wait(q=>q.f.p2.active==="byakuya-air"&&[root,root+1].includes(q.f.p2.frame),"authored "+route,4);await up(key);
  await at(isJ?98:126);await wait(ready,"native recovery "+route,10);
  const log=await rows(t),air=log.filter(r=>r.p2.active==="byakuya-air");
  const target=air.find(r=>r.p2.frame>=root&&r.p2.frame<=root+1),i=log.indexOf(target),prior=log.slice(0,i).at(-1);
  assert.equal(prior.p2.frame,route==="j-u"?96:402);assert.equal(prior.p2.active,route==="j-u"?"byakuya-air":"byakuya-ground-u");
  assert(target&&air.every(r=>r.p2.qi===300&&r.p2.energy===100));assert(log.some(r=>r.p2.pose==="jump"&&r.p2.frame===70));
  const children=[...new Set(log.flatMap(r=>r.byakuyaChainFx.children.map(q=>q.symbol)))];assert.deepEqual(children,route==="j-u"?[63,104]:isJ?[63]:[104]);
  console.log(JSON.stringify({route,grant:prior.p2.frame,first:target.p2.frame,children,hits:log.flatMap(r=>r.contacts.map(h=>[h.id,h.sourceFrame]))}));
 }
}
