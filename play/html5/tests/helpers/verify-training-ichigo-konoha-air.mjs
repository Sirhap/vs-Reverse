import assert from "node:assert/strict";
export {observeIchigoForestAir} from "./verify-training-ichigo-forest-air.mjs";
export async function verifyIchigoKonohaAir({p,cdp,waitFight}){
 const bottom=570,roof=458.95000000000005,edge=154.393505859375;
 const born=await waitFight(r=>r.p1.y===bottom&&r.p2.y===bottom,"original Konoha initial ground");assert.equal(born.mapId,"muyecun");assert.equal(born.mapMusic,"village");
 const idle=()=>waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000&&(r.airUShots?.length??0)===0,"original returned");
 const click=async(key,cond)=>{const b=await p.locator(`#local-duel-controls [data-key="${key}"]`).boundingBox();assert(b);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:38,x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)}]});const x=await waitFight(cond,"true touch source entry");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});return x;};
 const jump=async y=>{await p.keyboard.down("k");await waitFight(r=>r.p1.actionState===14&&r.p1.y<y,"actual natural jump");await p.keyboard.up("k");};
 const climb=async(seat,key)=>{await p.keyboard.down(key);await waitFight(r=>r[seat].y<bottom-8,"real jump "+seat);await p.keyboard.up(key);await waitFight(r=>r[seat].y<bottom-50,"rise "+seat);await p.clock.runFor(65);await p.keyboard.down(key);await p.clock.runFor(70);await p.keyboard.up(key);await waitFight(r=>r[seat].y===roof&&r[seat].frame===1,"actual west roof "+seat);};
 // Open main ground spacing. No source overhead platform intersects x~500.
 await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.x-r.p1.x<33&&r.p1.facing===1&&r.p2.facing===-1,"actual main-floor approach");await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");await idle();
 await jump(bottom-20);await click("KeyJ",r=>r.p1.admitted===87);const ground=await waitFight(r=>r.contacts.some(c=>c.id==="tk"&&c.hpAfter===970),"main-floor air J contact");assert.equal(ground.last.p2.y,bottom);await idle();
 // True route into original west roof, both via independent natural jump clock.
 await p.keyboard.down("a");await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p1.x<=66,"P1 reaches actual west");await p.keyboard.up("a");await waitFight(r=>r.p2.x<=140,"P2 reaches actual west");await p.keyboard.up("ArrowLeft");await idle();
 await climb("p1","k");await climb("p2","Numpad2");
 await p.keyboard.down("d");await waitFight(r=>r.p2.x-r.p1.x<33&&r.p1.facing===1&&r.p2.facing===-1,"paired on west roof");await p.keyboard.up("d");await idle();
 await jump(roof-20);await click("KeyJ",r=>r.p1.admitted===87);const j=await waitFight(r=>r.contacts.some(c=>c.id==="tk"&&c.hpAfter===970),"roof true air J");assert.equal(j.last.p2.y,roof);
 await waitFight(r=>r.p2.frame>=1034&&r.p2.frame<=1040&&r.p2.y>roof,"positive source tk drops through west roof");const jrest=await idle();assert.equal(jrest.last.p2.y,bottom);assert.equal(jrest.last.p1.y,roof);await climb("p2","Numpad2");
 // Re-open source missile distance while remaining within original roof.
 await p.keyboard.down("ArrowRight");await waitFight(r=>r.p2.x>=140&&r.p2.y===roof,"target walks near original west roof east edge");await p.keyboard.up("ArrowRight");await idle();
 await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.facing===-1&&r.p2.left&&r.p2.y===roof,"turn target inward");await p.keyboard.up("ArrowLeft");await idle();
 await p.keyboard.down("a");await waitFight(r=>r.p1.x<=60&&r.p1.y===roof,"caster waits inside original west roof");await p.keyboard.up("a");await idle();
 await p.keyboard.down("d");await waitFight(r=>r.p1.facing===1&&r.p2.x-r.p1.x<70&&r.p1.y===roof,"face into original west roof");await p.keyboard.up("d");await idle();
 await jump(roof-60);await click("KeyU",r=>r.p1.admitted===103);const u=await waitFight(r=>r.contacts.some(c=>c.id==="tz"&&c.hpAfter===920),"roof original air U hit");assert.equal(u.last.p2.y,roof);assert.deepEqual(u.last.contacts.find(c=>c.id==="tz").hurtVelocity,{x:5,y:5});
 const crossed=await waitFight(r=>r.p2.x>edge&&r.p2.y>roof&&r.p2.y<bottom&&r.p2.frame===1046,"true west roof leave");const landed=await waitFight(r=>r.p2.frame===1051&&r.p2.y===bottom,"original main-floor landing");await waitFight(r=>r.p2.frame===1070&&r.p2.y===bottom,"original down");const rest=await idle();assert.equal(rest.last.p1.y,roof);assert.equal(rest.last.p2.y,bottom);
 const proof=await p.evaluate(()=>__forestAir);assert(proof.draws.some(x=>x[0]==="airj")&&proof.draws.some(x=>x[0]==="airu")&&proof.draws.some(x=>x[0]==="bullet"&&Math.abs(x[3])>.3));assert.deepEqual(proof.audio,[73,27,73,27,84,87,1,6,16,22]);
 console.log(JSON.stringify({map:"muyecun",roof,groundJ:ground.last.p2.hp,roofJ:j.last.p2.hp,jRestY:jrest.last.p2.y,roofU:u.last.p2.hp,cross:[crossed.last.p2.x,crossed.last.p2.y],land:[landed.last.p2.x,landed.last.p2.y],draw:proof.draws.length,audio:proof.audio}));
}
