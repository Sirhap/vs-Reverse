import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:["--disable-gpu","--disable-dev-shm-usage"]});
try{
 const p=await b.newPage();await p.goto(new URL("index.html",url).href);
 await p.evaluate(async()=>{window.nextBankai=await(await import("./core/original-stock-ichigo-wanjie.mjs")).loadOriginalIchigoWanjieMotion();});
 const result=await p.evaluate(async()=>{
  const M=await import("./core/original-stock-ichigo-bankai-transform.mjs"),q=await M.loadOriginalStockIchigoBankaiTransform(nextBankai);
  if(await M.loadOriginalStockIchigoBankaiTransform({...nextBankai}))throw Error("forged next form");
  if(!M.isOriginalStockIchigoBankaiTransform(q)||M.isOriginalStockIchigoBankaiTransform({...q}))throw Error("identity");
  const c=new OffscreenCanvas(400,300).getContext("2d",{willReadFrequently:true}),pcm=[],states={};let draws=0,min=Infinity;
  for(const [actor,first,last] of [[642,1001,1091],[1168,912,969]]){
   states[actor]={};
   for(const facing of [-1,1])for(let frame=first;frame<=last;frame++){
    c.clearRect(0,0,400,300);if(!q.draw(c,{actor,frame,x:200,y:220,facing}))throw Error("blank original range");
    const img=c.getImageData(0,0,400,300).data;let hash=2166136261,ink=0;
    for(let i=0;i<img.length;i+=4)if(img[i+3]){hash=Math.imul(hash^(i+img[i]+3*img[i+1]+5*img[i+2]+7*img[i+3]),16777619);ink++;}
    if(facing===1)states[actor][frame]=hash>>>0;min=Math.min(min,ink);draws++;
    const s=q.cue(actor,frame);if(s&&facing===1)pcm.push([actor,frame,s.length,s.sampleRate,Array.from(s.getChannelData(0)).some(v=>v!==0)]);
   }
  }
  const denied=[[642,1000],[642,1092],[642,1101],[1168,911],[1168,970],[1855,1048]].every(([actor,frame])=>!q.draw(c,{actor,frame,x:200,y:220,facing:1}));
  const hash=(a,f)=>states[a][f], unique=(a,x,y)=>new Set(Array.from({length:y-x+1},(_,i)=>hash(a,x+i))).size;
  const diag=[hash(642,1001)!==hash(642,1004),unique(642,1071,1074),unique(1168,912,915),unique(1168,941,968)];
  q.dispose();return {draws,min,pcm,diag,denied,dead:!M.isOriginalStockIchigoBankaiTransform(q)&&q.cue(642,1009)===null};
 });
 assert.equal(result.draws,298);assert(result.min>0&&result.dead&&result.denied);assert.deepEqual(result.pcm,[[642,1009,81489,22050,true],[1168,938,34919,22050,true]]);
 assert.deepEqual(result.diag.slice(0,3),[true,4,4]);assert.equal(result.diag[3],4);
 let negative=0;for(const path of ["manifest.json","face.png","transform.png","sound-601.wav"])for(const corrupt of [false,true]){
  const pat="**/stock-ichigo-bankai-transform/"+path;await p.route(pat,async r=>{if(!corrupt)return r.abort();const res=await r.fetch(),buf=Buffer.from(await res.body());buf[Math.floor(buf.length/2)]^=1;await r.fulfill({response:res,body:buf});});
  assert(await p.evaluate(async()=>!(await(await import("./core/original-stock-ichigo-bankai-transform.mjs")).loadOriginalStockIchigoBankaiTransform(nextBankai))));await p.unroute(pat);negative++;
 }
 assert(await p.evaluate(async()=>{const M=await import("./core/original-stock-ichigo-bankai-transform.mjs"),q=await M.loadOriginalStockIchigoBankaiTransform(nextBankai);nextBankai.dispose();const revoked=q.cue(642,1009)===null&&!M.isOriginalStockIchigoBankaiTransform(q);q.dispose();return revoked;}));
 console.log(JSON.stringify({...result,negative,forgedAndDisposedNextRefused:true}));
}finally{await b.close();}
