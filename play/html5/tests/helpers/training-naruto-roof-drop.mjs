import assert from "node:assert/strict";
export {observeNarutoAirK} from "./training-naruto-air-k.mjs";
export async function verifyNarutoRoofDrop({p,waitFight}){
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
 console.log(JSON.stringify({narutoRoofDrop:true,source:roof.p2.y,destination:end.p2.y,frame:69,children:4,onlyLandingSound:17,mainFloorGuard:true}));
}
