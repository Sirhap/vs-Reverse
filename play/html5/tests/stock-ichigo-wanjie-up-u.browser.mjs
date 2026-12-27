import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{const page=await b.newPage();await page.goto(new URL("index.html",url).href);
 const proof=await page.evaluate(async()=>{
 const A=await import("./core/original-stock-ichigo-wanjie.mjs"),U=await import("./core/stock-ichigo-wanjie-up-u.mjs"),p=await A.loadOriginalIchigoWanjieUpU(),brush=new OffscreenCanvas(420,320).getContext("2d");
 const actor={id:"ichigo_wanjie",actorSymbol:1168,x:210,y:200,alive:true,grounded:true,active:"move",actionState:0,pose:"idle",frame:1,facing:1},key={skill:true,up:true};let n=0,min=Infinity,trace=[],hits=[];
 for(const v of [{id:"ichigo"},{inAir:true},{grounded:false},{actorSymbol:1855},{actionState:11}])if(U.enterIchigoWanjieUpU(p,{...actor,...v},key))throw Error("false entry");
 if(U.enterIchigoWanjieUpU({...p},actor,key))throw Error("forged");
 for(const facing of [-1,1]){
 let s=U.enterIchigoWanjieUpU(p,{...actor,facing},key);while(s.pose!=="handoff"){
  if(U.stepIchigoWanjieUpU(p,s,{worldRan:false,animation:true})!==s)throw Error("paused clock");
  brush.clearRect(0,0,420,320);if(!p.draw(brush,s.frame,s.x,s.y,s.facing))throw Error("no actor");const d=brush.getImageData(0,0,420,320).data;let ink=0;for(let i=3;i<d.length;i+=4)if(d[i])ink++;min=Math.min(min,ink);n++;
  const hit=U.readIchigoWanjieUpUHitVO(p,s);if(Boolean(hit)!==Boolean(p.attackArea(s.frame,s.x,s.y,facing)))throw Error("false attack");if(hit)hits.push([s.frame,hit.power,hit.hurtType,hit.hitType]);
  if(s.qiDelta||s.cue||s.velocity||s.gravity!==null||s.airAttack)trace.push([facing,s.frame,s.qiDelta,s.cue,s.velocity,s.gravity,s.airAttack]);
  s=U.stepIchigoWanjieUpU(p,s,{animation:true});}}
 return {n,min,trace,hits,pcm:[p.sound(428).length,p.sound(434).length]};
 });assert.equal(proof.n,52);assert(proof.min>0);assert.deepEqual(proof.pcm,[20000,19584]);assert.deepEqual(proof.hits,[434,435,436,437,434,435,436,437].map(f=>[f,80,1,6]));assert(proof.trace.some(v=>v[1]===434&&v[4]?.[0]===18&&v[4]?.[1]===-18&&v[5]===false)&&proof.trace.some(v=>v[1]===434&&v[4]?.[0]===-18&&v[4]?.[1]===-18&&v[5]===false));assert(proof.trace.some(v=>v[1]===443&&v[4]?.[0]===0&&v[4]?.[1]===0));
 let negative=0;for(const path of ["stock-ichigo-wanjie-up-u/manifest.json","stock-ichigo-wanjie-up-u/actor.png","stock-ichigo-wanjie-up-u/sound-882.wav","stock-ichigo-throw2/throw-146.wav"])for(const corrupt of [false,true]){const route="**/"+path;await page.route(route,async o=>{if(!corrupt)return o.abort();const response=await o.fetch(),buf=Buffer.from(await response.body());buf[buf.length>>>1]^=1;await o.fulfill({response,body:buf});});assert(await page.evaluate(async()=>!await(await import("./core/original-stock-ichigo-wanjie.mjs")).loadOriginalIchigoWanjieUpU()));await page.unroute(route);negative++;}console.log(JSON.stringify({...proof,negative}));
}finally{await b.close();}
