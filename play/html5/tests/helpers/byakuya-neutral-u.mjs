import assert from "node:assert/strict";
export async function verifyByakuyaNeutralU({p,read,wait,ready,rows,cdp,near,mirror}){
 const pre=(await read()).f;const m=await p.evaluate(()=>[byakuyaObserved.spell,byakuyaObserved.magic,byakuyaObserved.formats.length,byakuyaObserved.directionTouches.length]);
 if(!mirror){const q=await p.locator('#local-duel-controls [data-key="Numpad4"]').boundingBox();assert(q?.width);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:1,x:q.x+q.width/2,y:q.y+q.height/2}]});}
 else await p.keyboard.down("Numpad4");
 await wait(w=>w.f.p2.active==="byakuya-ground-u"&&w.f.p2.frame>=295&&w.f.p2.frame<=296,"physical ground spell",4);
 if(!mirror)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else await p.keyboard.up("Numpad4");
 await wait(w=>w.f.p2.frame===311,"U endAct",5);await wait(ready,"original actor recovers",10);
 const hist=await rows(pre.tick),contacts=hist.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2"),acts=hist.filter(r=>r.p2.active==="byakuya-ground-u");
 const media=await p.evaluate(([a,b,pcm,t])=>({draws:byakuyaObserved.spell-a,paint:byakuyaObserved.magic-b,pcm:byakuyaObserved.formats.slice(pcm),touch:byakuyaObserved.directionTouches.slice(t)}),m);
 const stop=hist.filter(z=>z.contacts.some(q=>q.attacker==="p2")).map(z=>{let n=0;while(hist.some(r=>r.tick===z.tick+n+1&&!r.worldRan))n++;return n;});
 const hits=contacts.map(h=>[h.id,h.sourceFrame,h.hitType,h.hpAfter,h.hurtVelocity.x,h.hurtVelocity.y]);console.log(JSON.stringify({mirror,near,hits,stop,media}));
 assert.deepEqual(hits,near?[["zh1",299,4,960,8*pre.p2.facing,0]]:[]);assert.deepEqual(stop,near?[2]:[]);assert(acts.length>=20&&media.draws>=20);assert(acts.every(q=>q.p2.qi===300&&q.p2.energy===100));assert.equal(media.paint>0,near);assert(acts.some(q=>q.byakuyaChainFx.direction.shine>5));
 for(const [len,hz,expected] of [[21888,44100,1],[12691,22050,1],[16128,22050,Number(near)],[7423,22050,0],[15868,22050,0]])assert.equal(media.pcm.filter(s=>s.join()===[len,hz,1].join()).length,expected);
 if(!mirror)assert.deepEqual(media.touch,["Numpad4"]);
}
export async function verifyByakuyaNeutralGrants({p,wait,read,ready,rows}){
 const down=k=>p.keyboard.down(k),up=k=>p.keyboard.up(k),k="Numpad4",j="Numpad1",d="ArrowDown";await wait(ready,"ready walk");const t=(await read()).f.tick;
 await down("ArrowLeft");await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.frame===13,"walk source",4);await down(k);await wait(w=>w.f.p2.frame>=295&&w.f.p2.frame<=296,"walk into U",4);await up(k);await up("ArrowLeft");
 await wait(w=>w.f.p2.frame===303,"U delegates S+J",4);await down(d);await down(j);await wait(w=>w.f.p2.active==="byakuya-direction-j"&&[191,192].includes(w.f.p2.frame),"genuine S+J from U",4);await up(j);await up(d);await wait(ready,"full recovery",10);
 const hist=await rows(t),roots=[...new Set(hist.map(r=>r.p2.active))];assert(roots.indexOf("byakuya-ground-u")>=0&&roots.indexOf("byakuya-direction-j")>roots.indexOf("byakuya-ground-u"));assert(!hist.some(r=>r.p2.active==="candidate-j"));const chordTick=(await read()).f.tick;await down(k);await down(j);await wait(w=>w.f.p2.active==="candidate-j"&&[131,132].includes(w.f.p2.frame),"original neutral J before U",4);await up(j);await up(k);await wait(ready,"J recovers",8);
 assert(!(await rows(chordTick)).some(r=>r.p2.active==="byakuya-ground-u"));console.log(JSON.stringify({walkU:true,U303DownJ:true,JBeatsU:true}));
}
