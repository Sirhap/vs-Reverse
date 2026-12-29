import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage();await page.goto(new URL("core/original-stock-kenpachi.mjs",process.env.BVN_PREVIEW_URL).href);
 const r=await page.evaluate(async()=>{
  const m=await import("./original-stock-kenpachi.mjs"),p=await m.loadOriginalKenpachiAirU();if(!m.isOriginalKenpachiAirU(p)||m.isOriginalKenpachiAirJ(p))throw Error("source");
  const c=new OffscreenCanvas(300,300).getContext("2d",{willReadFrequently:true}),hits=[],audio=[],children=new Set();
  const paint=(f,t)=>{c.clearRect(0,0,300,300);if(!p.draw(c,f,150,180,1,t))throw Error("frame");const d=c.getImageData(0,0,300,300).data;let h=0,alpha=0;for(let i=0;i<d.length;i++){h=(Math.imul(h,31)+d[i])>>>0;if(i%4===3&&d[i])alpha++;}if(alpha<40)throw Error("empty");return h;};
  for(let f=98;f<=131;f++){
   paint(f,0);const g=p.attackArea(f,150,180,1);if(g){const mir=p.attackArea(f,150,180,-1);if(Math.abs(g.x+mir.x+g.width-300)>1e-7)throw Error("mirror");hits.push([f,p.attackLabel(f)]);}
   const snd=p.sound(f);if(snd)audio.push([f,snd.length,snd.sampleRate,snd.numberOfChannels,snd.getChannelData(0).some(n=>n!==0),snd.numberOfChannels===2?snd.getChannelData(0).some((x,i)=>x!==snd.getChannelData(1)[i]):false]);
  }
  for(let t=0;t<10;t++)children.add(paint(105,t));const loops=paint(105,10)===paint(105,0);const repeatPairs=[paint(105,0)===paint(105,5),paint(105,1)===paint(105,6)];p.dispose();return {hits,audio,childPoses:children.size,loops,repeatPairs};
 });
 assert.deepEqual(r.hits,[...[105,106,107,108,109,110,111,112,113].map(f=>[f,"tz1atm"]),...[117,118,119].map(f=>[f,"tzatm"])]);assert.deepEqual(r.audio,[[101,6912,11025,1,true,false],[103,4130,11025,2,true,true],[117,8116,11025,2,true,true]]);assert.equal(r.childPoses,8);assert.deepEqual(r.repeatPairs,[true,true]);assert(r.loops);
 for(const path of ["manifest.json","actor.png","sound-68.wav","sound-71.wav","sound-105.wav"]){const pat="**/stock-kenpachi-air-u/"+path;let n=0;await page.route(pat,x=>{n++;return x.abort()});assert.equal(await page.evaluate(async()=>await (await import("./original-stock-kenpachi.mjs")).loadOriginalKenpachiAirU()),null);assert(n);await page.unroute(pat);}
 console.log(JSON.stringify(r));
}finally{await b.close()}
