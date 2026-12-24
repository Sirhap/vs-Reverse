import assert from "node:assert/strict";
export {observeNarutoAirK} from "./training-naruto-air-k.mjs";
export async function verifyNarutoRoofDrop({p,cdp,waitFight}){
 const w=async(f,why)=>(await waitFight(f,why)).last,media=()=>p.evaluate(()=>__narutoAirK);
 await w(r=>r.p2.y===570&&r.p2.frame===1,"initial grounded Naruto");
 await p.keyboard.down("Numpad2");await w(r=>r.p2.y<540,"physical K");await p.keyboard.up("Numpad2");
 await p.keyboard.down("ArrowRight");await w(r=>r.p2.x>737,"air steer above right rooftop");await p.keyboard.up("ArrowRight");
 const roof=await w(r=>r.p2.frame===1&&r.p2.y<500,"actual rooftop");
 const before=await media();
 await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad2");
 const dropped=await w(r=>r.narutoJump?.event==="drop"&&r.p2.frame===69,"original S+K drop");
 assert.equal(dropped.narutoJump.jumpTimes,0);
 await p.keyboard.up("Numpad2");await p.keyboard.up("ArrowDown");
 const end=await w(r=>r.p2.frame===1&&r.p2.y===570,"native landing");
 const rows=await p.evaluate(w=>bvnStockTrainingFightEvidence.rows.filter(r=>r.world>w).map(r=>({y:r.p2.y,fx:r.narutoJump?.event,frame:r.p2.frame,child:r.narutoJump?.childFrame})),roof.world);
 assert.deepEqual(rows.filter(r=>["launch","air-launch","land"].includes(r.fx)).map(r=>r.fx),["land"]);
 assert(rows.every(r=>r.y>=roof.p2.y));assert.equal(new Set(rows.filter(r=>r.frame===69).map(r=>r.child)).size,4);
 assert.deepEqual((await media()).sounds.slice(before.sounds.length),[17]);
 await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad2");await w(r=>r.p2.frame===1018&&r.p2.guarding,"main floor retains original guard");
 await p.clock.runFor(220);await p.keyboard.up("Numpad2");await p.keyboard.up("ArrowDown");await w(r=>r.p2.frame===1&&r.p2.y===570,"main floor released");
 // A second actual rooftop visit: hold touch S until the source guard
 // animation is fully settled, then add a second touch for K without releasing S.
 await p.keyboard.down("Numpad2");await w(r=>r.p2.y<540,"physical K to return to roof");await p.keyboard.up("Numpad2");
 const secondRoof=await w(r=>r.p2.frame===1&&r.p2.y<500,"actual rooftop again");
 const touch=async(key,id)=>{const b=await p.locator(`#local-duel-controls [data-key="${key}"]`).boundingBox();assert(b?.width&&b.height);return {id,x:b.x+b.width/2,y:b.y+b.height/2}};
 const s=await touch("ArrowDown",11),k=await touch("Numpad2",12);
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[s]});
 const guard=await w(r=>r.p2.frame===1018&&r.p2.guarding&&r.p2.down,"roof warm original guard");
 assert.equal(guard.p2.y,secondRoof.p2.y);
 const guardBefore=await media();
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[s,k]});
 const guardDrop=await w(r=>r.narutoJump?.event==="drop"&&r.p2.frame===69,"guard granted original S+K drop");
 assert.deepEqual([guardDrop.p2.guarding,guardDrop.p2.actionState,guardDrop.narutoJump.jumpTimes],[false,20,0]);
 await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 const guardEnd=await w(r=>r.p2.frame===1&&r.p2.y===570,"guard drop native landing");
 const guardRows=await p.evaluate(w=>bvnStockTrainingFightEvidence.rows.filter(r=>r.world>w).map(r=>({
  y:r.p2.y,fx:r.narutoJump?.event,frame:r.p2.frame,child:r.narutoJump?.childFrame,guarding:r.p2.guarding,actionState:r.p2.actionState,
 })),guardDrop.world-1);
 assert.deepEqual(guardRows.filter(r=>["launch","air-launch","land"].includes(r.fx)).map(r=>r.fx),["land"]);
 assert(guardRows.every(r=>r.y>=guard.p2.y&&!r.guarding));
 assert(guardRows.filter(r=>r.frame!==1).every(r=>r.actionState===20));assert.equal(guardEnd.p2.actionState,0);
 assert.equal(new Set(guardRows.filter(r=>r.frame===69).map(r=>r.child)).size,4);
 const guardMedia=await media();assert.deepEqual(guardMedia.sounds.slice(guardBefore.sounds.length),[17]);
 const painted=guardMedia.draws.slice(guardBefore.draws.length);
 assert(painted.some(r=>r[0]==="land"));
 assert(painted.some(r=>r[0]==="actor"&&r[1]===223)&&painted.some(r=>r[0]==="actor"&&r[1]===297));
 console.log(JSON.stringify({narutoGuardRoofDrop:true,source:guard.p2.y,destination:guardEnd.p2.y,
   frame:69,children:4,onlyLandingSound:17,actionState:[20,0],nativeTwoTouch:true}));
 console.log(JSON.stringify({narutoRoofDrop:true,source:roof.p2.y,destination:end.p2.y,frame:69,children:4,onlyLandingSound:17,mainFloorGuard:true}));
}
