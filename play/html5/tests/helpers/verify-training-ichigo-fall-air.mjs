import assert from "node:assert/strict";
export {observeIchigoLandingJ as observeIchigoFallAir} from "./verify-training-ichigo-landing-j.mjs";
export async function verifyIchigoFallAir({p,cdp,waitFight}){
 const floor=570,roof=493.20000000000005,rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const idle=()=>waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000&&(r.airUShots?.length??0)===0,"original recovered");
 const jump=async y=>{await p.keyboard.down("k");await waitFight(r=>r.p1.actionState===14&&r.p1.y<y,"real K launch");await p.keyboard.up("k");};
 const climb=async()=>{
  const q=await idle();
  if(q.last.p1.y===roof)return;
  if(q.last.p1.x>360){await p.keyboard.down("a");await waitFight(r=>r.p1.x<350,"move to west roof");await p.keyboard.up("a");await idle();}
  await p.keyboard.down("k");await waitFight(r=>r.p1.y<550,"roof jump");
  const q2=(await rows()).at(-1);if(q2.p1.x>260)await p.keyboard.down("a");
  await waitFight(r=>r.ichigoJump?.event==="air-launch","roof second K");await p.keyboard.up("k");
  if(q2.p1.x>260){await waitFight(r=>r.p1.x<260,"roof source position");await p.keyboard.up("a");}
  await waitFight(r=>r.p1.frame===1&&r.p1.y===roof,"original roof land");
 };
 const drop=async()=>{
  await p.keyboard.down("s");await p.keyboard.down("k");const d=await waitFight(r=>r.p1.frame===69&&r.ichigoJump?.event==="drop","original F69 S+K");assert.equal(d.last.ichigoJump.jumpTimes,0);await p.keyboard.up("k");await p.keyboard.up("s");
  return waitFight(r=>r.p1.frame===69&&r.p1.y>roof+1,"original fall grants after drop");
 };
 const trigger=async(key,frame)=>{const b=await p.locator(`#local-duel-controls [data-key="${key}"]`).boundingBox();assert(b);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:93,x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)}]});const q=await waitFight(r=>r.p1.admitted===frame,"actual fall attack admission");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});return q;};
 // Real air dash from a natural jump then F69 with jumpTimes0, original air attack remains available.
 await p.keyboard.down("a");await waitFight(r=>r.p1.x<340&&r.p1.facing===-1,"real reverse dash approach");await p.keyboard.up("a");await idle();
 await jump(535);await p.keyboard.down("l");await waitFight(r=>r.p1.frame===35,"real L entry");await p.keyboard.up("l");
 const fall=await waitFight(r=>r.p1.frame===69&&r.p1.y<floor&&r.ichigoJump.jumpTimes===0,"original dash end F69");
 await p.keyboard.down("k");await p.keyboard.down("l");await p.clock.runFor(20);await p.keyboard.up("k");await p.keyboard.up("l");
 const j=await trigger("KeyJ",87);assert(j.last.p1.airJSpent);assert.equal(j.last.p1.airHitTimes,0);await idle();
 assert(!(await rows()).filter(r=>r.tick>fall.last.tick&&r.tick<j.last.tick).some(r=>r.p1.frame===34||r.ichigoJump?.event==="air-launch"));
 // Roof drop does not reset jump budget, but the genuine fall branch restores original air skill grants.
 await climb();const d=await drop();const u=await trigger("KeyU",103);assert(u.last.p1.airJSpent&&u.last.p1.airHitTimes===0);await idle();
 // Real high double K, slash consumes the one original air-hit capacity. Late U and repeated J do NOT re-enter on fall().
 await p.keyboard.down("k");await waitFight(r=>r.ichigoJump?.event==="air-launch","second jump for budget negative");await p.keyboard.up("k");await waitFight(r=>r.p1.y<365&&r.p1.actionState===14,"original high apex");
 await trigger("KeyJ",87);const fallSpent=await waitFight(r=>r.p1.frame===69&&r.p1.y<roof&&r.p1.airJSpent,"source F98 spent fall");
 await p.keyboard.down("j");await p.keyboard.down("u");await p.keyboard.down("k");await p.keyboard.down("l");
 await p.clock.runFor(165);await p.keyboard.up("j");await p.keyboard.up("u");await p.keyboard.up("k");await p.keyboard.up("l");
 const trace=(await rows()).filter(r=>r.tick>fallSpent.last.tick);
 assert(trace.every(r=>r.p1.y<floor));assert(!trace.some(r=>[87,103].includes(r.p1.admitted)||r.ichigoJump?.event==="air-launch"||r.p1.frame===34));
 await idle();
 const media=await p.evaluate(()=>__landingJ);assert(media.audio.includes("air73")&&media.audio.includes(84)&&media.audio.includes(87)&&media.audio.includes(18));
 console.log(JSON.stringify({fallAir:[["L",fall.last.p1.frame,j.last.p1.admitted],["S+K",d.last.p1.frame,u.last.p1.admitted]],spentRejected:true,draw:media.draws.length,audio:media.audio}));
}
