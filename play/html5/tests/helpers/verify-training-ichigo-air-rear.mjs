import assert from "node:assert/strict";
export {observeIchigoLandingJ as observeIchigoAirRear} from "./verify-training-ichigo-landing-j.mjs";
export async function verifyIchigoAirRear({p,cdp,waitFight}){
 const idle=()=>waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000&&(r.airUShots?.length??0)===0,"original recovered");
 const touch=async(key,frame)=>{const b=await p.locator(`#local-duel-controls [data-key="${key}"]`).boundingBox();assert(b);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:51,x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)}]});await waitFight(r=>r.p1.admitted===frame,"real rear attack input");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});};
 const launch=async y=>{await p.keyboard.down("k");await waitFight(r=>r.p1.y<y&&r.p1.actionState===14,"real rear attack K");await p.keyboard.up("k");};
 const near=await idle();await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.x-r.p1.x<40&&r.p2.facing===-1,"real front approach");await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");await idle();
 await p.keyboard.down("ArrowDown");await waitFight(r=>r.p2.guarding&&r.p2.facing===-1,"real facing left guard");
 await p.keyboard.down("d");await launch(553);await waitFight(r=>r.p1.x-r.p2.x>75&&r.p1.y<570,"cross original guard in air");await p.keyboard.up("d");await waitFight(r=>r.p1.frame===1&&r.p2.guarding&&r.p2.facing===-1,"still same original guard");
 await p.keyboard.down("a");await waitFight(r=>r.p1.x-r.p2.x<33&&r.p1.facing===-1,"reverse rear shoulder gap");await p.keyboard.up("a");await waitFight(r=>r.p1.frame===1&&r.p2.guarding,"real rear settled");
 await launch(550);await touch("KeyJ",87);
 const j=await waitFight(r=>r.contacts.some(c=>c.id==="tk"&&c.kind==="hit"),"original reverse rear air J");
 const jc=j.last.contacts.find(c=>c.id==="tk");assert.deepEqual([jc.hpAfter,jc.hurtVelocity.x,jc.hurtVelocity.y],[970,-2,6]);assert.equal(j.last.p2.facing,-1);assert.equal(j.last.p2.energy,100);
 await p.keyboard.up("ArrowDown");await idle();
 // P1 is east. P2 actually faces east after ordinary recovery, then retains that guard while P1 crosses west.
 await p.keyboard.down("ArrowRight");await waitFight(r=>r.p2.facing===1,"actual east guard facing");await p.keyboard.up("ArrowRight");await idle();
 await p.keyboard.down("ArrowDown");await waitFight(r=>r.p2.guarding&&r.p2.facing===1,"original east-facing guard");
 await p.keyboard.down("a");await launch(553);await waitFight(r=>r.p2.x-r.p1.x>75&&r.p1.y<570,"real reverse crossing");await p.keyboard.up("a");await waitFight(r=>r.p1.frame===1&&r.p2.guarding&&r.p2.facing===1,"east guard remains");
 await p.keyboard.down("d");await waitFight(r=>r.p2.x-r.p1.x<70&&r.p1.facing===1,"rear projectile gap");await p.keyboard.up("d");await waitFight(r=>r.p1.frame===1&&r.p2.guarding,"rear projectile settled");
 await launch(510);await touch("KeyU",103);
 const u=await waitFight(r=>r.contacts.some(c=>c.id==="tz"&&c.kind==="hit"),"original rear air U");
 const uc=u.last.contacts.find(c=>c.id==="tz");assert.deepEqual([uc.hpAfter,uc.hurtVelocity.x,uc.hurtVelocity.y],[920,5,5]);assert.equal(u.last.p2.energy,100);
 await p.keyboard.up("ArrowDown");await waitFight(r=>r.p2.frame===1051,"original rear U landing");await idle();
 const media=await p.evaluate(()=>__landingJ);assert(media.draws.some(x=>x[0]==="airj"&&x[2]===-1)&&media.draws.some(x=>x[0]==="airu"&&x[2]===1));assert(media.audio.includes("air73")&&media.audio.includes(84)&&media.audio.includes(87));
 console.log(JSON.stringify({rearJ:[jc.hpAfter,jc.hurtVelocity],rearU:[uc.hpAfter,uc.hurtVelocity],guardEnergy:[j.last.p2.energy,u.last.p2.energy],draw:media.draws.length,audio:media.audio}));
}
