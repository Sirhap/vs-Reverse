import assert from "node:assert/strict";
export {observeIchigoForestAir} from "./verify-training-ichigo-forest-air.mjs";
export async function verifyIchigoVillageAir({p,cdp,waitFight}){
 const bottom=570,lower=471.05,upper=398.6,upperEdge=726.2147033691406,lowerEdge=764.0811370849609;
 const born=await waitFight(r=>r.p1.y===bottom&&r.p2.y===bottom,"original village initial ground");assert.equal(born.mapId,"liuhunjie");assert.equal(born.mapMusic,"village");
 const idle=()=>waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000&&(r.airUShots?.length??0)===0,"original recovered");
 const click=async(key,cond)=>{const b=await p.locator(`#local-duel-controls [data-key="${key}"]`).boundingBox();assert(b);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:39,x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)}]});const x=await waitFight(cond,"true touch source entry");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});return x;};
 const jump=async y=>{await p.keyboard.down("k");await waitFight(r=>r.p1.actionState===14&&r.p1.y<y,"actual natural jump");await p.keyboard.up("k");};
 const climb=async(seat,key,from,to)=>{await p.keyboard.down(key);await waitFight(r=>r[seat].y<from-8,"actual jump "+seat);await p.keyboard.up(key);await waitFight(r=>r[seat].frame===1&&r[seat].y===to,"original platform "+to+" "+seat);};
 await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.x-r.p1.x<33&&r.p1.facing===1&&r.p2.facing===-1,"true main-floor approach");await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");await idle();
 await jump(bottom-20);await click("KeyJ",r=>r.p1.admitted===87);const ground=await waitFight(r=>r.contacts.some(c=>c.id==="tk"&&c.hpAfter===970),"village air J on ground");assert.equal(ground.last.p2.y,bottom);await idle();
 // Position on real stacked central roofs without modifying actor coordinates.
 await p.keyboard.down("d");await p.keyboard.down("ArrowRight");await waitFight(r=>r.p2.x>=710,"P2 moves toward central east");await p.keyboard.up("ArrowRight");await waitFight(r=>r.p1.x>=640,"P1 approaches original stack");await p.keyboard.up("d");
 await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.facing===-1&&r.p2.x<=708,"P2 faces inward");await p.keyboard.up("ArrowLeft");await idle();
 for(const [seat,key] of [["p1","k"],["p2","Numpad2"]]){await climb(seat,key,bottom,lower);await climb(seat,key,lower,upper);}
 await p.keyboard.down("d");await waitFight(r=>r.p2.x-r.p1.x<33&&r.p1.y===upper&&r.p1.facing===1,"stacked roof air J gap");await p.keyboard.up("d");await idle();
 await jump(upper-20);await click("KeyJ",r=>r.p1.admitted===87);const roofJ=await waitFight(r=>r.contacts.some(c=>c.id==="tk"&&c.hpAfter===970),"upper roof actual air J");assert.equal(roofJ.last.p2.y,upper);
 await waitFight(r=>r.p2.frame>=1034&&r.p2.frame<=1040&&r.p2.y>upper,"original positive tk passing upper floor");const jrest=await idle();assert.equal(jrest.last.p2.y,lower);assert.equal(jrest.last.p1.y,upper);
 // Return target to real upper platform, then position original gap.
 if(jrest.last.p2.x>=upperEdge){await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.x<715&&r.p2.y===lower,"target returns within original upper edges");await p.keyboard.up("ArrowLeft");await idle();}
 await climb("p2","Numpad2",lower,upper);await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.x<=686&&r.p2.y===upper,"target stands within original overlap and faces inward");await p.keyboard.up("ArrowLeft");await idle();
 await p.keyboard.down("a");await waitFight(r=>r.p1.x<=610&&r.p1.y===upper,"caster opens upper projectile gap");await p.keyboard.up("a");await idle();await p.keyboard.down("d");await waitFight(r=>r.p1.facing===1&&r.p2.x-r.p1.x<70&&r.p1.y===upper,"caster faces target");await p.keyboard.up("d");await idle();
 await jump(upper-60);await click("KeyU",r=>r.p1.admitted===103);const u=await waitFight(r=>r.contacts.some(c=>c.id==="tz"&&c.hpAfter===920),"upper roof actual air U");assert.equal(u.last.p2.y,upper);assert.deepEqual(u.last.contacts.find(c=>c.id==="tz").hurtVelocity,{x:5,y:5});
 const descent=await waitFight(r=>r.p2.y>upper&&r.p2.y<lower&&r.p2.frame===1046,"source actual positive descent");const land=await waitFight(r=>r.p2.frame===1051&&r.p2.y===lower,"source lower roof land");assert(land.last.p2.x<lowerEdge);const cross=await waitFight(r=>r.p2.x>upperEdge&&r.p2.y>=upper,"actual upper edge crossed");await waitFight(r=>r.p2.frame===1070,"source down");const rest=await idle();assert.equal(rest.last.p1.y,upper);assert([lower,bottom].includes(rest.last.p2.y));
 // Distinct upper layer produces a real miss when facing away.
 await p.keyboard.down("a");await waitFight(r=>r.p1.facing===-1&&r.p1.x<=610&&r.p1.y===upper,"source reverse upper");await p.keyboard.up("a");await idle();await jump(upper-40);const miss=await click("KeyU",r=>r.p1.admitted===103);await waitFight(r=>r.airUShots?.length,"actual reverse detached shot");await idle();const trace=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),miss.last.tick);assert(!trace.some(r=>r.contacts.length));
 const proof=await p.evaluate(()=>__forestAir);assert(proof.draws.some(x=>x[0]==="airj")&&proof.draws.some(x=>x[0]==="airu")&&proof.draws.some(x=>x[0]==="bullet"&&Math.abs(x[3])>.3));assert.deepEqual(proof.audio,[73,27,73,27,84,87,1,6,16,22,84,87]);
 console.log(JSON.stringify({map:"liuhunjie",upper,lower,groundJ:ground.last.p2.hp,roofJ:roofJ.last.p2.hp,jRestY:jrest.last.p2.y,roofU:u.last.p2.hp,descent:descent.last.p2.y,cross:[cross.last.p2.x,cross.last.p2.y],land:[land.last.p2.x,land.last.p2.y],rest:rest.last.p2.y,draw:proof.draws.length,audio:proof.audio}));
}
