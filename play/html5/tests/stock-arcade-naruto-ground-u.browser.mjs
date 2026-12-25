import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(base.hostname));const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-arcade-naruto-ground-u.mjs",base).href);
 const result=await p.evaluate(async()=>{
  const m=await import("./stock-arcade-naruto-ground-u.mjs"),pack=await (await import("./original-naruto-ground-u.mjs")).loadOriginalNarutoGroundU();
  const stage={left:0,right:800,playerBottom:600,bottom:600};
  function cast(d){const a=m.narutoUAction(pack,{x:400,y:600,facing:d},408),s=m.spawnNarutoGroundShot(pack,a);if(!s||m.spawnNarutoGroundShot(pack,a)||m.spawnNarutoGroundShot(pack,{...a}))throw Error("duplicate or forged cast");return s;}
  const rows=[];
  for(const d of [1,-1]){
   let shot=cast(d);const origin=shot.x;const r=pack.bulletArea(shot.x,shot.y,d);
   if(m.sampleNarutoGroundShot(pack,shot,{...r,left:r.right})||m.sampleNarutoGroundShot(pack,{...shot},r)||!m.sampleNarutoGroundShot(pack,shot,{...r,left:r.right-.001}))throw Error("edge/ownership");
   const frames=[];for(let i=1;i<=29;i++){shot=m.advanceNarutoGroundShot(pack,shot,i%2===0,stage);frames.push(shot.frame);}
   rows.push([Number((shot.x-origin).toFixed(9)),frames.includes(8),frames.includes(9),m.advanceNarutoGroundShot(pack,shot,true,stage)===null]);
   shot=cast(d);for(let i=3;i;i--){const hit=m.sampleNarutoGroundShot(pack,shot,pack.bulletArea(shot.x,shot.y,d));shot=hit.updated;if(shot.left!==i-1||shot.vecX!==3*d)throw Error("source speed/hit count");}
   if(shot.frame!==10||m.sampleNarutoGroundShot(pack,shot,r))throw Error("hit frame");
   const at=shot.x,impact=[shot.frame];while((shot=m.advanceNarutoGroundShot(pack,shot,true,stage))){impact.push(shot.frame);if(shot.x!==at)throw Error("impact drifts");}
   rows.push(impact);
  }
  pack.dispose();return rows;
 });assert.deepEqual(result,[[217.5,true,false,true],[10,11,12,13,14],[-217.5,true,false,true],[10,11,12,13,14]]);console.log(JSON.stringify(result));
}finally{await b.close();}
