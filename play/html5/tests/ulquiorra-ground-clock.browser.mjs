import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const page=await b.newPage();await page.goto(new URL("core/original-stock-ulquiorra.mjs",url).href);
const r=await page.evaluate(async()=>{const med=await import("./original-stock-ulquiorra.mjs"),m=await import("./stock-ulquiorra-ground.mjs"),entry={};for(const g of med.ULQUIORRA_GROUND_GROUPS)entry[g]=await med.loadOriginalUlquiorraGround(g);const inputs={"down-j":{down:true,attack:true},"up-j":{up:true,attack:true},u:{skill:true},"down-u":{down:true,skill:true},"up-u":{up:true,skill:true}},out=[];
 for(const d of [-1,1])for(const g of med.ULQUIORRA_GROUND_GROUPS){const a={id:"ulquiorra",actorSymbol:373,slot:"p2",alive:true,grounded:true,x:400,y:570,facing:d,active:"move",actionState:0,pose:"idle",vecX:0};const target={x:500,y:570},stage={right:1000};
  let s=m.enterUlquiorraGround(entry,a,inputs[g]),qi=s.qiDelta,cues=[],hits=[],teleport=[],slow=[],grants=[];
  if(m.enterUlquiorraGround(entry,{...a,grounded:false,inAir:true},inputs[g]))throw Error("air gate");
  for(let n=0;n<120&&s.pose!=="idle";n++){const before=s;s=m.stepUlquiorraGround(entry[g],s,{animation:n%2===0,target,stage});
   if(s.frame!==before.frame){qi+=s.qiDelta;if(s.soundFrame)cues.push(s.soundFrame);const h=m.readUlquiorraGroundHitVO(entry[g],s);if(h)hits.push([s.frame,h.id,h.power,h.hitType,h.hurtType]);if(s.slowCue)slow.push(s.frame);if(s.teleported&&!before.teleported)teleport.push([s.frame,s.x,s.y,s.facing]);const granted=["up-u","up-j","jump"].filter(k=>m.hasUlquiorraDirectionGrant(entry[g],s,k));if(granted.length)grants.push([s.frame,granted]);}}
  out.push({d,g,qi,cues,hits,teleport,slow,grants,final:s.frame});
 }
 for(const x of [73,950])for(const d of [-1,1]){const a={id:"ulquiorra",actorSymbol:373,slot:"p2",alive:true,grounded:true,x:400,y:570,facing:d,active:"move",actionState:0,pose:"idle",vecX:0},target={x,y:570};let s=m.enterUlquiorraGround(entry,a,inputs["down-j"]);for(let n=0;n<6;n++)s=m.stepUlquiorraGround(entry["down-j"],s,{animation:true,target,stage:{right:1000}});if(s.x!==(x<100?x+100:x-100)||s.facing!==(x<100?-1:1))throw Error("source edge placement");}
 return out;});
const expect={"down-j":[10,[184,193,197],5],"up-j":[10,[222],3],u:[5,[259],6],"down-u":[10,[309,319],12],"up-u":[10,[385],6]};
for(const q of r){assert.equal(q.qi,expect[q.g][0]);assert.deepEqual(q.cues,expect[q.g][1]);assert.equal(q.hits.length,expect[q.g][2]);assert.equal(q.final,1);if(q.g==="down-j"){assert.deepEqual(q.teleport,[[189,500+100*q.d,570,-q.d]]);assert.deepEqual(q.slow,[190]);}else{assert.deepEqual(q.teleport,[]);assert.deepEqual(q.slow,[]);}}
console.log(JSON.stringify(r));
}finally{await b.close()}
