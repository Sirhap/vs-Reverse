import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-fight-bgm.mjs",url).href);
 const result=await p.evaluate(async()=>{
  const {loadOriginalFightBgmTrack:load,getOriginalFightBgmBuffer:buffer}=await import("./original-stock-fight-bgm.mjs");
  const rows=[];
  for(const [id,rate] of [["sasuke_xz",1],["karin",.8],["juggo",.8]]){
   const track=await load({id,rate,url:"assets/bgm/sasuke.mp3"}),s=buffer(track);
   const bad=await load({id,rate:rate===1?.8:1,url:"assets/bgm/sasuke.mp3"}),wrong=await load({id,rate,url:"assets/bgm/naruto.mp3"});
   rows.push([track.id,track.rate,s?.sampleRate,s?.numberOfChannels,s?.length,bad.state,wrong.state]);track.dispose();
  }
  return rows;
 });
 assert.deepEqual(result,[["sasuke_xz",1,16000,2,740160,"unavailable","unavailable"],["karin",.8,16000,2,740160,"unavailable","unavailable"],["juggo",.8,16000,2,740160,"unavailable","unavailable"]]);console.log(JSON.stringify(result));
}finally{await browser.close();}
