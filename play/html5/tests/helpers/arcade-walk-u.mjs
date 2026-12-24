import assert from "node:assert/strict";
export async function verifyArcadeWalkU(page,owner){
 const state=()=>page.evaluate(id=>window[id].ground,owner),start=await state(),key=page.keyboard;
 async function until(test,label){let g;for(let i=0;i<500;i++){g=await state();if(test(g))return g;if(g.reason)break;await page.clock.runFor(10);}
   throw Error(label+" "+JSON.stringify(g));}
 const directional=process.env.BVN_ARCADE_WALK_U_DIRECTION==="1";
 if(process.env.BVN_ARCADE_WALK_U_PRIORITY==="1"){
   await key.down("j");await key.down("u");
   await until(g=>g.p1.frame===127||g.p1.frame===128,"ordinary J precedes simultaneous U");
   await key.up("j");await key.up("u");const ready=await until(g=>g.p1.pose==="idle","ordinary J returns");
   assert.equal(ready.p2.hp,start.p2.hp);assert.equal(ready.contacts.length,0);
 }
 await key.down("d");const before=await until(g=>g.p1.pose==="walk"&&g.p1.frame>=12,"warm source walk");
 if(!directional)await key.up("d");
 await key.down("u");const entered=await until(g=>g.p1.frame===274||g.p1.frame===275,"walk to actual U without intermediate idle");
 await key.up("u");await key.up("d");assert.equal(entered.p1.x,before.p1.x+3);
 const hit=await until(g=>g.contacts.length===1,"real U hit");assert.equal(hit.p2.hp,start.p2.hp-80);assert.equal(hit.contacts[0].hitType,5);
 if(process.env.BVN_ARCADE_WALK_U_SHOT)await page.screenshot({path:process.env.BVN_ARCADE_WALK_U_SHOT});
 await until(g=>g.p2.pose==="idle"&&g.p1.pose==="idle","source recovery");
 await key.down("d");await until(g=>g.p2.x-g.p1.x<24,"actual catch2 relation");
 await key.down("u");const b=await until(g=>g.reason==="direction-u-catch","genuine grab must not be a projectile");
 await key.up("u");await key.up("d");assert.equal(b.p2.hp,start.p2.hp-80);
 console.log(JSON.stringify({candidateWalkU:start.id,directional,walkFrame:before.p1.frame,priorX:before.p1.x,enteredX:entered.p1.x,entry:entered.p1.frame,hit:hit.contacts[0],close:b.reason}));
}
