import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-congratulations-media.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const {loadOriginalCongratulationsZipMedia:load,isOriginalCongratulationsZipMedia:owned}=await import("./original-stock-congratulations-media.mjs"),
    {winnerDigest}=await import("./original-winner-actors.mjs");
  const pack=await load();if(!owned(pack)||owned({...pack}))throw Error("unowned final media");
  async function pixels(canvas){
    const a=canvas.getContext("2d").getImageData(0,0,canvas.width,canvas.height).data;const alpha=new Uint8Array(a.length/4);
    for(let i=3;i<a.length;i+=4)alpha[(i-3)/4]=a[i];return [canvas.width,canvas.height,await winnerDigest(alpha),alpha.some(v=>v!==0)];
  }
  const buffer=pack.bgm(),reference=await new OfflineAudioContext(2,1,16000).decodeAudioData(await(await fetch("../assets/stock-congratulations/congratulation.mp3")).arrayBuffer());
  let samples=0;
  for(let c=0;c<2;c++){const a=buffer.getChannelData(c),r=reference.getChannelData(c);for(let n=0;n<a.length;n++){if(!Object.is(a[n],r[n]))throw Error("source PCM changed");samples++;}}
  const result={score:await pixels(pack.finalScore(216992)),zero:await pixels(pack.finalScore(0)),back:await pixels(pack.backLabel()),
    music:[buffer.sampleRate,buffer.numberOfChannels,buffer.length,samples],invalid:pack.finalScore(-1)===null&&pack.finalScore(1.5)===null};
  pack.dispose();if(owned(pack)||pack.finalScore(0)||pack.bgm())throw Error("retired final media");return result;
 });
 console.log(JSON.stringify(r));
 assert.deepEqual(r.music,[16000,2,751680,1503360]);assert(r.invalid);
 // Reference alphamask computed separately from the original font atlas + XML
 // via the source BitmapFont.translate's dimensions/mergeAlpha.
 assert.deepEqual(r.score,[349,44,"774c8881751fd2fd501d5f67799022bc89f30bdeaa8f748283e89d3f1e110547",true]);
 assert.deepEqual(r.zero,[256,44,"d0f545b8dbfd4aad7ff386e84ea1adaf44d100dcd131907d6dd3e7800641db7d",true]);
 assert.deepEqual(r.back,[103,44,"e54eae84aa34ea37a599e2adc42f5de21040a603926507c62e395db3cce2a426",true]);
 for(const name of ["font.png","congratulation.mp3"]){
  const pattern="**/stock-congratulations/"+name;await p.route(pattern,q=>q.abort());
  assert.equal(await p.evaluate(async()=>!!await(await import("./original-stock-congratulations-media.mjs")).loadOriginalCongratulationsZipMedia()),false);
  await p.unroute(pattern);
 }
}finally{await b.close();}
