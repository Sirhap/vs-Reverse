import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{for(const missing of [null,"stock-renji-throw2/manifest.json","stock-renji-direction-j/actor.png","stock-renji-j23/sound-112.wav"]){
 const p=await b.newPage();if(missing)await p.route("**/assets/"+missing,r=>r.abort());await p.goto(new URL("assets/stock-renji-motion/manifest.json",url).href);
 const r=await p.evaluate(async root=>{
  const a=await import(root+"original-stock-renji.mjs"),t=await import(root+"original-stock-renji-throw1.mjs");
  const j=await a.loadOriginalRenjiFirstJ(),j23=await a.loadOriginalRenjiJ23({firstJ:j}),direction=await a.loadOriginalRenjiDirectionJ({j23}),pack=await t.loadOriginalRenjiThrow2({j23,direction});if(!pack)return null;
  if(t.isOriginalRenjiThrow1(pack)||!t.isOriginalRenjiThrow2(pack)||await t.loadOriginalRenjiThrow2({j23,direction:j23}))throw Error("foreign source admitted");
  const ctx=new OffscreenCanvas(300,220).getContext("2d"),hits=[],sounds=[];let draws=0,ink=0;
  for(const d of [-1,1])for(let f=450;f<468;f++){
   ctx.clearRect(0,0,300,220);if(!pack.draw(ctx,f,150,140,d)||!pack.bodyArea(f,150,140,d))throw Error("missing pose");const data=ctx.getImageData(0,0,300,220).data;let n=0;for(let i=3;i<data.length;i+=4)n+=data[i]>0;if(!n)throw Error("transparent native layer");draws++;ink+=n;
   const h=pack.attack(f,150,140,d);if(h)hits.push([d,f,h.hitVO.id,h.hitVO.power,h.hitVO.hitType,h.hitVO.hitx,h.hitVO.hity,h.hitVO.hurtType,h.rect.left,h.rect.right]);
   if(d===1)for(const s of pack.cues(f))sounds.push([f,s.numberOfChannels,s.sampleRate,s.length]);
  }
  direction.dispose();if(t.isOriginalRenjiThrow2(pack)||pack.draw(ctx,451,0,0,1)||pack.cues(457).length)throw Error("disposed source lease accepted");
  pack.dispose();j23.dispose();j.dispose();return {draws,ink,hits,sounds};
 },new URL("core/",url).href);await p.close();
 if(missing){assert.equal(r,null);continue;}assert.equal(r.draws,36);assert(r.ink>10000);assert.deepEqual(r.sounds,[[456,2,44100,36864],[457,2,22050,8261]]);
 for(const d of [-1,1])assert.deepEqual(r.hits.filter(a=>a[0]===d).map(a=>a.slice(1,8)),[[451,"sh2",0,11,0,0,0],[452,"sh2",0,11,0,0,0],[457,"sh22",150,6,5,-8,1],[458,"sh22",150,6,5,-8,1]]);
 for(let i=0;i<4;i++)assert(Math.abs(r.hits[i][8]+r.hits[i+4][9]-300)<1e-8);console.log(JSON.stringify(r));
}}finally{await b.close();}
