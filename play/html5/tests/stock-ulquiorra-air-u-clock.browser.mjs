import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),u=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage();await p.goto(new URL("core/stock-ulquiorra-air-u.mjs",u).href);
const r=await p.evaluate(async()=>{const M=await import("./original-stock-ulquiorra.mjs"),C=await import("./stock-ulquiorra-air-u.mjs"),J=await import("./stock-jump.mjs"),AJ=await import("./stock-ulquiorra-air-j.mjs"),pack=await M.loadOriginalUlquiorraAirU(),jp=await M.loadOriginalUlquiorraAirJ(),cases=[];
for(const facing of [-1,1])for(const cancel of [false,true]){const k=J.createStockJump("ulquiorra",{x:500,y:450,inAir:true,controllerOnFloor:false,phase:"midair",vecY:0,gravity:0,jumpTimes:1}),a={id:"ulquiorra",actorSymbol:373,slot:"p2",alive:true,inAir:true,grounded:false,active:"move",x:500,y:450,facing,qi:0,move:{jumpState:k}};let actor=a,aj;
if(cancel){aj=AJ.enterUlquiorraAirJ(jp,a,{attack:true});while(aj.frame<84)aj=AJ.stepUlquiorraAirJ(jp,aj,aj,{animation:true});actor={...a,...aj,active:"ulquiorra-air-j",ulquiorraAirJ:aj,ulquiorraAirSpent:true};if(C.enterUlquiorraAirU(pack,{...actor,ulquiorraAirJ:{...aj}},{skill:true},{airJPack:jp}))throw Error("fake");}
let s=C.enterUlquiorraAirU(pack,actor,{skill:true},{airJPack:jp}),rows=[],hit=null;
while(s.phase==="air-u"){const q=pack.attackArea(s.frame,s.x,s.y,s.facing),h=C.sampleUlquiorraAirU(pack,s,{...s,cachedBodyFrame:s.frame},q);if(h)hit=h.hitVO;rows.push([s.frame,s.vecY,s.qiDelta,s.soundFrame,s.actionState]);s=C.stepUlquiorraAirU(pack,s,s,{animation:true});}
cases.push({facing,cancel,rows,hit,fall:s.frame});}
return cases;});
for(const x of r){assert(x.rows.some(q=>q[0]===93&&q[1]===-1));assert(x.rows.some(q=>q[0]===94&&q[2]===5));assert(x.rows.some(q=>q[0]===97&&q[1]===-5));assert(x.rows.some(q=>q[0]===102&&q[4]===40));assert.deepEqual(x.rows.filter(q=>q[3]).map(q=>q[3]),[96,103]);assert.equal(x.hit.power,130);assert.equal(x.hit.hity,10);assert.equal(x.fall,55);}console.log(JSON.stringify(r));}finally{await b.close();}
