import assert from "node:assert/strict";
export async function verifyCandidateDirectionalJ(page, owner){
 const state=()=>page.evaluate(id=>window[id].ground,owner);
 async function until(test,label){let g;for(let n=0;n<1500;n++){g=await state();if(test(g))return g;if(g.reason)break;await page.clock.runFor(10);}
   throw Error(label+" "+JSON.stringify({reason:g.reason,p1:g.p1,p2:g.p2,contacts:g.contacts}));}
 const start=await state();assert(start.p2.x-start.p1.x>140);const key=page.keyboard;
 await key.down("d");await key.down("j");
 const far=await until(g=>g.p1.frame===127||g.p1.frame===128,"far directional J did not enter real 砍1");await key.up("j");await key.up("d");
 await until(g=>g.p1.frame===131,"far active frame");const idle=await until(g=>g.p1.pose==="idle","far J failed to recover");
 assert.equal(idle.p2.hp,start.p2.hp);assert.equal(idle.contacts.length,0);
 await key.down("d");await until(g=>g.p2.x-g.p1.x<=54,"outside grab but in sword range");await key.down("j");
 await until(g=>g.p1.pose==="attack","directional ordinary J not selected");await key.up("j");await key.up("d");
 const hit=await until(g=>g.contacts.length===1,"no real F131 hit");
 assert.equal(hit.contacts[0].frame,131);assert.equal(hit.contacts[0].attacker,"p1");assert.equal(hit.p2.hp,start.p2.hp-40);
 // The next player idle arrives while the victim is still in source
 // actionState 21. Direction + J here cannot select the throw branch.
 await until(g=>g.p1.pose==="idle"&&g.p2.pose==="hurt","source hurt state survives P1's recovery");
 await key.down("d");await key.down("j");
 const hurtFallback=await until(g=>[127,128].includes(g.p1.frame),"directional J during target hurt must fall through");
 await key.up("d");await key.up("j");
 await until(g=>g.p1.pose==="idle"&&g.p2.pose!=="hurt","recover after second slash");
 const beforeClose=await state();
 await key.down("d");await until(g=>g.p2.x-g.p1.x<24,"approach genuine grab");
 await key.down("j");const close=await until(g=>g.reason==="direction-j-catch","eligible grab was silently replaced");await key.up("j");await key.up("d");
 assert.equal(close.contacts.length,beforeClose.contacts.length);
 console.log(JSON.stringify({directionalJ:start.id,farFrame:far.p1.frame,farHp:idle.p2.hp,hit:hit.contacts[0],hurtTargetFrame:hurtFallback.p2.frame,hurtFallbackFrame:hurtFallback.p1.frame,closeBoundary:close.reason}));
}
