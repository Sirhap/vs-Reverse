import assert from "node:assert/strict";
export async function verifyByakuyaDirection({p,read,wait,ready,rows,cdp,near,dir,mirror}){
 const down=dir==="down",key=down?"ArrowDown":"ArrowUp",start=down?191:235,pre=(await read()).f,first=pre.tick;
 const before=await p.evaluate(()=>({draws:byakuyaObserved.direction,paint5:byakuyaObserved.type5,paint6:byakuyaObserved.tint,shadows:byakuyaObserved.shadow,pcm:byakuyaObserved.formats.length,touch:byakuyaObserved.directionTouches.length}));
 if(down){await p.keyboard.down(key);await p.keyboard.down("Numpad1");}
 else{
  const points=[];for(const k of [key,"Numpad1"]){const q=await p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox();assert(q?.width);points.push({id:points.length+1,x:q.x+q.width/2,y:q.y+q.height/2});}
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});
 }
 await wait(z=>z.f.p2.active==="byakuya-direction-j"&&[start,start+1].includes(z.f.p2.frame),"actual "+dir+" J",4);
 if(down){await p.keyboard.up("Numpad1");await p.keyboard.up(key);}else await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 await wait(z=>z.f.p2.frame===(down?207:255),"real directional recovery",5);await wait(ready,"actor and victim real floor recovery",9);
 const hist=await rows(first),hit=hist.flatMap(z=>z.contacts).filter(q=>q.attacker==="p2"),media=await p.evaluate(m=>({draws:byakuyaObserved.direction-m.draws,paint5:byakuyaObserved.type5-m.paint5,paint6:byakuyaObserved.tint-m.paint6,shadows:byakuyaObserved.shadow-m.shadows,pcm:byakuyaObserved.formats.slice(m.pcm),touch:byakuyaObserved.directionTouches.slice(m.touch)}),before);
 const stopped=hist.filter(z=>z.contacts.some(q=>q.attacker==="p2")).map(z=>{let n=0;while(hist.some(r=>r.tick===z.tick+n+1&&!r.worldRan))n++;return n;});
 const labels=hist.filter(z=>z.p2.active==="byakuya-direction-j"),hits=hit.map(h=>[h.id,h.sourceFrame,h.hitType,h.hpAfter,h.hurtVelocity.x,h.hurtVelocity.y]);
 const effects=[...new Set(labels.flatMap(z=>z.byakuyaChainFx.effects.map(e=>e.source)))];console.log(JSON.stringify({dir,near,mirror,hits,stopped,media,effects}));
 assert(labels.length>20&&media.draws>30&&media.shadows>0);assert(labels.some(q=>q.byakuyaChainFx.direction.shine>5));assert(labels.every(q=>q.p2.qi===300&&q.p2.energy===100));
 if(!down)assert.deepEqual(media.touch.sort(),["ArrowUp","Numpad1"]);const face=pre.p2.facing;assert.deepEqual(hits,near?(down?[["kj1",196,6,940,8*face,0]]:[["kj21",240,1,970,face,0],["kj2",247,5,920,5*face,-16]]):[]);
 assert.deepEqual(stopped,near?(down?[23]:[2,23]):[]);assert.equal(media.paint5>0,!down&&near);assert.equal(media.paint6>0,down&&near);
 for(const [len,hz,ch,n] of [...(down?[[19584,44100,1,1],[8064,44100,1,1],[17952,22050,1,1]]:[[14976,44100,1,1],[8261,22050,2,1]]),[9024,22050,1,down&&near?1:0],[9216,11025,1,!down&&near?1:0],[7423,22050,1,!down&&near?1:0]]){
  assert.equal(media.pcm.filter(x=>x.join()===[len,hz,ch].join()).length,n,"PCM "+len);
 }
 if(!down&&near)assert(hist.some(r=>r.p1.y<pre.p1.y));assert.equal(effects.includes(386),down);assert.equal(effects.includes(679),near&&!down);assert.equal(effects.includes(507),near&&down);
}

export async function verifyByakuyaDirectionGrants({p,wait,read,ready,rows}){
 const j="Numpad1",up="ArrowUp",down="ArrowDown";
 const press=k=>p.keyboard.down(k),release=k=>p.keyboard.up(k);
 const seek=(f,label)=>wait(w=>w.f.p2.frame===f,label??String(f),4);
 async function chord(k,lo,hi){await press(k);await press(j);await wait(w=>w.f.p2.frame>=lo&&w.f.p2.frame<=hi,"true direction "+lo,4);await release(j);await release(k);}
 async function root(){await press(j);await wait(w=>[131,132].includes(w.f.p2.frame),"real J1",4);await release(j);}
 for(const route of ["j1-up","j2-down","down-up","walk-up"]){
  await wait(ready,"ready "+route);const tick=(await read()).f.tick;
  if(route==="j1-up"){await root();await seek(137);await chord(up,235,236);}
  if(route==="j2-down"){await root();await seek(137);await press(j);await wait(w=>[148,149].includes(w.f.p2.frame),"real J2",4);await release(j);await seek(156);await chord(down,191,192);}
  if(route==="down-up"){await chord(down,191,192);await seek(200);await chord(up,235,236);}
  if(route==="walk-up"){const d=(await read()).f.p2.facing===-1?"ArrowLeft":"ArrowRight";await press(d);await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.frame>=12,"walking original",4);await chord(up,235,236);await release(d);}
  await wait(ready,"native release "+route);const record=await rows(tick),seq=record.filter(r=>r.p2.active==="candidate-j"||r.p2.active==="byakuya-direction-j").map(({p2:{active,frame}})=>active==="candidate-j"?(frame>=131&&frame<=144?"砍1":frame>=148&&frame<=165?"砍2":frame):(frame>=191&&frame<=216?"砍技1":frame>=235&&frame<=268?"砍技2":frame)).filter((label,i,arr)=>i===0||label!==arr[i-1]);
  assert.deepEqual(seq,{"j1-up":["砍1","砍技2"],"j2-down":["砍1","砍2","砍技1"],"down-up":["砍技1","砍技2"],"walk-up":["砍技2"]}[route]);
  const dirs=record.filter(r=>r.p2.active==="byakuya-direction-j");assert(dirs.length>15);assert(dirs.every(r=>r.p2.energy===100&&r.p2.qi===300));console.log(JSON.stringify({route,seq,contact:record.flatMap(r=>r.contacts).map(h=>[h.id,h.sourceFrame])}));
 }
}
