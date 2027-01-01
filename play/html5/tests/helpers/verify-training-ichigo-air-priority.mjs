import assert from "node:assert/strict";
export {observeIchigoLandingJ as observeIchigoAirPriority} from "./verify-training-ichigo-landing-j.mjs";
export async function verifyIchigoAirPriority({p,cdp,waitFight}){
 const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const idle=()=>waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000&&(r.airUShots?.length??0)===0,"original recovered");
 await p.keyboard.down("a");await waitFight(r=>r.p1.facing===-1&&r.p1.x<320,"real reverse far approach");await p.keyboard.up("a");await idle();
 async function chord(keys,frame){
  await p.keyboard.down("k");await waitFight(r=>r.p1.y<520&&r.p1.actionState===14,"true K launch before simultaneous input");await p.keyboard.up("k");
  const points=await Promise.all(keys.map(async(key,id)=>{const b=await p.locator(`#local-duel-controls [data-key="${key}"]`).boundingBox();assert(b);return {id:60+id,x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)};}));
  const prior=(await rows()).at(-1);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});
  const r=await waitFight(r=>r.worldRan&&r.tick>prior.tick,"first actual source action");
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  assert.equal(r.last.p1.admitted,frame,JSON.stringify({keys,actual:r.last.p1,dash:r.last.ichigoDash}));
  assert.equal(r.last.p1.energy,100);
  await idle();const trace=(await rows()).filter(x=>x.tick>=r.last.tick);
  if(frame===103)assert(trace.some(x=>x.p1.frame===110&&x.airUShots?.length),"air U must actually fire");
  assert(!trace.some(x=>x.groundBisha?.casterOnly||x.contacts.length||[34,35].includes(x.p1.frame)||x.ichigoJump?.event==="air-launch"||(frame===87&&x.p1.admitted===103)));
  return {keys,frame,stamina:r.last.p1.energy};
 }
 const outcomes=[];
 outcomes.push(await chord(["KeyU","KeyL"],103));
 outcomes.push(await chord(["KeyJ","KeyL"],87));
 outcomes.push(await chord(["KeyJ","KeyU"],87));
 outcomes.push(await chord(["KeyU","KeyK"],103));
 // renderAirAction polls skillAIR before bishaAIR, even with I held.
 outcomes.push(await chord(["KeyU","KeyI"],103));
 outcomes.push(await chord(["KeyU","KeyI","KeyL"],103));
 // 642 has no independent "空中必杀" label. A real I key has no admitted action.
 await p.keyboard.down("k");await waitFight(r=>r.p1.y<520,"natural jump before absent I");await p.keyboard.up("k");
 const before=(await rows()).at(-1);await p.keyboard.down("i");await p.clock.runFor(140);await p.keyboard.up("i");await idle();
 assert(!(await rows()).filter(r=>r.tick>before.tick).some(r=>r.p1.admitted||r.p1.actionState===12||r.p1.actionState===13));
 const media=await p.evaluate(()=>__landingJ);assert(!media.audio.includes(18));assert.equal(media.audio.filter(x=>x==="air73").length,2);assert.equal(media.audio.filter(x=>x===84).length,4);assert.equal(media.audio.filter(x=>x===87).length,4);assert(media.draws.some(x=>x[0]==="airj")&&media.draws.some(x=>x[0]==="airu"));
 console.log(JSON.stringify({outcomes,absentAirI:true,draw:media.draws.length,audio:media.audio}));
}
