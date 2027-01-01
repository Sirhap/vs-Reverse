import assert from "node:assert/strict";

export async function verifyByakuyaAfterFire({p,wait,rows,cdp,ready}){
 const down=k=>p.keyboard.down(k),up=k=>p.keyboard.up(k),to=async(fn,label)=>(await wait(w=>fn(w.f),label,6)).f;
 const K="Numpad2",U="Numpad4";
 await wait(ready,"before approach");await down("ArrowLeft");await to(f=>f.p2.x-f.p1.x<36,"near original hit geometry");await up("ArrowLeft");await wait(ready,"near settle");
 const mark=await p.evaluate(()=>({cells:byakuyaObserved.airCells?.length??0,pcm:byakuyaObserved.formats.length}));
 await down(K);await to(f=>f.p2.frame===51,"real jump");await up(K);
 const low=await to(f=>f.p2.frame===56&&f.p2.vecY>=0&&f.p2.y>=545,"descending original air grant");
 const r=await p.locator('#local-duel-controls [data-key="'+U+'"]').boundingBox();assert(r?.width);
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:5,x:r.x+r.width/2,y:r.y+r.height/2}]});
 await to(f=>f.p2.active==="byakuya-air"&&f.p2.frame<=102,"trusted air U");
 await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 const launched=await to(f=>f.p2.frame===110&&f.byakuyaChainFx.children.some(q=>q.symbol===104),"already detached");
 await down("KeyJ");await to(f=>f.p1.active==="attack","Ichigo J after actual birth");await up("KeyJ");
 const interrupted=await to(f=>f.p2.active==="candidate-hurt"||f.p2.frame>=130,"actor hurt");
 console.log(JSON.stringify({low:low.p2,launch:launched.byakuyaChainFx.children,interrupted:interrupted.p2,children:interrupted.byakuyaChainFx.children,hits:interrupted.contacts}));
 assert.equal(interrupted.p2.frame,878);assert.equal(interrupted.p2.hp,960);
 if(process.env.BVN_CAPTURE)await p.screenshot({path:process.env.BVN_CAPTURE});
 const hit=await to(f=>f.p1.hp===930||f.p2.active==="move","detached hit after actor hurt");
 assert.equal(hit.p1.hp,930);assert.equal(hit.p2.active,"candidate-hurt");
 await wait(ready,"both recover after detached attack");
 const history=await rows(low.tick),kids=history.flatMap(f=>f.byakuyaChainFx.children),hs=history.flatMap(f=>f.contacts.map(h=>({tick:f.tick,h,child:f.byakuyaChainFx.children})));
 const media=await p.evaluate(m=>({cells:[...new Set((byakuyaObserved.airCells??[]).slice(m.cells).map(a=>a[0]))],pcm:byakuyaObserved.formats.slice(m.pcm),touch:byakuyaObserved.directionTouches}),mark);
 const live=history.filter(f=>f.p2.active==="candidate-hurt").flatMap(f=>f.byakuyaChainFx.children);
 console.log(JSON.stringify({hits:hs,live:[...new Set(live.map(q=>q.frame))],frames:[...new Set(kids.map(q=>q.frame))],media,end:history.at(-1).p2.frame}));
 assert.deepEqual(hs.map(({h})=>[h.attacker,h.target,h.id,h.hitType,h.hpBefore,h.hpAfter]),[["p1","p2","k1",1,1000,960],["p2","p1","tz",6,1000,930]]);
 assert(hs[1].tick>hs[0].tick&&hs[1].h.detachedSymbol===104&&hs[1].h.sourceFrame===110&&hs[1].child.some(q=>q.symbol===104&&[9,10].includes(q.frame)));
 assert(kids.every(k=>k.symbol===104&&k.sourceFrame===110&&k.x===kids[0].x&&k.y===kids[0].y));
 assert(live.some(k=>k.frame===9)&&live.some(k=>k.frame===13)&&!kids.some(k=>k.frame===14));
 assert(history.filter(f=>!f.worldRan&&f.byakuyaChainFx.children.length).every(f=>history.find(q=>q.tick===f.tick-1)?.byakuyaChainFx.children[0].frame===f.byakuyaChainFx.children[0].frame));
 assert.equal(media.pcm.filter(x=>x[0]===22148).length,1);assert(media.pcm.some(x=>x[0]===9024)&&media.pcm.some(x=>x[0]===7423));
 assert(media.cells.includes(1305)&&media.cells.includes(1892)&&!media.cells.includes(1942));
 assert(media.touch.includes(U));assert.equal(history.at(-1).p2.y,570);
}
