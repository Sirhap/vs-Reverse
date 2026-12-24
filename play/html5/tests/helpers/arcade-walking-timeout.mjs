import assert from "node:assert/strict";

// Never set the fighters, clock, or round. Use the user's 30 second option,
// then hold A through the true zero wall against the selected Level 1 CPU.
export async function verifyCandidateWalkingTimeout(page,owner){
 const read=()=>page.evaluate(id=>window[id].ground,owner),start=await read();
 let g=start,life=[g.p1.hp,g.p2.hp];
 async function advance(ms){await page.clock.runFor(ms);g=await read();assert.equal(g.reason,null,JSON.stringify(g));}
 for(let i=0;i<100&&g.time>2;i++)await advance(450);
 for(let i=0;i<100&&g.time===2;i++)await advance(16);assert.equal(g.time,1);
 await advance(894);assert.equal(g.time,1);
 await page.keyboard.down("a");
 let prior,frames=[];
 while(g.phase==="battle"&&frames.length<64){prior=g;await advance(8);frames.push([g.tick,g.time,g.p1.pose,g.p1.x,g.p2.x]);}
 assert.equal(g.phase,"time-over",JSON.stringify(frames));
 assert.equal(prior.p1.pose,"walk");
 assert.equal(g.p1.x,prior.p1.x-3,"spend previous raw Ichigo walk velocity exactly once at zero");
 assert.equal(prior.p2.pose,"walk");
 const speed={sasuke:8,sakura:6,lee:10,kakashi:10,neji:8}[g.id];
 assert.equal(g.p2.x,prior.p2.x+prior.p2.facing*speed/2,"CPU pays its own previous walk speed");
 assert.equal(g.p1.pose,"idle");assert.equal(g.p2.pose,"idle");
 assert.deepEqual([g.p1.hp,g.p2.hp,g.contacts.length],[...life,0]);
 const x=g.p1.x;await page.keyboard.down("j");await advance(200);
 assert.equal(g.p1.pose,"idle");assert.equal(g.p1.x,x);assert.equal(g.contacts.length,0);
 await page.keyboard.up("j");await page.keyboard.up("a");
 for(let i=0;i<180&&g.round===1;i++)await advance(66);
 assert.equal(g.round,2);assert.equal(g.phase,"battle");assert.equal(g.time,30);
 assert.deepEqual([g.settle.p1Wins,g.settle.p2Wins,g.p1.hp,g.p2.hp],[0,0,...life]);
 assert.deepEqual([g.p1.x,g.p2.x],[start.p1.x,start.p2.x]);
 console.log(JSON.stringify({candidateWalkTime:g.id,priorX:prior.p1.x,zeroX:x,cpuPriorX:prior.p2.x,cpuPaid:prior.p2.facing*speed/2,next:g.round,marks:[g.settle.p1Wins,g.settle.p2Wins]}));
}
