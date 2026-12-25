// Signed source media only, not a normal roster or Arcade admission.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const base=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(base.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});
 await p.route("**/*",r=>new URL(r.request().url()).origin===base.origin?r.continue():r.abort());
 await p.goto(new URL("core/original-stock-byakuya-wanjie.mjs",base).href);
 const r=await p.evaluate(async()=>{
  const M=await import("./original-stock-byakuya-wanjie.mjs"),J=await import("./stock-byakuya-wanjie-first-j.mjs");
  const [motion,j,reactions,dash]=await Promise.all(["Motion","FirstJ","Reactions","Dash"].map(k=>M["loadOriginalByakuyaWanjie"+k]()));
  if(![motion,j,reactions,dash].every(Boolean))throw Error("unsigned original pack");
  const c=new OffscreenCanvas(480,240),ctx=c.getContext("2d",{willReadFrequently:true});
  const draw=(pack,f,t=0,petals=t)=>{
   ctx.clearRect(0,0,c.width,c.height);if(!pack.draw(ctx,f,240,160,1,t,petals))throw Error("missing frame "+f);
   const data=ctx.getImageData(0,0,c.width,c.height).data;let left=c.width,right=-1,alpha=0,hash=0;
   for(let i=3;i<data.length;i+=4){if(!data[i])continue;const x=(i>>2)%c.width;left=Math.min(left,x);right=Math.max(right,x);alpha=Math.max(alpha,data[i]);hash=(Math.imul(hash,65599)+i+data[i-3]+data[i])>>>0;}
   return [Math.max(0,right-left+1),alpha,hash];
  };
  const fade=[1156,1158,1162,1164,1165,1166,1182].map(f=>draw(reactions,f,4));
  const layers=[draw(motion,1,0,0),draw(motion,1,0,4),draw(motion,1,2,0),draw(motion,10,0,0),draw(motion,10,0,4)];
  const alphas=Array.from({length:12},(_,i)=>draw(dash,24+i)[1]);
  const fs=[];for(let f=154;f<179;f++)if(j.attackArea(f,0,0,1))fs.push(f);
  let s=J.enterByakuyaWanjieFirstJ({id:"byakuya_wanjie",actorSymbol:1054,pose:"idle",frame:1,x:100,y:570,facing:1,vecX:0,vecY:0},{attack:true},{alive:true,grounded:true});
  while(s.frame<158)s=J.stepByakuyaWanjieFirstJ(s,{animation:true});
  const hit=J.sampleByakuyaWanjieFirstJContact(j,s,{id:"ichigo",actorSymbol:642,x:180,y:570,facing:-1,frame:1,cachedBodyFrame:1,actionState:0,grounded:true,alive:true},{animationTick:true,opposingPair:true});
  const audio=await Promise.all([j.sound(156),motion.sound(1039),reactions.sound(1136),reactions.sound(1158)].map(async v=>{
   const ac=new OfflineAudioContext(v.numberOfChannels,v.length,v.sampleRate),n=ac.createBufferSource();n.buffer=v;n.connect(ac.destination);n.start();const o=await ac.startRendering();
   return [o.length,o.sampleRate,o.getChannelData(0).some(x=>Math.abs(x)>.005)];
  }));
  const valid=Object.values({motion,j,reactions,dash}).every(v=>v.voice("hurt")===null);
  [motion,j,reactions,dash].forEach(v=>v.dispose());return {fade,layers,alphas,fs,hit,audio,valid,disposed:!M.isOriginalByakuyaWanjieFirstJ(j)};
 });
 assert.deepEqual(r.fs,[158,159,160,161,162]);assert.equal(r.hit?.hitVO.power,20);assert.equal(r.hit.hitVO.hurtTime,400);
 assert(r.fade[0][0]<r.fade[1][0]&&r.fade[1][0]<r.fade[2][0]&&r.fade[2][0]<r.fade[3][0]);assert(r.fade[3][1]>0&&r.fade[3][1]<=8);
 assert(r.fade.slice(4).every(([w,a])=>w===0&&a===0));
 assert.equal(new Set(r.layers.map(l=>l[2])).size,5);assert.deepEqual(r.alphas,[204,204,102,102,0,0,0,102,102,255,255,255]);
 assert.deepEqual(r.audio,[[29191,22050,true],[188928,44100,true],[15850,22050,true],[27264,22050,true]]);
 assert(r.valid&&r.disposed);
 for(const [part,suffix,file] of [["motion","Motion","actor.png"],["motion","Motion","byakuya-wj-m.png"],["j1","FirstJ","sound-724.wav"],["reactions","Reactions","sound-1053.wav"],["dash","Dash","actor.png"]]){
  const match="**/stock-byakuya-wanjie-"+part+"/"+file;await p.route(match,r=>r.abort());
  assert(await p.evaluate(async k=>!(await (await import("./original-stock-byakuya-wanjie.mjs"))["loadOriginalByakuyaWanjie"+k]()),suffix));await p.unroute(match);
 }
 console.log(JSON.stringify(r));
}finally{await b.close();}
