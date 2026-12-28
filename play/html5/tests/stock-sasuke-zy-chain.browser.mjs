import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
assert.equal(base.hostname,"127.0.0.1");
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});
 await p.goto(new URL("core/original-stock-sasuke-zy.mjs",base).href);
 const out=await p.evaluate(async()=>{
  const M=await import("./original-stock-sasuke-zy.mjs"),J=await import("./stock-sasuke-zy-first-j.mjs");
  const pack=await M.loadOriginalSasukeZyChain(),first=await M.loadOriginalSasukeZyFirstJ();
  if(!M.isOriginalSasukeZyChain(pack)||!M.isOriginalSasukeZyFirstJ(first))throw Error("original #966 required");
  const c=new OffscreenCanvas(500,240),ctx=c.getContext("2d",{willReadFrequently:true}),rows=[];
  const mk=d=>J.enterSasukeZyFirstJ({id:"sasuke_zy",actorSymbol:966,frame:1,pose:"idle",x:100,y:200,vecX:0,vecY:0,facing:d},{attack:true},{alive:true,grounded:true});
  const get=(s,end)=>{while(s.frame!==end){s=J.stepSasukeZyFirstJ(s,{animation:true,chainPack:pack});}return s;};
  for(const d of [-1,1]){
   const early=get(mk(d),138);
   const no=J.stepSasukeZyFirstJ(early,{animation:true,input:{attack:true},chainPack:pack});if(no.frame!==139)throw Error("early J2 grant");
   for(const f of [139,143]){const a=get(mk(d),f),s=J.stepSasukeZyFirstJ(a,{animation:true,input:{attack:true},chainPack:pack});if(s.frame!==150||s.vecX!==20*d)throw Error("native J2 grant");}
   const a=get(mk(d),139),wrong=J.stepSasukeZyFirstJ(a,{animation:true,input:{attack:true},chainPack:first});if(wrong.frame!==140)throw Error("wrong signed form");
   let s=J.stepSasukeZyFirstJ(a,{animation:true,input:{attack:true},chainPack:pack});
   const hit2=get(s,154),vo2=J.readSasukeZyChainHitVO(pack,hit2);
   if(vo2.power!==40||vo2.hitType!==2||J.readSasukeZyChainHitVO(first,hit2)||J.readSasukeZyChainHitVO(pack,{...hit2}))throw Error("J2 identity");
   const q=get(s,159),earlyJ3=J.stepSasukeZyFirstJ(q,{animation:true,input:{attack:true},chainPack:pack});if(earlyJ3.frame!==160)throw Error("early J3");
   for(const f of [160,166]){const a=get(s,f),n=J.stepSasukeZyFirstJ(a,{animation:true,input:{attack:true},chainPack:pack});if(n.frame!==181||n.vecX!==20*d)throw Error("native J3 grant");}
   const cutoff=get(s,167);if(cutoff.actionState!==40)throw Error("J2 endAct state");if(J.stepSasukeZyFirstJ(cutoff,{animation:true,input:{attack:true},chainPack:pack}).frame!==168)throw Error("expired J3 grant");
   s=J.stepSasukeZyFirstJ(get(s,160),{animation:true,input:{attack:true},chainPack:pack});
   if(get(s,201).actionState!==40)throw Error("J3 endAct state");const hit3=get(s,187),vo3=J.readSasukeZyChainHitVO(pack,hit3);
   if(vo3.power!==70||vo3.hitType!==3||vo3.hity!==-6||get(s,1).pose!=="idle")throw Error("J3 native hit/return");
   let paints=0;for(const f of [...Array.from({length:22},(_,i)=>150+i),...Array.from({length:27},(_,i)=>181+i)]){ctx.clearRect(0,0,500,240);if(!pack.draw(ctx,f,250,200,d)||!ctx.getImageData(0,0,500,240).data.some((v,i)=>i%4===3&&v>0))throw Error("original frame "+f);paints++;}
   const markers=Array.from({length:58},(_,i)=>150+i).filter(f=>pack.attackArea(f,100,200,d));
   rows.push({d,paints,markers,vos:[vo2,vo3],world:[hit2.x,hit3.x]});
  }
  const audio=[];for(const f of [152,153,182,183]){const a=pack.sound(f),o=new OfflineAudioContext(a.numberOfChannels,a.length,a.sampleRate),n=o.createBufferSource();n.buffer=a;n.connect(o.destination);n.start();const pcm=await o.startRendering();audio.push([f,pcm.length,pcm.sampleRate,pcm.getChannelData(0).some(v=>Math.abs(v)>.005)]);}
  pack.dispose();first.dispose();return {rows,audio};
 });
 assert.deepEqual(out.rows.map(r=>r.paints),[49,49]);assert(out.rows.every(r=>r.markers.join()==="154,155,187,188"));
 assert.deepEqual(out.audio,[[152,11520,44100,true],[153,8064,44100,true],[182,17280,44100,true],[183,8064,44100,true]]);
 for(const file of ["manifest.json","actor.png","sound-50.wav","sound-53.wav","sound-115.wav"]){const path="**/stock-sasuke-zy-chain/"+file;await p.route(path,r=>r.abort());assert(await p.evaluate(async()=>!(await (await import("./original-stock-sasuke-zy.mjs")).loadOriginalSasukeZyChain())));await p.unroute(path);}
 console.log(JSON.stringify(out));
}finally{await b.close();}
