import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),url=new URL(process.env.BVN_PREVIEW_URL);
 await p.goto(new URL("core/original-stock-fight-bgm.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const src=await import("./original-stock-fight-bgm.mjs"),track={id:"madara",url:"assets/bgm/narutoboss.mp3",rate:1};
  const digest=async a=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",a))].map(v=>v.toString(16).padStart(2,"0")).join("");
  const old=AudioBufferSourceNode.prototype.start;let started=0;AudioBufferSourceNode.prototype.start=function(...args){started++;return old.apply(this,args);};
  const pack=await src.loadOriginalFightBgmTrack(track),pcm=src.getOriginalFightBgmBuffer(pack);
  if(!src.isVerifiedOriginalFightBgmTrack(pack)||src.isVerifiedOriginalFightBgmTrack({...pack}))throw Error("signed source track");
  const raw=await(await fetch("../assets/fight-bgm/narutoboss.mp3")).arrayBuffer(),reference=await new OfflineAudioContext(2,1,16000).decodeAudioData(raw.slice(0));
  const hashes=[],match=[];
  for(let i=0;i<pcm.numberOfChannels;i++){
   const a=pcm.getChannelData(i),b=reference.getChannelData(i);hashes.push(await digest(a));match.push(a.length===b.length&&a.every((x,j)=>Object.is(x,b[j]))&&a.some(x=>Math.abs(x)>.005));
  }
  const wrong=await Promise.all([{...track,rate:.7},{...track,url:"assets/bgm/naruto.mp3"},{...track,id:"pain"}].map(src.loadOriginalFightBgmTrack));
  const result={digest:await digest(raw),bytes:raw.byteLength,frames:pcm.length,hz:pcm.sampleRate,channels:pcm.numberOfChannels,hashes,match,started,wrong:wrong.map(x=>x.state)};
  pack.dispose();return {...result,disposed:!src.isVerifiedOriginalFightBgmTrack(pack)&&!src.getOriginalFightBgmBuffer(pack)};
 });
 assert.equal(r.digest,"4b23ac284bb7c6987156c5ba5f56a2472baf1e35cfde567291af206a277717bc");
 assert.deepEqual([r.bytes,r.frames,r.hz,r.channels],[306828,1113408,16000,2]);assert.deepEqual(r.match,[true,true]);assert.equal(r.started,0);assert(r.disposed);assert.deepEqual(r.wrong,["unavailable","unavailable","unavailable"]);
 const match="**/assets/fight-bgm/narutoboss.mp3";
 for(const tamper of [false,true]){
  await p.route(match,async q=>{if(!tamper)return q.abort();const res=await q.fetch(),raw=Buffer.from(await res.body());raw[raw.length-1]^=1;await q.fulfill({response:res,body:raw});});
  assert.equal(await p.evaluate(async()=> (await (await import("./original-stock-fight-bgm.mjs")).loadOriginalFightBgmTrack({id:"madara",url:"assets/bgm/narutoboss.mp3",rate:1})).state),"unavailable");await p.unroute(match);
 }
 console.log(JSON.stringify(r));
}finally{await b.close();}
