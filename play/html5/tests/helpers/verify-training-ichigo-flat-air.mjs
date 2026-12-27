import assert from "node:assert/strict";
export {observeJianchang} from "./training-jianchang-journey.mjs";
export {observeIchigoForestAir as observeIchigoFlatAir} from "./verify-training-ichigo-forest-air.mjs";
export async function verifyIchigoFlatAir({p,cdp,waitFight,mapId}){
 const floor=mapId==="louding"?578:mapId==="pubu"?571:mapId==="shuangji"?572:mapId==="wuyingcun"?569.5:mapId==="zoulang"?554:570;
 if(mapId==="louding"){
  let y=115.5;
  for(const target of [203.55,287.5,384.5,489.5,578]){
   await waitFight(r=>r.p1.y===y&&r.p2.y===y&&r.p1.frame===1&&r.p2.frame===1,"original roof tier "+y);
   for(const key of ["s","ArrowDown","k","Numpad2"])await p.keyboard.down(key);
   await waitFight(r=>r.p1.frame===69&&r.p2.frame===69,"both original roof drop");
   for(const key of ["k","Numpad2","s","ArrowDown"])await p.keyboard.up(key);
   y=target;
  }
 }
 if(mapId==="pubu"){
  await waitFight(r=>r.p1.y===478.75&&r.p2.y===469.75,"both original waterfall spawn platforms");
  await p.keyboard.down("s");await p.keyboard.down("ArrowDown");await p.keyboard.down("k");await p.keyboard.down("Numpad2");
  await waitFight(r=>r.p1.frame===69&&r.p2.frame===69,"both source waterfall drops");
  for(const key of ["k","Numpad2","s","ArrowDown"])await p.keyboard.up(key);
 }
 const born=await waitFight(r=>r.p1.y===floor&&r.p2.y===floor&&r.p1.frame===1&&r.p2.frame===1,"original flat main ground");assert.equal(born.mapId,mapId);
 const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),idle=()=>waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000&&(r.airUShots?.length??0)===0,"original recovery");
 const touch=async(key,cond)=>{const b=await p.locator(`#local-duel-controls [data-key="${key}"]`).boundingBox();assert(b);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:47,x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)}]});const x=await waitFight(cond,"actual original touch admission");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});return x;};
 const jump=async y=>{await p.keyboard.down("k");await waitFight(r=>r.p1.actionState===14&&r.p1.y<y,"actual source flat jump");await p.keyboard.up("k");};
 // Only source air U becomes admitted; the previously unverified ground-U route is not silently enabled.
 const old=(await rows()).at(-1).tick;await p.keyboard.down("u");await p.clock.runFor(400);await p.keyboard.up("u");await idle();
 assert((await rows()).filter(r=>r.tick>=old).every(r=>r.p1.frame===1&&!r.groundUShots?.length&&!r.airUShots?.length));
 await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.x-r.p1.x<33&&r.p1.facing===1&&r.p2.facing===-1,"original flat body approach");await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");await idle();
 await jump(floor-20);await touch("KeyJ",r=>r.p1.admitted===87);const j=await waitFight(r=>r.contacts.some(c=>c.id==="tk"&&c.hpAfter===970),"real flat air slash");assert.deepEqual(j.last.contacts.find(c=>c.id==="tk").hurtVelocity,{x:2,y:6});
 await waitFight(r=>r.p2.frame>=1034&&r.p2.frame<=1040&&r.p2.y>floor,"source ordinary signed positive velocity");await idle();
 await p.keyboard.down("d");await p.keyboard.down("k");await waitFight(r=>r.p1.y<floor-15,"actual crossing");await p.keyboard.up("k");await waitFight(r=>r.p1.x-r.p2.x>75&&r.p1.y<floor,"real cross while airborne");await p.keyboard.up("d");await idle();
 await p.keyboard.down("a");await waitFight(r=>r.p1.facing===-1&&r.p1.x-r.p2.x<65,"real source reverse span");await p.keyboard.up("a");await idle();
 await jump(floor-60);await touch("KeyU",r=>r.p1.admitted===103);const u=await waitFight(r=>r.contacts.some(c=>c.id==="tz"&&c.hpAfter===920),"real reverse flat air U");assert.deepEqual(u.last.contacts.find(c=>c.id==="tz").hurtVelocity,{x:-5,y:5});
 const land=await waitFight(r=>r.p2.frame===1051&&r.p2.y===floor,"source actual flat fly landing");
 await waitFight(r=>r.p2.frame===1070,"original down");await idle();
 const media=await p.evaluate(()=>__forestAir);assert(media.draws.some(x=>x[0]==="airj")&&media.draws.some(x=>x[0]==="airu")&&media.draws.some(x=>x[0]==="bullet"&&x[2]<0));assert.deepEqual(media.audio,[73,27,84,87,1,6,16,22]);
 console.log(JSON.stringify({mapId,floor,groundURefused:true,airJ:j.last.p2.hp,reverseAirU:u.last.p2.hp,land:[land.last.p2.x,land.last.p2.y],draw:media.draws.length,audio:media.audio}));
}
