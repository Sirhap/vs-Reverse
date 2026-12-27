import assert from "node:assert/strict";
export {observeIchigoLandingJ as observeIchigoAirLow} from "./verify-training-ichigo-landing-j.mjs";
export async function verifyIchigoAirLow({p,waitFight,which}){
 await p.keyboard.down("a");await p.keyboard.down("ArrowLeft");
 await waitFight(r=>r.p1.x<=309,"Approach left side of open ground");await p.keyboard.up("a");
 await p.keyboard.down("d");await waitFight(r=>r.p1.facing===1,"Face the approaching target");await p.keyboard.up("d");
 await waitFight(r=>r.p2.x-r.p1.x<=43,"Real human approach on open floor");await p.keyboard.up("ArrowLeft");await p.clock.runFor(55);
 await waitFight(r=>r.p1.frame===1&&r.p2.frame===1,"source standing pair");
 for(let i=0;i<10;i++){
  await p.keyboard.down("j");await waitFight(r=>r.p1.admitted===127,"source J1 cycle");await waitFight(r=>r.p1.admitted===144,"source J2 cycle");await p.keyboard.up("j");await waitFight(r=>r.p1.frame===161,"source J2 tail");
 }
 const low=which==="J"?20:60;
 await p.keyboard.down("j");await waitFight(r=>r.p2.hp===60&&r.p1.frame>=131&&r.p1.frame<=135,"Actual ordinary J1 to60");await p.keyboard.up("j");
 await waitFight(r=>r.p1.frame===1,"original J1 tail");
 if(which==="J"){
  await p.keyboard.down("d");await waitFight(r=>r.p2.x-r.p1.x<38&&r.p2.hp===60,"real second J1 gap at HP60");await p.keyboard.up("d");
  await waitFight(r=>r.p1.frame===1&&r.p2.hp===60,"real second J1 neutral");
  await p.keyboard.down("j");await waitFight(r=>r.p1.admitted===127,"Second actual original J1 entry");await p.keyboard.up("j");
  await waitFight(r=>r.p2.hp===20&&r.p1.frame>=131&&r.p1.frame<=135,"Second actual ordinary J1 to20");await waitFight(r=>r.p1.frame===1,"original J1 tail to20");
  await p.keyboard.down("d");await waitFight(r=>r.p2.x-r.p1.x<35,"real near air slash gap");await p.keyboard.up("d");
 }else{
  await p.keyboard.down("a");await waitFight(r=>r.p2.x-r.p1.x>80,"actual open projectile gap");await p.keyboard.up("a");
  await p.keyboard.down("d");await waitFight(r=>r.p1.facing===1&&r.p2.x-r.p1.x<70,"actual target direction");await p.keyboard.up("d");
 }
 const pre=await waitFight(r=>r.p1.frame===1&&r.p2.hp===low,"real low HP still original");
 await p.keyboard.down("k");await waitFight(r=>r.p1.y<(which==="J"?550:510)&&r.p1.actionState===14,"real jump at low HP");await p.keyboard.up("k");
 const key=which.toLowerCase(),id=which==="J"?"tk":"tz",frame=which==="J"?87:103;
 await p.keyboard.down(key);await waitFight(r=>r.p1.admitted===frame,"original low air action admission");await p.keyboard.up(key);
 const zero=await waitFight(r=>r.p2.hp===0&&r.contacts.some(c=>c.id===id),"original low air contact reaches living zero");
 const h=zero.last.contacts.find(c=>c.id===id);assert.deepEqual([h.kind,h.rawDamage,h.hpBefore,h.hpAfter,h.hpLost],["hit",which==="J"?30:80,low,0,low]);
 if(which==="J"){
  await waitFight(r=>r.p2.frame>=1034&&r.p2.frame<=1040&&r.p2.hp===0,"original living ordinary hurt");
 }else{
  await waitFight(r=>r.p2.frame===1046&&r.p2.hp===0,"original living flight");await waitFight(r=>r.p2.frame===1051&&r.p2.hp===0,"original living floor");await waitFight(r=>r.p2.frame===1070&&r.p2.hp===0,"original living down");await waitFight(r=>r.p2.frame===1079&&r.p2.hp===0,"original living get-up");
 }
 const restored=await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000&&r.tick>zero.last.tick,"training original HP recovery");
 assert.equal(restored.combatAdmission,true);assert(!(await p.evaluate(()=>bvnStockTrainingFightEvidence.rows)).flatMap(r=>r.contacts).some(c=>c.kind==="ko"));
 const media=await p.evaluate(()=>__landingJ);assert(media.audio.includes(which==="J"?"air73":84));assert(media.draws.some(x=>x[0]===(which==="J"?"airj":"airu")));
 console.log(JSON.stringify({which,entry:[pre.last.p1.x,pre.last.p2.x],hp:[low,0,1000],raw:h.rawDamage,sourceFrame:h.sourceFrame,living:true,draw:media.draws.length,audio:media.audio.slice(-12)}));
}
