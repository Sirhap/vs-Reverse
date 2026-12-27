import assert from "node:assert/strict";
export {observeIchigoAirBreak as observeIchigoSwordGuard} from "./verify-training-ichigo-air-break.mjs";
export {observeJianchang} from "./training-jianchang-journey.mjs";
export async function verifyIchigoSwordGuard({p,cdp,waitFight}){
 const floor=554,right=2037;
 const born=await waitFight(r=>r.p1.y===floor&&r.p2.y===floor,"original Sword Tomb floor");assert.equal(born.mapId,"jianchang");
 await p.keyboard.down("d");await p.keyboard.down("ArrowRight");await waitFight(r=>r.p2.x>=right,"real P2 right wall");await p.keyboard.up("ArrowRight");
 await waitFight(r=>r.p1.x>=right-36,"real P1 approach");await p.keyboard.up("d");
 const near=await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.x===right&&r.p2.facing===-1&&r.p1.facing===1,"true idle wall pair");
 await p.keyboard.down("ArrowDown");await waitFight(r=>r.p2.guarding&&r.p2.frame===1018&&r.p2.x===right,"original stable wall guard");
 const trigger=async(key,frame,y)=>{await p.keyboard.down("k");await waitFight(r=>r.p1.y<y&&r.p1.actionState===14,"actual guard jump");await p.keyboard.up("k");const b=await p.locator(`#local-duel-controls [data-key="${key}"]`).boundingBox();assert(b);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:58,x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)}]});await waitFight(r=>r.p1.admitted===frame,"actual guarded air action");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});};
 await trigger("KeyJ",87,floor-20);
 const j=await waitFight(r=>r.contacts.some(c=>c.id==="tk"&&c.kind==="block")||r.p1.frame===1,"original wall light guard or source tail");const c=j.last.contacts.find(c=>c.id==="tk");assert(c,JSON.stringify({wallGuardOmitted:true,actor:j.last.p1,victim:j.last.p2}));assert.deepEqual([c.hpLost,c.energyCost,c.wallRecoil],[1.5,6,{x:-2.8,y:0,dampingX:.9}]);assert.equal(j.last.p2.x,right);
 const rec=await waitFight(r=>r.p1.frame>=91&&r.p1.frame<=98&&r.p1.x<j.last.p1.x,"actual guarded wall owner recoil");
 await waitFight(r=>r.p1.frame===1&&r.p2.guarding,"both source guard recovery");
 await p.keyboard.down("a");await waitFight(r=>r.p2.x-r.p1.x>80,"proper source wall projectile gap");await p.keyboard.up("a");
 await p.keyboard.down("d");await waitFight(r=>r.p2.x-r.p1.x<70&&r.p1.facing===1,"proper facing");await p.keyboard.up("d");
 await waitFight(r=>r.p1.frame===1&&r.p2.guarding&&r.p2.x===right,"real wall guard remains");
 await trigger("KeyU",103,floor-60);const u=await waitFight(r=>r.contacts.some(c=>c.id==="tz"&&c.kind==="block"),"actual stable wall heavy guard");const d=u.last.contacts.find(c=>c.id==="tz");assert.deepEqual([d.hpLost,d.energyCost,d.stableWall,d.wallRecoil],[4,16,true,undefined]);
 await p.keyboard.up("ArrowDown");await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000,"training source recovery");
 const media=await p.evaluate(()=>__airBreak);assert(media.draws.some(x=>x[0]==="light"&&x[2]==="lighter")&&media.draws.some(x=>x[0]==="heavy"&&x[2]==="lighter"));assert.deepEqual(media.audio,["air73",14,84,87,26]);
 console.log(JSON.stringify({wall:true,light:[c.hpLost,c.energyCost,c.wallRecoil],ownerDelta:rec.last.p1.x-j.last.p1.x,heavy:[d.hpLost,d.energyCost,d.stableWall],draw:media.draws.length,audio:media.audio}));
}
