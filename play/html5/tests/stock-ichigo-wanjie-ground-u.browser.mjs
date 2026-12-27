import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{const page=await b.newPage();await page.goto(new URL("index.html",url).href);
const proof=await page.evaluate(async()=>{
 const A=await import("./core/original-stock-ichigo-wanjie.mjs"),U=await import("./core/stock-ichigo-wanjie-ground-u.mjs"),p=await A.loadOriginalIchigoWanjieGroundU(),brush=new OffscreenCanvas(420,320).getContext("2d");
 const actor={id:"ichigo_wanjie",actorSymbol:1168,x:210,y:200,alive:true,grounded:true,active:"move",actionState:0,pose:"idle",frame:1,facing:1},key={skill:true};let n=0,min=Infinity,trace=[],hits=[],checks=0;
 for(const v of [{id:"ichigo"},{inAir:true},{grounded:false},{actorSymbol:1855},{actionState:11}])if(U.enterIchigoWanjieGroundU(p,{...actor,...v},key))throw Error("false entry");
 if(U.enterIchigoWanjieGroundU({...p},actor,key))throw Error("forged");
 for(const facing of [-1,1])for(const contact of [false,true]){
  let s=U.enterIchigoWanjieGroundU(p,{...actor,facing},key);let branch=false;
  while(s.pose!=="idle"){
   if(U.stepIchigoWanjieGroundU(p,s,{worldRan:false,animation:true})!==s)throw Error("paused clock");
   brush.clearRect(0,0,420,320);if(!p.draw(brush,s.frame,s.x,s.y,s.facing))throw Error("no actor");const d=brush.getImageData(0,0,420,320).data;let ink=0;for(let i=3;i<d.length;i+=4)if(d[i])ink++;min=Math.min(min,ink);n++;
   const hit=U.readIchigoWanjieGroundUHitVO(p,s),chk=p.checkerArea(s.frame,s.x,s.y,s.facing);
   if(Boolean(hit)!==Boolean(p.attackArea(s.frame,s.x,s.y,facing)))throw Error("false attack");
   if(chk){checks++;if(hit||U.branchIchigoWanjieGroundU(p,s,{x:999,y:999,width:1,height:1}))throw Error("checker fabricated contact");}
   if(hit)hits.push([contact,s.frame,hit.power,hit.hurtType,hit.hitType]);
   if(s.qiDelta||s.cue||s.vecX||s.dampingX)trace.push([facing,contact,s.frame,s.qiDelta,s.cue,s.vecX,s.dampingX]);
   if(contact&&!branch&&s.frame===276&&chk){const q=U.branchIchigoWanjieGroundU(p,s,chk);if(!q||q.frame!==318||q.cross||q.shadow||q.vecX)throw Error("bad branch reset");s=q;branch=true;continue;}
   s=U.stepIchigoWanjieGroundU(p,s,{animation:true,targetX:210-facing*5});
  }
  if(branch!==contact)throw Error("wrong branch");
 }
 return {n,min,trace,hits,checks,pcm:[p.sound(276).length,p.sound(294).length,p.sound(295).length,p.sound(323).length,p.sound(324).length]};
});assert.equal(proof.n,116);assert(proof.min>0);assert.deepEqual(proof.pcm,[9792,15868,8261,15868,8261]);assert.equal(proof.checks,28);assert.deepEqual(proof.hits,[[false,294,50,0,6],[false,295,50,0,6],[true,323,50,0,6],[true,324,50,0,6],[false,294,50,0,6],[false,295,50,0,6],[true,323,50,0,6],[true,324,50,0,6]]);
let negative=0;for(const path of ["stock-ichigo-wanjie-ground-u/manifest.json","stock-ichigo-wanjie-ground-u/actor.png","stock-ichigo-ground-u/84.wav","stock-naruto-xianren-motion/sound-163.wav","stock-ichigo-throw/throw-319.wav"])for(const corrupt of [false,true]){const route="**/"+path;await page.route(route,async o=>{if(!corrupt)return o.abort();const response=await o.fetch(),buf=Buffer.from(await response.body());buf[buf.length>>>1]^=1;await o.fulfill({response,body:buf});});assert(await page.evaluate(async()=>!await(await import("./core/original-stock-ichigo-wanjie.mjs")).loadOriginalIchigoWanjieGroundU()));await page.unroute(route);negative++;}console.log(JSON.stringify({...proof,negative}));
}finally{await b.close();}
