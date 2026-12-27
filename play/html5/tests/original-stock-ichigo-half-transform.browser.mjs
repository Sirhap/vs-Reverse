import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:["--disable-gpu","--disable-dev-shm-usage"]});
try{const p=await b.newPage();await p.goto(new URL("index.html",url).href);const proof=await p.evaluate(async()=>{
 const H=await import("./core/original-stock-ichigo-half-transform.mjs"),B=await import("./core/original-stock-ichigo-bankai-transform.mjs"),M=await import("./core/original-stock-ichigo-xuhua-half.mjs"),N=await import("./core/original-stock-ichigo-wanjie.mjs");
 const next=window.halfOwner=await M.loadOriginalIchigoXuhuaHalfMotion(),other=await N.loadOriginalIchigoWanjieMotion(),h=await H.loadOriginalStockIchigoHalfTransform(next);
 if(!h||B.isOriginalStockIchigoBankaiTransform(h)||await H.loadOriginalStockIchigoHalfTransform(other)||await B.loadOriginalStockIchigoBankaiTransform(next))throw Error("cross-form authority");other.dispose();
 const c=new OffscreenCanvas(500,400).getContext("2d",{willReadFrequently:true}),hash=[],voice=[];let draws=0,min=Infinity;
 for(const [actor,lo,hi] of [[642,1101,1125],[1855,1048,1100]])for(const facing of [-1,1])for(let frame=lo;frame<=hi;frame++){
  c.clearRect(0,0,500,400);if(!h.draw(c,{actor,frame,x:250,y:300,facing}))throw Error("missing authored frame");
  const d=c.getImageData(0,0,500,400).data;let ink=0,v=2166136261;for(let i=0;i<d.length;i+=4)if(d[i+3]){ink++;v=Math.imul(v^(i+d[i]+d[i+1]+d[i+2]+d[i+3]),16777619);}
  if(actor===642&&facing===1)hash.push(v>>>0);min=Math.min(ink,min);draws++;
  const pcm=h.cue(actor,frame);if(pcm&&facing===1)voice.push([actor,frame,pcm.length,pcm===next.sound(1049)]);
 }
 const reject=[[642,1001],[642,1126],[1168,912],[1855,1047],[1855,1101]].every(([actor,frame])=>!h.draw(c,{actor,frame,x:250,y:300,facing:1}));
 h.dispose();return {draws,min,stages:new Set(hash).size,voice,reject};
});assert.equal(proof.draws,156);assert(proof.min>0&&proof.stages>=10&&proof.reject);assert.deepEqual(proof.voice,[[642,1103,29372,true],[1855,1049,29372,true]]);
 let bad=0;for(const name of ["stock-ichigo-half-transform/manifest.json","stock-ichigo-half-transform/transform.png","stock-ichigo-bankai-transform/face.png"])for(const corrupt of [false,true]){
  const route="**/"+name;await p.route(route,async r=>{if(!corrupt)return r.abort();const res=await r.fetch(),buf=Buffer.from(await res.body());buf[Math.floor(buf.length/2)]^=1;await r.fulfill({response:res,body:buf});});
  assert(await p.evaluate(async()=>!await(await import("./core/original-stock-ichigo-half-transform.mjs")).loadOriginalStockIchigoHalfTransform(halfOwner)));await p.unroute(route);bad++;
 }assert(await p.evaluate(async()=>{const H=await import("./core/original-stock-ichigo-half-transform.mjs"),q=await H.loadOriginalStockIchigoHalfTransform(halfOwner);halfOwner.dispose();const refused=!H.isOriginalStockIchigoHalfTransform(q)&&q.cue(642,1103)===null;q.dispose();return refused;}));console.log(JSON.stringify({...proof,bad}));
}finally{await b.close();}
