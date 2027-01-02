// Actual signed-media component only. Explicit finishAtTitle mirrors the
// original MenuState BGM replacement; this does not mount actual R8 or Logo.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});
 await p.goto(new URL("core/original-stock-congratulations-media.mjs",url).href);
 const ready=await p.evaluate(async()=>{
  const {loadOriginalCongratulationsZipMedia:load,createStockCongratulationsMusic:create,isOriginalCongratulationsZipMedia:owns}=await import("./original-stock-congratulations-media.mjs");
  const {createStockCharacterSelectAudio}=await import("./stock-character-select-audio.mjs");
  const {winnerDigest}=await import("./original-winner-actors.mjs");
  const pack=await load(),buffer=pack?.bgm();if(!owns(pack)||!buffer)throw Error("cold source BGM");
  const opBytes=new Uint8Array(await(await fetch("../assets/stock-title-menu/op.mp3")).arrayBuffer());
  if(await winnerDigest(opBytes)!=="67837549905e76d26ec3084e4f906b8cb2d23fc464dc6d9d0b1b5c51b7520929")throw Error("original op digest");
  const op=await new OfflineAudioContext(2,1,16000).decodeAudioData(opBytes.buffer);
  const music=create(pack);if(!music||create(pack)||create({...pack})||create(null))throw Error("duplicate or cold music ownership");
  const title=createStockCharacterSelectAudio({music:op},{acceptedCueIds:[]});
  const events=[],seen=new WeakMap(),start=AudioBufferSourceNode.prototype.start,stop=AudioBufferSourceNode.prototype.stop;let ids=0;
  const record=(type,node,args)=>{const source=node.buffer;if(source!==buffer&&source!==op)throw Error("substitute audio");if(!seen.has(node))seen.set(node,++ids);
   events.push({type,id:seen.get(node),frames:source.length,rate:source.sampleRate,channels:source.numberOfChannels,loop:node.loop,args});};
  AudioBufferSourceNode.prototype.start=function(...args){const r=Reflect.apply(start,this,args);record("start",this,args);return r;};
  AudioBufferSourceNode.prototype.stop=function(...args){const r=Reflect.apply(stop,this,args);record("stop",this,args);return r;};
  window.finalMusicTest={events,phase:"source-setup",music,title,pack,create};
  const button=document.createElement("button");button.textContent="source BGM";button.id="start-final";
  button.onclick=async()=>{music.start();if(!await music.unlock())throw Error("audio unlock");music.start();music.start();window.finalMusicTest.phase="final";};
  const next=document.createElement("button");next.id="start-title";next.textContent="source menu handoff";
  next.onclick=async()=>{music.finishAtTitle();music.finishAtTitle();music.start();title.start();if(!await title.unlock())throw Error("title audio unlock");window.finalMusicTest.phase="menu";};
  document.body.prepend(next,button);
  return [buffer.length,buffer.sampleRate,buffer.numberOfChannels,op.length,op.sampleRate,op.numberOfChannels];
 });
 assert.deepEqual(ready,[751680,16000,2,893952,16000,2]);
 await p.locator("#start-final").click();await p.waitForFunction(()=>window.finalMusicTest.phase==="final");
 const source=await p.evaluate(()=>window.finalMusicTest.events);
 assert.deepEqual(source,[{type:"start",id:1,frames:751680,rate:16000,channels:2,loop:true,args:[]}]);
 // Component logs the ownership before title replacement, not a fake Logo visual.
 const logo=await p.evaluate(()=>{window.finalMusicTest.phase="logo";window.finalMusicTest.pack.dispose();window.finalMusicTest.music.start();return window.finalMusicTest.events;});
 assert.deepEqual(logo,source);
 await p.locator("#start-title").click();await p.waitForFunction(()=>window.finalMusicTest.phase==="menu");
 const menu=await p.evaluate(()=>window.finalMusicTest.events.slice());
 assert.deepEqual(menu,[...source,{type:"stop",id:1,frames:751680,rate:16000,channels:2,loop:true,args:[]},
  {type:"start",id:2,frames:893952,rate:16000,channels:2,loop:true,args:[]}]);
 await p.evaluate(()=>{const t=window.finalMusicTest;t.music.dispose();t.title.destroy();});
 await p.route("**/stock-congratulations/congratulation.mp3",q=>q.abort());
 const cold=await p.evaluate(async()=>{const m=await import("./original-stock-congratulations-media.mjs");return m.createStockCongratulationsMusic(await m.loadOriginalCongratulationsZipMedia())===null;});
 assert(cold);
 console.log(JSON.stringify({source:"actual signed PCM/component ownership only",ready,sourceEvents:source,menuEvents:menu,cold}));
}finally{await b.close();}
