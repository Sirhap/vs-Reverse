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
 const media=await observed();
 console.log(JSON.stringify({guardFrames:guardRows.filter((r,i,a)=>r.p2.frame!==a[i-1]?.p2.frame&&r.p2.frame>=883&&r.p2.frame<=890).map(r=>r.p2.frame),block:hit,unguarded,reactions:media.reactions,pcm14:pcm14(media)}));
}
