import assert from "node:assert/strict";
export async function exerciseDidalaGuard({p,c}){
 const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
 const rows=from=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),from);
 async function wait(pred,label){for(let i=0;i<600;i++){const r=await read();if(pred(r))return r;await p.clock.runFor(22);}throw Error(label+" "+JSON.stringify(await read()));}
 async function waitRows(from,pred,label){for(let i=0;i<600;i++){const rs=await rows(from);if(pred(rs))return rs;await p.clock.runFor(22);}throw Error(label+" "+JSON.stringify(await read()));}
 const contactSummary=list=>list.map(h=>({id:h.id,kind:h.kind,attacker:h.attacker,target:h.target,sourceFrame:h.sourceFrame,hpBefore:h.hpBefore,hpAfter:h.hpAfter,chip:h.chip,energyCost:h.energyCost}));
 function singleK1Contact(list,label){
  console.log(label+" contacts",JSON.stringify(contactSummary(list)));
  const k1=list.filter(h=>h.id==="k1");
  assert.equal(k1.length,1,`duplicate or missing k1 in ${label}: ${JSON.stringify(contactSummary(list))}`);
  assert.equal(list.length,1,`extra contacts in ${label}: ${JSON.stringify(contactSummary(list))}`);
  return k1[0];
 }
 const idle=()=>wait(r=>r.p1.pose==="idle"&&r.p2.pose==="idle"&&r.p1.hp===1000&&r.p2.hp===1000&&r.p2.frame===1,"restored");
 const observed=()=>p.evaluate(()=>({...window.didalaObserved,pcm:[...window.didalaObserved.pcm]}));
 const pcm14=m=>m.pcm.filter(a=>a.join()==="22050,1,13824").length;
 const approach=async(gap=31)=>{const r=await idle(),dir=r.p2.x>r.p1.x?"ArrowLeft":"ArrowRight";await p.keyboard.down(dir);await wait(r=>Math.abs(r.p2.x-r.p1.x)<=gap,"approach");await p.keyboard.up(dir);return idle();};
 await approach();
 const base=await observed(),start=(await read()).tick;
 await p.keyboard.down("ArrowDown");
 const guard=await wait(r=>r.p2.active==="didala-guard"&&r.p2.pose==="guard"&&r.p2.frame===886,"keyboard guard hold");
 if(process.env.BVN_CAPTURE)await p.screenshot({path:process.env.BVN_CAPTURE+"-guard.png"});
 const beforeBlock=await observed(),blockStart=guard.tick;
 await p.keyboard.down("KeyJ");
 await wait(r=>r.p1.pose==="attack"&&r.p1.frame<131,"P1 J startup");
 await p.keyboard.up("KeyJ");
 const blockRows=await waitRows(blockStart,rs=>rs.some(r=>r.contacts?.length),"guarded Ichigo J");
 assert(blockRows.some(r=>r.xzJ4?.effects?.some(e=>e.source===571)),"original #571 guard art");
 assert(blockRows.some(r=>r.xzJ4?.cues?.includes(14)),"original #14 guard cue");
 await p.clock.runFor(160);
 const afterBlock=await observed();
 assert.equal(pcm14(afterBlock),pcm14(beforeBlock)+1,"one real #14 guard sound");
 assert(afterBlock.reactions>base.reactions,"Didala guard reaction art drawn");
 await p.keyboard.up("ArrowDown");
 const recovery=await wait(r=>r.p2.pose==="guard-recovery"&&r.p2.frame===890,"keyboard recovery F890");
 if(process.env.BVN_CAPTURE)await p.screenshot({path:process.env.BVN_CAPTURE+"-recovery.png"});
 await wait(r=>r.p2.active==="move"&&r.p2.pose==="idle"&&r.p2.frame===1,"keyboard guard end");
 const guardRows=await rows(start);
 const firstGuard=guardRows.find(r=>r.p2.active==="didala-guard");
 assert(firstGuard&&[883,884].includes(firstGuard.p2.frame),"F883 guard entry");
 assert(guardRows.some(r=>r.p2.frame===884)&&guardRows.some(r=>r.p2.frame===885)&&guardRows.some(r=>r.p2.frame===886),"guard frames 884-886");
 assert(guardRows.some(r=>r.p2.pose==="guard-recovery"&&r.p2.frame===890),"F890 recovery");
 await idle();
 const blockTrace=await rows(blockStart);
 const hit=singleK1Contact(blockTrace.flatMap(r=>r.contacts??[]),"keyboard block");
 console.log("keyboard block",JSON.stringify(hit));
 assert.deepEqual([hit.kind,hit.sourceFrame,hit.hitType,hit.effectType,hit.chip,hit.extraChip,hit.energyCost,hit.hpBefore,hit.hpAfter,hit.energyBefore,hit.energyAfter,hit.holdAnimation,hit.hitGap,hit.vectorX,hit.dampingX],["block",131,1,2,2,0,8,1000,998,100,92,5,4,3,1]);
 // Release without guarding: the same Ichigo J now deals full 40 damage.
 await approach();
 const unguardedStart=(await read()).tick;
 await p.keyboard.down("KeyJ");
 await wait(r=>r.p1.pose==="attack"&&r.p1.frame<131,"P1 J startup");
 await p.keyboard.up("KeyJ");
 await waitRows(unguardedStart,rs=>rs.some(r=>r.contacts?.length),"unguarded Ichigo J");
 await idle();
 const unguardedRows=await rows(unguardedStart);
 const unguarded=singleK1Contact(unguardedRows.flatMap(r=>r.contacts??[]),"unguarded");
 console.log("unguarded",JSON.stringify(unguarded));
 assert.deepEqual([unguarded.kind,unguarded.sourceFrame,unguarded.hpBefore,unguarded.hpAfter],["hit",131,1000,960]);
 assert(!unguardedRows.some(r=>r.p2.active==="didala-guard"),"no guard on unguarded hit");
 // Touch guard hold/release uses the visible P2 ArrowDown control.
 const cdp=await c.newCDPSession(p);
 const guardBox=await p.locator('#local-duel-controls .p2 button[data-key="ArrowDown"]:visible').boundingBox();assert(guardBox);
 const guardPoint={id:1,x:guardBox.x+guardBox.width/2,y:guardBox.y+guardBox.height/2};
 const touchStart=pts=>cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:pts});
 const touchEnd=()=>cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 await touchStart([guardPoint]);
 await wait(r=>r.p2.active==="didala-guard"&&r.p2.frame===886,"touch guard hold");
 await touchEnd();
 await wait(r=>r.p2.pose==="guard-recovery"&&r.p2.frame===890,"touch recovery F890");
 await idle();
 // Guard grants S+J/S+U: hold down, then press Numpad1, leaving guard into 砍技1.
 await approach(60);
 await p.keyboard.down("ArrowDown");
 await wait(r=>r.p2.active==="didala-guard"&&r.p2.frame===886,"guard before S+J");
 const cancelStart=(await read()).tick;
 await p.keyboard.down("Numpad1");
 const cancel=await wait(r=>r.p2.active==="candidate-j"&&r.p2.frame>=215&&r.p2.frame<=245,"guard S+J");
 await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowDown");
 console.log("guard direction",cancel.p2.frame);
 await idle();
 const cancelRows=await rows(cancelStart);
 assert(cancelRows.some(r=>r.p2.frame===215||r.p2.frame===216),"S+J original start");
 const cancelContacts=cancelRows.flatMap(r=>r.contacts??[]);
 console.log("guard S+J contacts",JSON.stringify(contactSummary(cancelContacts)));
 assert.equal(cancelContacts.length,1,"exactly one guard S+J contact until idle");
 assert(cancelContacts[0].id==="kj1"&&cancelContacts[0].hpAfter===920,"guard S+J real hit");
 // Touch S+J direction move still starts 砍技1 and is not swallowed by guard.
 await approach(60);
 const dirBox=await p.locator('#local-duel-controls .p2 button[data-key="Numpad1"]:visible').boundingBox();assert(dirBox);
 const dirPoint={id:2,x:dirBox.x+dirBox.width/2,y:dirBox.y+dirBox.height/2},touchDirStart=(await read()).tick;
 await touchStart([guardPoint,dirPoint]);
 const touchDir=await wait(r=>r.p2.active==="candidate-j"&&r.p2.frame>=215&&r.p2.frame<=245,"touch S+J direction");
 await touchEnd();
 console.log("touch direction",touchDir.p2.frame);
 await wait(r=>r.p2.pose==="idle"&&r.p2.frame===1,"touch S+J end");
 await idle();
 const touchRows=await rows(touchDirStart);
 assert(touchRows.some(r=>r.p2.frame===215||r.p2.frame===216),"touch S+J original start");
 const touchContacts=touchRows.flatMap(r=>r.contacts??[]);
 console.log("touch S+J contacts",JSON.stringify(contactSummary(touchContacts)));
 assert.equal(touchContacts.length,1,"exactly one touch S+J contact until idle");
 assert(touchContacts[0].id==="kj1"&&touchContacts[0].hpAfter===920,"touch S+J real hit");
 // Natural stamina drain through real blocks: last block at energy 8..15 stays block, then energy<8 breaks.
 const pcm6=m=>m.pcm.filter(a=>a.join()==="11025,1,9216").length;
 await approach();
 await wait(r=>r.p2.energy===100,"P2 stamina full before break series");
 await p.keyboard.down("ArrowDown");
 await wait(r=>r.p2.active==="didala-guard"&&r.p2.pose==="guard"&&r.p2.frame===886,"guard hold before break series");
 const seriesStart=(await read()).tick;
 let coveredTick=seriesStart-1,sessionContacts=[],boundaryBlock=null,boundaryBlockStopped=0,breakHit=null,breakRows=null,breakBeforeObs=null;
 for(let jab=1;jab<=20;jab++){
  let r=await wait(r=>r.p1.pose==="idle"&&r.p1.frame===1&&r.p1.vecX===0&&r.p2.active==="didala-guard"&&r.p2.pose==="guard"&&r.p2.vecX===0,"P1 idle and P2 guard before jab "+jab);
  if(Math.abs(r.p2.x-r.p1.x)>36){
   const dir=r.p2.x>r.p1.x?"KeyD":"KeyA";
   await p.keyboard.down(dir);
   await wait(r=>Math.abs(r.p2.x-r.p1.x)<=32,"P1 step into guard reach "+jab);
   await p.keyboard.up(dir);
   await wait(r=>r.p1.pose==="idle"&&r.p1.frame===1&&r.p1.vecX===0&&r.p2.active==="didala-guard"&&r.p2.pose==="guard"&&r.p2.vecX===0,"P1 settled before jab "+jab);
  }
  const obsBeforeJab=await observed(),jabStart=(await read()).tick;
  await p.keyboard.down("KeyJ");
  await wait(r=>r.p1.pose==="attack"&&r.p1.frame<131,"P1 J startup jab "+jab);
  await p.keyboard.up("KeyJ");
  await waitRows(jabStart,rs=>rs.some(x=>x.contacts?.length),"contact on jab "+jab);
  await p.clock.runFor(160);
  let tickNow=(await read()).tick;
  const preliminary=(await rows(coveredTick+1)).filter(x=>x.tick<=tickNow).flatMap(x=>x.contacts??[]);
  if(preliminary.some(h=>h.kind==="break")){
   await p.keyboard.up("ArrowDown");
   const returned=await wait(r=>r.p2.active==="move"&&r.p2.pose==="idle"&&r.p2.frame===1,"P2 return to idle after break");
   tickNow=returned.tick;
  }
  const segRows=(await rows(coveredTick+1)).filter(x=>x.tick<=tickNow),segContacts=segRows.flatMap(x=>x.contacts??[]);
  coveredTick=tickNow;sessionContacts.push(...segContacts);
  const brk=segContacts.find(h=>h.kind==="break");
  if(!brk){
   assert.equal(segContacts.length,1,`one contact before break on jab ${jab}: ${JSON.stringify(contactSummary(segContacts))}`);
   assert.equal(segContacts[0].kind,"block");
   const h=segContacts[0],crow=segRows.find(x=>x.contacts?.length),afterC=segRows.slice(segRows.indexOf(crow)+1);
   let f=0;while(f<afterC.length&&afterC[f].worldRan===false&&afterC[f].world===crow.world)f++;
   boundaryBlock=h;boundaryBlockStopped=f;
   assert(afterC[f]?.worldRan===true,"ordinary block freeze thawed inside observed window");
   continue;
  }
  assert.equal(segContacts.length,1,`only the break contact from break jab until return: ${JSON.stringify(contactSummary(segContacts))}`);
  breakRows=segRows;breakHit=singleK1Contact(segContacts,"break until return");
  assert.equal(sessionContacts.length,jab,"total session contacts equal jab count without duplicates");
  assert(sessionContacts.slice(0,-1).every(h=>h.id==="k1"&&h.kind==="block"),"all pre-break contacts are single blocks");
  breakBeforeObs=obsBeforeJab;
  break;
 }
 assert(breakHit,"reached a real guard break within 20 real blocks");
 await p.keyboard.up("ArrowDown");
 await idle();
 const breakObsAfter=await observed(),beforeBreakObs=breakBeforeObs;
 assert(boundaryBlock,"had a boundary block immediately before break");
 assert(sessionContacts.at(-2)===boundaryBlock&&boundaryBlock.kind==="block");
 assert(boundaryBlock.energyBefore>=8&&boundaryBlock.energyBefore<16,"boundary block energy in [8,16)");
 assert.deepEqual([boundaryBlock.chip,boundaryBlock.extraChip,boundaryBlock.energyCost,boundaryBlock.hpBefore-boundaryBlock.hpAfter,boundaryBlock.energyAfter,boundaryBlock.holdAnimation,boundaryBlock.hitGap],[2,0,8,2,boundaryBlock.energyBefore-8,5,4]);
 assert.equal(boundaryBlockStopped,2,"boundary block keeps 3-tier freeze (2 stopped rows)");
 assert(breakHit.energyBefore>=0&&breakHit.energyBefore<8,"break energyBefore below 8");
 assert.equal(breakHit.kind,"break");assert.equal(breakHit.sourceFrame,131);
 assert.equal(breakHit.chip,2);assert.equal(breakHit.extraChip,4);
 assert.equal(breakHit.hpAfter,breakHit.hpBefore-6);assert.equal(breakHit.hpBefore-breakHit.hpAfter,6);
 assert.equal(breakHit.energyCost,8);assert.equal(breakHit.energyAfter,0);
 assert.equal(breakHit.hitGap,4);assert.equal(breakHit.holdAnimation,42);
 assert.equal(Math.abs(breakHit.vectorX),5);assert.equal(breakHit.vectorX,5*breakHit.facing);
 const contactRow=breakRows.find(r=>r.contacts?.some(c=>c.kind==="break")),ci=breakRows.indexOf(contactRow);
 assert(contactRow.worldRan===true);
 const afterContact=breakRows.slice(ci+1);
 let stopped=0;while(stopped<afterContact.length&&afterContact[stopped].worldRan===false&&afterContact[stopped].world===contactRow.world)stopped++;
 assert.equal(stopped,29,"30-tier break hitstop holds world on 29 following rows");
 assert.equal(afterContact[stopped]?.worldRan,true);assert.equal(afterContact[stopped]?.world,contactRow.world+1);
 assert(contactRow.xzJ4.effects.some(e=>e.source===571)&&contactRow.xzJ4.effects.some(e=>e.source===679),"break impact frame has both #571 and #679");
 assert(contactRow.xzJ4.cues.includes(14)&&contactRow.xzJ4.cues.includes(6),"break impact frame cues #14 and #6");
 assert(breakRows.some(r=>r.xzJ4?.effects?.some(e=>e.source===679)),"#679 persists beyond impact frame");
 assert(!breakRows.slice(ci+1).some(r=>r.p2.active==="didala-guard"),"guard not re-entered after break until return");
 const hurtFrames=[...new Set(breakRows.filter(r=>r.p2.active==="didala-guard-break").map(r=>r.p2.frame))].sort((a,b)=>a-b);
 assert.deepEqual(hurtFrames,[907,908,909,910,911,912,913,914],"break hurt frames F907-F914 before recovery");
 assert(breakRows.some(r=>r.p2.pose==="guard-recovery")===false,"break recovers through hurt not guard recovery");
 const shakeXValues=afterContact.map(r=>r.xzJ4?.shakeX).filter(v=>typeof v==="number");
 assert(shakeXValues.some(v=>v!==0),"break_def horizontal shake produces non-zero shakeX");
 assert(shakeXValues.some(v=>Math.abs(v)===6),"break_def shakeX reaches power 6");
 assert.equal(pcm14(breakObsAfter),pcm14(beforeBreakObs)+1,"break plays #14 guard sound once");
 assert.equal(pcm6(breakObsAfter),pcm6(beforeBreakObs)+1,"break plays #6 break_def sound once");
 console.log("guard break verified",JSON.stringify({blocks:sessionContacts.length-1,boundaryBlock,boundaryBlockStopped,breakHit,freeze30StoppedRows:stopped,hurtFrames,shakeXPeak:Math.max(...shakeXValues.map(Math.abs)),pcm6Delta:pcm6(breakObsAfter)-pcm6(beforeBreakObs)}));
 // Guard grant S+U (Numpad4 skill): original 招2 F334-F378 and return to standing.
 await approach(60);
 await p.keyboard.down("ArrowDown");
 await wait(r=>r.p2.active==="didala-guard"&&r.p2.pose==="guard"&&r.p2.frame===886,"guard before S+U");
 const suStart=(await read()).tick;
 await p.keyboard.down("Numpad4");
 const isSuRow=r=>r.p2.active==="candidate-j"&&r.p2.pose==="attack"&&r.p2.frame>=334&&r.p2.frame<=378;
 const suEnter=await wait(isSuRow,"guard S+U enters 招2");
 await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowDown");
 const suIdle=await idle(),suRows=(await rows(suStart)).filter(r=>r.tick<=suIdle.tick);
 assert.equal(suIdle.p2.active,"move");
 const suAttackFrames=suRows.filter(r=>r.p2.active==="candidate-j"&&r.p2.pose==="attack").map(r=>r.p2.frame);
 assert([334,335].includes(suAttackFrames[0]),"S+U original start F334 (or F335 on entry animation tick)");
 const suFirstFrame=suAttackFrames[0],suFrames=[...new Set(suRows.filter(isSuRow).map(r=>r.p2.frame))].sort((a,b)=>a-b);
 assert.deepEqual(suFrames,Array.from({length:379-suFirstFrame},(_,i)=>suFirstFrame+i),"S+U runs continuous original 招2 frames through F378");
 const suFirst=suRows.findIndex(isSuRow);
 assert(!suRows.slice(suFirst).some(r=>r.p2.active==="didala-guard"),"no guard re-entry during S+U");
 const suContacts=suRows.flatMap(r=>r.contacts??[]);
 console.log("guard S+U verified",JSON.stringify({entryFrame:suEnter.p2.frame,firstFrame:suFrames[0],lastFrame:suFrames.at(-1),contacts:suContacts.map(c=>({id:c.id,kind:c.kind,sourceFrame:c.sourceFrame,hpBefore:c.hpBefore,hpAfter:c.hpAfter,detachedSymbol:c.detachedSymbol}))}));
 assert(suContacts.every(c=>c.attacker==="p2"&&c.target==="p1"&&!["block","break"].includes(c.kind)),"S+U contacts are only P2 attacks on P1, never guard");
 // Rear-hit counterexample: P2 guard faces right away from P1 on its left; both face +1.
 await approach(28);
 let rr=await read();
 if(rr.p1.facing!==1){
  await p.keyboard.down("KeyD");await wait(r=>r.p1.facing===1,"P1 turns right");await p.keyboard.up("KeyD");await idle();
 }
 if(rr.p2.x<=rr.p1.x+8){
  await p.keyboard.down("ArrowRight");await wait(r=>r.p2.x>r.p1.x+20,"P2 steps to P1 right");await p.keyboard.up("ArrowRight");await idle();
  await approach(28);
 }
 rr=await read();assert(rr.p2.x>rr.p1.x+5&&rr.p1.facing===1,"rear starting geometry");
 await p.keyboard.down("ArrowRight");await p.keyboard.down("ArrowDown");
 await wait(r=>r.p2.active==="didala-guard"&&r.p2.pose==="guard"&&r.p2.frame===886&&r.p2.facing===1&&r.p1.facing===1&&r.p2.x>r.p1.x+5&&r.p1.pose==="idle"&&r.p1.frame===1,"warmed rear-facing guard");
 const rearStart=(await read()).tick,rearBeforeObs=await observed();
 await p.keyboard.down("KeyJ");
 await wait(r=>r.p1.pose==="attack"&&r.p1.frame<131,"P1 J startup on rear");
 await p.keyboard.up("KeyJ");
 await waitRows(rearStart,rs=>rs.some(r=>r.contacts?.length),"rear contact");
 await p.keyboard.up("ArrowDown");await p.keyboard.up("ArrowRight");
 const rearReturn=await wait(r=>r.p2.active==="move"&&r.p2.pose==="idle"&&r.p2.frame===1&&r.p1.pose==="idle"&&r.p1.frame===1,"P2 return to idle after rear hit");
 const rearRows=(await rows(rearStart)).filter(r=>r.tick<=rearReturn.tick);
 const rearHit=singleK1Contact(rearRows.flatMap(r=>r.contacts??[]),"rear guard contact until return");
 const rearContactRow=rearRows.find(r=>r.contacts?.length);
 assert.equal(rearHit.kind,"hit");assert.notEqual(rearHit.kind,"block");assert.notEqual(rearHit.kind,"break");
 assert.equal(rearHit.sourceFrame,131);assert.equal(rearHit.hpBefore,1000);assert.equal(rearHit.hpAfter,960);
 assert(rearContactRow.p2.x>rearContactRow.p1.x+5&&rearContactRow.p1.facing===1&&rearContactRow.p2.facing===1,"stockGuardRearHit geometry and facings at impact");
 assert(rearContactRow.p2.active!=="didala-guard"&&rearContactRow.p2.hp===960,"P2 knocked out of guard into full hit");
 assert(!rearRows.some(r=>r.xzJ4?.effects?.some(e=>e.source===571)),"no #571 guard spark on rear hit");
 await idle();
 const rearAfterObs=await observed();
 assert.equal(pcm14(rearAfterObs),pcm14(rearBeforeObs),"no #14 guard sound on rear hit");
 console.log("rear guard hit verified",JSON.stringify({hit:rearHit,impactFacing:[rearContactRow.p1.facing,rearContactRow.p2.facing],dx:rearContactRow.p2.x-rearContactRow.p1.x,pcm14Delta:pcm14(rearAfterObs)-pcm14(rearBeforeObs)}));
 const media=await observed();
 console.log(JSON.stringify({guardFrames:guardRows.filter((r,i,a)=>r.p2.frame!==a[i-1]?.p2.frame&&r.p2.frame>=883&&r.p2.frame<=890).map(r=>r.p2.frame),block:hit,unguarded,reactions:media.reactions,pcm14:pcm14(media)}));
}
