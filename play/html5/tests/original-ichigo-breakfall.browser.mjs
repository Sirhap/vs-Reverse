// Independent authenticated sprite/audio checks. This is not a substitute for physical combat input.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const base=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(base.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 for(const bad of [null,"ichigo.png","485.wav","495.wav"]){
  const ctx=await browser.newContext({serviceWorkers:"block"}),p=await ctx.newPage();
  if(bad)await ctx.route("**/ichigo-breakfall/"+bad,r=>r.abort());
  await p.goto(new URL("assets/ichigo-breakfall/manifest.json",base).href);
  const result=await p.evaluate(async root=>{
   const api=await import(root+"core/original-ichigo-breakfall.mjs"),pack=await api.loadOriginalIchigoBreakfall();if(!pack)return null;
   const c=document.createElement("canvas");c.width=c.height=300;const g=c.getContext("2d",{willReadFrequently:true});
   const vis=[];
   for(let f=841;f<=851;f++)for(const facing of [1,-1]){
    g.clearRect(0,0,300,300);if(!pack.draw(g,f,150,170,facing))throw Error("unsupported original frame");
    const rgba=g.getImageData(0,0,300,300).data;
    vis.push(rgba.some((v,i)=>i%4===3&&v===255));
   }
   const meta=Object.entries(pack.audio).map(([k,b])=>{
    const [l,r]=[0,1].map(i=>b.getChannelData(i));const index=l.findIndex(v=>Math.abs(v)>.01);
    return [Number(k),b.length,b.sampleRate,b.numberOfChannels,index>=0,index>=0?r[index]/l[index]:0];
   });
   const outOfRange=pack.draw(g,852,150,170,1);pack.dispose();
   return {vis,meta,outOfRange,released:!api.isOriginalIchigoBreakfall(pack)&&!pack.draw(g,841,150,170,1)};
  },base.href);
  if(bad)assert.equal(result,null);else{
   assert.deepEqual(result.vis,Array(22).fill(true));assert.equal(result.outOfRange,false);assert(result.released);
   assert.deepEqual(result.meta.map(a=>a.slice(0,5)),[[485,8064,11025,2,true],[495,4700,22050,2,true]]);
   for(const [i,j] of [[0,12989/13284],[1,21845/21255]])assert(Math.abs(result.meta[i][5]-j)<1e-6);
   console.log(JSON.stringify({visible:result.vis.length,audio:result.meta}));
  }
  await ctx.close();
 }
}finally{await browser.close();}
