import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname));const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/stock-chad-down-u.mjs",url).href);
 const samples=await p.evaluate(async()=>{
  const R=await import("./original-stock-chad.mjs"),M=await import("./stock-chad-down-u.mjs"),S=await import("./xianshi-stage.mjs");
  const pack=await R.loadOriginalChadDownU(),out=[];
  for(const [x,y] of [[480,570],[210,S.XIANSHI_STAGE.floors[0].y]])for(const d of [-1,1]){
   const a={id:"chad",actorSymbol:541,x,y,facing:d,vecY:0,inAir:false,grounded:true,actionState:0,alive:true,active:"move",pose:"idle"};
   let q=M.enterChadDownU(pack,a,{down:true,skill:true},{enabled:true}),clocks=[],qi=0,sounds=[],hits=[],stopped=[],touch=null,grants=[];
   if(!q||M.enterChadDownU(pack,a,{skill:true,up:true},{enabled:true})||M.enterChadDownU(pack,{...a,grounded:false},{down:true,skill:true},{enabled:true}))throw Error("admission");
   for(let i=0;i<250&&q.pose!=="idle";i++){
    const prev=q,animation=i%2===1;if(M.stepChadDownU(pack,q,{worldRan:false,animation:true})!==q)throw Error("pause");
    q=M.stepChadDownU(pack,q,{animation,stage:S.XIANSHI_STAGE});qi+=q.qiDelta;
    if(q.soundFrame)sounds.push([q.frame,pack.sound(q.frame).length]);if(q.frame===369)stopped.push([q.x,q.y]);if(q.event==="floor-impact")touch=[prev.inAir,q.inAir,q.x,q.y,q.frame,q.shadow,q.vecX];
    if(q.followGrant)grants.push(q.frame);if(!clocks.includes(q.frame))clocks.push(q.frame);const h=M.readChadDownUHitVO(pack,q);if(h&&!hits.some(v=>v[0]===q.frame))hits.push([q.frame,h.power,h.isBreakDef]);
   }
   out.push({x,y,d,qi,sounds,hits,stopped,touch,grants:[...new Set(grants)],end:[q.frame,q.pose,q.x,q.y],clocks});
  }return out;
 });
 console.log(JSON.stringify(samples));for(const v of samples){assert.deepEqual(v.sounds,[[361,17280],[373,16232]]);assert.equal(v.qi,15);
  assert.deepEqual(v.hits,[[372,80,true],[373,80,true]]);assert(v.stopped.length>=2&&v.stopped[0][0]!==v.stopped.at(-1)[0]);assert(v.touch[0]&&!v.touch[1]&&v.touch[4]===372&&!v.touch[5]&&v.touch[6]===0);
  assert.deepEqual(v.grants,[385,386,387,388,389,390,391]);assert.deepEqual(v.end.slice(0,2),[1,"idle"]);assert(!v.clocks.includes(370)&&!v.clocks.includes(371));}
}finally{await b.close();}
