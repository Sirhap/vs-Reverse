import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const root=new URL("core/",url).href,p=await browser.newPage();await p.goto(new URL("core/",url).href);
 const proof=await p.evaluate(async root=>{
  const a=await import(root+"original-stock-renji.mjs"),ground=await a.loadOriginalRenjiGroundBisha(),u=await a.loadOriginalRenjiUpperBisha({groundBisha:ground});
  if(!a.isOriginalRenjiUpperBisha(u))return null;
  const ctx=new OffscreenCanvas(1000,900).getContext("2d",{willReadFrequently:true});
  let actor=0,child=0,pixels=0,active=[],maxDepth=0,begin=[];
  function n(){const data=ctx.getImageData(0,0,1000,900).data;let count=0;for(let i=3;i<data.length;i+=4)if(data[i])count++;return count;}
  for(const face of [1,-1]){
   for(let f=603;f<692;f++){ctx.clearRect(0,0,1000,900);if(!u.draw(ctx,f,500,550,face)||!u.bodyArea(f,500,550,face)||u.attackArea(f,500,550,face))throw Error("parent source");const ink=n();if(!ink)throw Error("empty parent");actor++;pixels+=ink;}
   const ticks={};
   for(let f=1;f<40;f++){ctx.clearRect(0,0,1000,900);const d=u.bladeDepths(f);for(const k of d){if(ticks[k]===undefined){ticks[k]=0;begin.push([face,f,k]);}else ticks[k]+=2;}
    if(!u.drawDetached(ctx,f,500,520,face,ticks))throw Error("child source");const ink=n();if((d.length===0)!==(ink===0))throw Error("child extent");pixels+=ink;child++;maxDepth=Math.max(maxDepth,d.length);
    const b=u.detachedAttackArea(f,500,520,face);if(b)active.push([face,f,b]);}
  }
  ctx.clearRect(0,0,1000,900);u.drawDetached(ctx,25,500,520,1,{1:0,3:0,5:0,7:0,9:0,11:0});const img=ctx.getImageData(0,0,1000,900).data;
  ctx.clearRect(0,0,1000,900);u.drawDetached(ctx,25,500,520,1,{1:0,3:2,5:4,7:6,9:8,11:10});const img2=ctx.getImageData(0,0,1000,900).data;
  const diff=img.some((v,i)=>v!==img2[i]),negative=!u.drawDetached(ctx,40,500,520,1,{})&&!u.drawDetached(ctx,25,500,520,1,{})&&!u.detachedAttackArea(40,500,520,1)&&!await a.loadOriginalRenjiUpperBisha({groundBisha:{}});
  const same=u.sound(613)===ground.sound(481);u.dispose();ground.dispose();
  return {actor,child,pixels,active,maxDepth,begin,diff,negative,same};
 },root);
 assert(proof&&proof.same&&proof.negative&&proof.diff);assert.equal(proof.actor,178);assert.equal(proof.child,78);assert.equal(proof.maxDepth,6);assert(proof.pixels>200000);
 for(const face of [1,-1]){assert.deepEqual(proof.begin.filter(r=>r[0]===face).map(r=>r.slice(1)),[[2,11],[5,9],[9,7],[13,5],[17,3],[21,1]]);
 assert.deepEqual(proof.active.filter(r=>r[0]===face).map(r=>r[1]),[5,6,9,10,13,14,17,18,21,22,25,26,38,39]);}
 for(const path of ["stock-renji-upper-bisha/manifest.json","stock-renji-upper-bisha/actor.png","stock-renji-ground-bisha/sound-331.wav"]){const b=await browser.newPage();await b.route("**/assets/"+path,r=>r.fulfill({status:404,body:"missing"}));await b.goto(new URL("core/",url).href);assert.equal(await b.evaluate(async root=>{const a=await import(root+"original-stock-renji.mjs"),groundBisha=await a.loadOriginalRenjiGroundBisha();return !!await a.loadOriginalRenjiUpperBisha({groundBisha});},root),false,path);await b.close();}
 console.log(JSON.stringify({...proof,missing:3}));
}finally{await browser.close();}
