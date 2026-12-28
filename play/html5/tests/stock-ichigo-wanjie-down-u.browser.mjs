import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{const page=await b.newPage();await page.goto(new URL("index.html",url).href);
 const proof=await page.evaluate(async()=>{
 const A=await import("./core/original-stock-ichigo-wanjie.mjs"),U=await import("./core/stock-ichigo-wanjie-down-u.mjs"),p=await A.loadOriginalIchigoWanjieDownU(),brush=new OffscreenCanvas(420,320).getContext("2d");
 const actor={id:"ichigo_wanjie",actorSymbol:1168,x:210,y:200,alive:true,grounded:true,active:"move",actionState:0,pose:"idle",frame:1,facing:1},key={skill:true,down:true};let n=0,min=Infinity,trace=[],hits=[];
 for(const v of [{id:"ichigo"},{inAir:true},{grounded:false},{actorSymbol:1855},{actionState:11},{pose:"walk",frame:10},{frame:10}])if(U.enterIchigoWanjieDownU(p,{...actor,...v},key))throw Error("false entry");
 if(U.enterIchigoWanjieDownU({...p},actor,key))throw Error("forged");
 for(const facing of [-1,1]){
 let s=U.enterIchigoWanjieDownU(p,{...actor,facing},key);while(s.pose!=="idle"){
  if(U.stepIchigoWanjieDownU(p,s,{worldRan:false,animation:true})!==s)throw Error("paused clock");
  brush.clearRect(0,0,420,320);if(!p.draw(brush,s.frame,s.x,s.y,s.facing))throw Error("no actor");const d=brush.getImageData(0,0,420,320).data;let ink=0;for(let i=3;i<d.length;i+=4)if(d[i])ink++;min=Math.min(min,ink);n++;
  const hit=U.readIchigoWanjieDownUHitVO(p,s);if(Boolean(hit)!==Boolean(p.attackArea(s.frame,s.x,s.y,facing)))throw Error("false attack");if(hit)hits.push([s.frame,hit.power,hit.hurtType,hit.hitType]);
  if(s.qiDelta||s.cue||s.vecX||s.dampingX||s.dashEffect)trace.push([facing,s.frame,s.qiDelta,s.cue,s.vecX,s.dampingX,s.dashEffect]);
  s=U.stepIchigoWanjieDownU(p,s,{animation:true});}}
 return {n,min,trace,hits,pcm:[p.sound(349).length,p.sound(353).length]};
 });assert.equal(proof.n,52);assert(proof.min>0);assert.deepEqual(proof.pcm,[20000,21946]);assert.deepEqual(proof.hits,[[354,80,1,6],[355,80,1,6],[354,80,1,6],[355,80,1,6]]);assert(proof.trace.some(v=>v[1]===353&&v[4]===78&&v[6])&&proof.trace.some(v=>v[1]===353&&v[4]===-78&&v[6]));assert(proof.trace.some(v=>v[1]===356&&v[5]===24));
 let negative=0;for(const path of ["stock-ichigo-wanjie-down-u/manifest.json","stock-ichigo-wanjie-down-u/actor.png","stock-ichigo-wanjie-down-u/sound-867.wav","stock-ichigo-throw2/throw-146.wav"])for(const corrupt of [false,true]){const route="**/"+path;await page.route(route,async o=>{if(!corrupt)return o.abort();const response=await o.fetch(),buf=Buffer.from(await response.body());buf[buf.length>>>1]^=1;await o.fulfill({response,body:buf});});assert(await page.evaluate(async()=>!await(await import("./core/original-stock-ichigo-wanjie.mjs")).loadOriginalIchigoWanjieDownU()));await page.unroute(route);negative++;}console.log(JSON.stringify({...proof,negative}));
}finally{await b.close();}
