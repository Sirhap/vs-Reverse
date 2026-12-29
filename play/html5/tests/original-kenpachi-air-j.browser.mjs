import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage();await page.goto(new URL("core/original-stock-kenpachi.mjs",process.env.BVN_PREVIEW_URL).href);
 const results=await page.evaluate(async()=>{
  const m=await import("./original-stock-kenpachi.mjs"),p=await m.loadOriginalKenpachiAirJ();
  if(!m.isOriginalKenpachiAirJ(p)||m.isOriginalKenpachiGround(p,"up-j")||m.isOriginalKenpachiAirJ({...p}))throw Error("source");
  const ctx=new OffscreenCanvas(160,160).getContext("2d",{willReadFrequently:true}),hit=[],sounds=[],pixelCounts=[];
  for(let f=80;f<=93;f++){
   ctx.clearRect(0,0,160,160);if(!p.draw(ctx,f,80,120,1)||!p.bodyArea(f,80,120,1))throw Error("missing frame "+f);
   const pixels=ctx.getImageData(0,0,160,160).data;let count=0;for(let j=3;j<pixels.length;j+=4)if(pixels[j])count++;pixelCounts.push(count);
   const r=p.attackArea(f,80,120,1);if(r){const l=p.attackArea(f,80,120,-1);if(Math.abs(r.x+l.x+r.width-160)>1e-7)throw Error("mirror");hit.push([f,p.attackLabel(f)]);}
   const v=p.sound(f);if(v)sounds.push([f,v.length,v.sampleRate,v.numberOfChannels,v.getChannelData(0).some(x=>x!==0)]);
  }
  p.dispose();return {hit,sounds,pixelCounts,disposed:!m.isOriginalKenpachiAirJ(p)};
 });
 assert.deepEqual(results.hit,[[83,"tkatm"],[84,"tkatm"],[85,"tkatm"]]);assert.deepEqual(results.sounds,[[82,5286,44100,1,true]]);assert(results.pixelCounts.every(n=>n>100));assert(results.disposed);
 for(const path of ["manifest.json","actor.png","sound-55.wav"]){const pat="**/stock-kenpachi-air-j/"+path;let n=0;await page.route(pat,r=>{n++;return r.abort()});assert.equal(await page.evaluate(async()=>await (await import("./original-stock-kenpachi.mjs")).loadOriginalKenpachiAirJ()),null);assert(n);await page.unroute(pat);}
 console.log(JSON.stringify(results));
}finally{await b.close()}
