import assert from "node:assert/strict";
import {createRequire} from "node:module";
const chromium=createRequire(import.meta.url)("playwright").chromium,url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{for(const missing of [null,"manifest","pcm","atlas"]){
 const p=await browser.newPage();if(missing){const path={manifest:"stock-renji-throw1/manifest.json",pcm:"stock-renji-j23/sound-112.wav",atlas:"stock-renji-j23/actor.png"}[missing];await p.route("**/assets/"+path,r=>r.abort());}
 await p.goto(new URL("assets/stock-renji-motion/manifest.json",url).href);
 const result=await p.evaluate(async root=>{
  const api=await import(root+"original-stock-renji.mjs"),t=await import(root+"original-stock-renji-throw1.mjs");
  const j=await api.loadOriginalRenjiFirstJ(),j23=await api.loadOriginalRenjiJ23({firstJ:j}),pack=await t.loadOriginalRenjiThrow1({j23});
  if(!pack){j23?.dispose();j?.dispose();return null;}
  if(await t.loadOriginalRenjiThrow1({j23:{...j23}}))throw Error("unsigned owner accepted");
  const c=document.createElement("canvas");c.width=160;c.height=140;const ctx=c.getContext("2d",{willReadFrequently:true});let draws=0,ink=0;const hits=[];
  for(const face of [-1,1])for(let f=423;f<=433;f++){ctx.clearRect(0,0,160,140);if(!pack.draw(ctx,f,80,100,face)||!pack.bodyArea(f,80,100,face))throw Error("No authored pose");
   const pixels=ctx.getImageData(0,0,160,140).data;let alpha=0;for(let i=3;i<pixels.length;i+=4)alpha+=pixels[i]>0;if(!alpha)throw Error("empty cel");draws++;ink+=alpha;
   const h=pack.attack(f,80,100,face);if(h)hits.push([face,f,h.hitVO.id,h.hitVO.power,h.hitVO.hitType,h.hitVO.isBreakDef,h.rect.left,h.rect.right]);}
  const pair=pack.cues(428),sounds=pair.map(v=>[v.sampleRate,v.numberOfChannels,v.length]);const audio=new OfflineAudioContext(2,36900,44100);
  for(const b of pair){const s=audio.createBufferSource();s.buffer=b;s.connect(audio.destination);s.start(0);}
  const mixed=await audio.startRendering(),nonzero=mixed.getChannelData(0).filter(x=>Math.abs(x)>.001).length;
  if(pack.cues(427).length||pack.cues(429).length||pack.attack(428,0,0,1))throw Error("invented cue/hit at windup");
  const owned=t.isOriginalRenjiThrow1(pack);j23.dispose();const detached=t.isOriginalRenjiThrow1(pack);const lost=pack.draw(ctx,424,80,100,1);pack.dispose();j.dispose();
  return {owned,detached,lost,draws,ink,hits,sounds,nonzero};
 },new URL("core/",url).href);await p.close();if(missing){assert.equal(result,null);continue;}
 assert(result.owned&&!result.detached&&!result.lost&&result.draws===22&&result.ink>10000&&result.nonzero>10000);assert.deepEqual(result.sounds,[[44100,2,36864],[22050,2,8261]]);
 for(const face of [-1,1])assert.deepEqual(result.hits.filter(a=>a[0]===face).map(a=>a.slice(1,6)),[[424,"sh2",0,11,true],[425,"sh2",0,11,true],[429,"sh12",50,3,false],[430,"sh12",50,3,false]]);
 for(let i=0;i<4;i++)assert(Math.abs(result.hits[i][6]+result.hits[i+4][7]-160)<1e-7);console.log(JSON.stringify(result));
}}finally{await browser.close();}
