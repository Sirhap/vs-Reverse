import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),u=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage();await p.goto(new URL("core/stock-ulquiorra-guiren-entry.mjs",u).href);
const r=await p.evaluate(async()=>{const M=await import("./original-stock-ulquiorra.mjs"),C=await import("./stock-ulquiorra-guiren-entry.mjs"),S=await import("./xianshi-stage.mjs"),movement=await M.loadOriginalUlquiorraWanKai("guiren-motion"),j1=await M.loadOriginalUlquiorraWanKai("guiren-j1"),e={movement,j1};
 const cases=[];for(const d of [-1,1]){let a=C.createUlquiorraGuirenIdle({id:"ulquiorra",slot:"p2",facing:d,x:500,y:570,alive:true,energy:100,hp:1000,qi:0}),target={x:500+40*d,y:570},x=a.x,c={stage:S.XIANSHI_STAGE,animation:true,tick:0,actionEnabled:true,speedPlus:.5};
 function step(i){a=C.stepUlquiorraGuirenEntry(e,a,target,i,{...c,tick:++c.tick});return a;}
 const first=step({left:d===-1,right:d===1});if(first.vecX!==14*d)throw Error("speed14");
 const second=step({left:d===-1,right:d===1});if(second.x!==x+7*d)throw Error("wrong old speed");
 step({});const start=step({attack:true});const j=step({});const rect=j1.attackArea(j.frame,j.x,j.y,j.facing),hit=C.sampleUlquiorraGuirenJ(j1,j,rect);if(!hit)throw Error("no J contact");
 let seen=[];for(let i=0;i<20&&a.pose!=="idle";i++){seen.push(a.frame);step({});}if(a.frame!==1)throw Error("not idle");
 let jump=[];for(let i=0;i<100;i++){step({jump:i===0});jump.push([a.frame,a.vecY,a.y]);if(i>0&&a.frame===1)break;}
 cases.push({d,walk:[first.frame,first.vecX,second.x-x],j:[start.frame,j.frame,j.vecX,hit.hitVO],seen,jump});}movement.dispose();j1.dispose();return cases;});
for(const x of r){assert.equal(x.walk[1],14*x.d);assert.equal(x.j[1],123);assert.equal(x.j[2],21*x.d);assert.equal(x.j[3].power,30);assert.equal(x.j[3].hitx,4);assert(x.jump.some(q=>q[1]===-16));assert(x.jump.some(q=>q[0]>=61&&q[0]<=65));assert.equal(x.jump.at(-1)[0],1);assert(x.seen.includes(134));}
console.log(JSON.stringify(r.map(x=>({...x,jump:[x.jump.length,Math.min(...x.jump.map(q=>q[2])),x.jump.at(-1)]}))));}finally{await b.close();}
