// Original #566 neutral U and the independent #61 timeline.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),url=new URL(process.env.BVN_PREVIEW_URL),external=[];
 assert(["localhost","127.0.0.1"].includes(url.hostname));
 await p.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():(external.push(r.request().url()),r.abort()));
 await p.goto(new URL("core/original-stock-itachi.mjs",url).href);
 const result=await p.evaluate(async()=>{
  const M=await import("./original-stock-itachi.mjs"),pack=await M.loadOriginalItachiNeutralU();
  if(!M.isOriginalItachiNeutralU(pack)||M.isOriginalItachiChain(pack)||M.isOriginalItachiNeutralU({...pack}))throw Error("independent actor source");
  const cv=document.createElement("canvas");cv.width=820;cv.height=420;document.body.replaceChildren(cv);
  const ctx=cv.getContext("2d",{willReadFrequently:true}),draw=ctx.drawImage.bind(ctx),calls=[];
  ctx.drawImage=function(...v){const t=this.getTransform();calls.push([this.filter,t.a,t.d,t.e,t.f]);return draw(...v);};
  const empty=[],absent=[];
  for(let f=372;f<400;f++){
   calls.length=0;
   if(!pack.draw(ctx,f,80+(f-372)%7*106,90+Math.floor((f-372)/7)*80,f%2?1:-1,Number(f===399))||
     calls.length!==1||pack.attackArea(f,0,0,1))throw Error("unexpected actor layer "+f);
   if(!pack.bodyArea(f,0,0,1))absent.push(f);
  }
  const marker=pack.fireMarker(1);
  for(let f=1;f<=14;f++){
   calls.length=0;
   if(!pack.drawFire(ctx,f,60+50*f,350,-1)||!!pack.fireMarker(f)!==(f<=7))throw Error("child "+f);
   if(!calls.length)empty.push(f);
   else if(calls.length!==1||calls[0][1]!==-1||calls[0][2]!==1)throw Error("detached scale");
  }
  const pcm=await Promise.all([374,382].map(async f=>{
   const src=pack.sound(f),audio=new OfflineAudioContext(1,src.length,src.sampleRate),node=audio.createBufferSource();
   node.buffer=src;node.connect(audio.destination);node.start();const out=await audio.startRendering();
   return [f,out.length,out.sampleRate,out.numberOfChannels,out.getChannelData(0).some(x=>Math.abs(x)>.005)];
  }));
  const pixels=ctx.getImageData(0,0,cv.width,cv.height).data;let visible=0;for(let i=3;i<pixels.length;i+=4)if(pixels[i])visible++;
  pack.dispose();return {absent,empty,marker,pcm,visible,retired:!M.isOriginalItachiNeutralU(pack)&&!pack.fireMarker(1)&&!pack.drawFire(ctx,1,0,0,1)};
 });
 assert(result.retired&&result.visible>10000);
 assert.deepEqual(result.absent,[388,389,390,391,392,393]);assert.deepEqual(result.empty,[9,11,13,14]);
 const {rect,...offset}=result.marker,k=65628/65536;
 assert.deepEqual(offset,{localX:14.5,localY:-34.75,outerX:.4,outerY:-23.25});
 for(const [field,n] of Object.entries({x:18.7*k-14.5,y:-30.2*k+34.75,width:65.95*k,height:40.5*k}))
  assert(Math.abs(rect[field]-n)<1e-8);
 assert.deepEqual(result.pcm,[[374,10080,11025,1,true],[382,2932,11025,1,true]]);
 for(const file of ["manifest.json","actor.png","sound-216.wav","sound-67.wav"]){
  const match=`**/assets/stock-itachi-neutral-u/${file}`;
  await p.route(match,async r=>{const response=await r.fetch(),body=await response.body();body[10]^=1;await r.fulfill({response,body});});
  assert(await p.evaluate(async()=>!(await (await import("./original-stock-itachi.mjs")).loadOriginalItachiNeutralU())),file);
  await p.unroute(match);
 }
 assert.deepEqual(external,[]);console.log(JSON.stringify(result));
}finally{await b.close();}
