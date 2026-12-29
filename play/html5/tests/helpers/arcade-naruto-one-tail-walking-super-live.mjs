import assert from "node:assert/strict";
export async function trialOneTailWalkingSuper(p,{read,run}){
 let r=await read();assert.equal(r.qi,0);await p.keyboard.down("s");await p.keyboard.down("i");for(let n=0;n<60&&r.phase!=="naruto-yw-guard";n++)r=await run(7);assert(r.phase==="naruto-yw-guard"&&r.qi===0);await p.keyboard.up("s");await p.keyboard.up("i");for(let n=0;n<100&&r.phase!=="naruto-yw-move";n++)r=await run(10);assert(r.phase==="naruto-yw-move");
 await p.keyboard.down("s");await p.keyboard.down("u");for(let n=0;n<1200&&r.qi<300;n++)r=await run(110);await p.keyboard.up("u");await p.keyboard.up("s");
 for(let n=0;n<280&&(r.phase!=="naruto-yw-move"||r.vpose!=="idle");n++)r=await run(12);assert.equal(r.qi,300);
 const direction=r.x>1200?"a":"d";await p.keyboard.down(direction);for(let n=0;n<40&&r.pose!=="walk";n++)r=await run(8);assert.equal(r.pose,"walk");
 await p.keyboard.down("s");await p.keyboard.down("i");let guarded=false;for(let n=0;n<24;n++){r=await run(4);assert.equal(r.qi,300);if(r.phase==="naruto-yw-guard"){guarded=true;break;}assert.equal(r.pose,"walk");}assert(guarded);
 const guard=r.frame;await p.keyboard.up(direction);let cast=false;for(let n=0;n<50;n++){r=await run(5);if(r.phase==="naruto-yw-si"){cast=true;break;}assert.equal(r.phase,"naruto-yw-guard");}
 assert(cast&&r.qi===0&&!r.guard);const entered=r.frame;await p.keyboard.up("i");await p.keyboard.up("s");let face=false;for(let n=0;n<1000;n++){r=await run(12);face||=r.face>=2;if(r.phase==="naruto-yw-move"&&r.vpose==="idle")break;}
 assert(face&&r.frame===1&&r.phase==="naruto-yw-move");console.log(JSON.stringify({walkingDenial:"guard-first",guard,entered,qi:r.qi,face}));
}
