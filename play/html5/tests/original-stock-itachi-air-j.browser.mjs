// Compare #566's two original airborne #61 attachments against its signed
// grounded #61 child. The actor timeline itself has no melee marker here.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});
 await page.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());
 await page.goto(new URL("core/original-stock-itachi.mjs",url).href);
 const r=await page.evaluate(async()=>{
  const M=await import("./original-stock-itachi.mjs"),p=await M.loadOriginalItachiAirJ(),u=await M.loadOriginalItachiNeutralU();
  if(!M.isOriginalItachiAirJ(p)||M.isOriginalItachiNeutralU(p)||M.isOriginalItachiAirJ({...p}))throw Error("signature");
  const canvas=()=>{const c=document.createElement("canvas");c.width=180;c.height=180;return c.getContext("2d",{willReadFrequently:true});};
  const a=canvas(),b=canvas(),pixels=c=>c.getImageData(0,0,180,180).data;
  const count=data=>data.reduce((n,v,i)=>n+Number(i%4===3&&v>0),0);
  const roots=[];let rootPixels=0;
  const real=a.drawImage.bind(a);let drawn=[];
  a.drawImage=(img,...t)=>{drawn.push([t[1],a.getTransform().a]);real(img,...t);};
  for(let f=80;f<=93;f++){
   drawn=[];a.clearRect(0,0,180,180);
   const d=f%2?1:-1;
   if(!p.draw(a,f,90,90,d)||!p.bodyArea(f,90,90,d)||p.attackArea(f,90,90,d)||drawn.length!==1)throw Error("root "+f);
   roots.push(drawn[0]);rootPixels+=count(pixels(a));
  }
  if(p.draw(a,94,90,90,1)||p.fireMarker(1)||p.fireMarker(1,85)||p.fireMarker(1,88))throw Error("unissued frame");
  const mounts=[];const blanks=[];let particlePixels=0;
  for(let f=1;f<=14;f++){
   const d=f%2?1:-1;a.clearRect(0,0,180,180);b.clearRect(0,0,180,180);
   if(!p.drawFire(a,f,90,90,d)||!u.drawFire(b,f,90,90,d))throw Error("child frame");
   const left=pixels(a),right=pixels(b);if(!left.every((v,i)=>v===right[i]))throw Error("unequal original child");
   const nonzero=count(left);particlePixels+=nonzero;if(!nonzero)blanks.push(f);
   for(const from of [84,87]){
    const m=p.fireMarker(f,from);if(Boolean(m)!==(f<=7))throw Error("original #56 main "+f);
    if(f===1)mounts.push(m);
   }
  }
  const pcm=[];
  for(const f of [84,88,91]){
   const snd=p.sound(f),o=new OfflineAudioContext(1,snd.length,snd.sampleRate),src=o.createBufferSource();
   src.buffer=snd;src.connect(o.destination);src.start();
   const data=(await o.startRendering()).getChannelData(0);
   if(!data.some(x=>x!==0)||!data.every((x,i)=>x===snd.getChannelData(0)[i]))throw Error("PCM render");
   if(f!==84&&!data.every((x,i)=>x===u.sound(382).getChannelData(0)[i]))throw Error("original shared sound #67");
   pcm.push([f,snd.length,snd.sampleRate,snd.numberOfChannels]);
  }
  p.dispose();u.dispose();
  if(M.isOriginalItachiAirJ(p)||p.draw(a,80,90,90,1)||p.fireMarker(1,84)||p.sound(84))throw Error("dispose");
  return {roots,rootPixels,particlePixels,blanks,mounts,pcm};
 });
 assert.deepEqual(r.roots.map(a=>a[0]),[1,1,82,82,163,163,405,405,486,486,486,486,486,486]);
 assert(r.roots.every((a,i)=>Math.abs(a[1]-(i%2?1:-1)*65628/65536)<1e-9));
 assert(r.rootPixels>10000&&r.particlePixels>400);
 assert.deepEqual(r.blanks,[9,11,13,14]);
 assert.deepEqual(r.mounts.map(m=>[m.localX,m.localY,m.outerX,m.outerY]),[[3.05,-16.25,.4,-23.25],[5.55,-11.55,.4,-23.25]]);
 assert(r.mounts.every(m=>Math.abs(m.rect.width-65.95*65628/65536)<1e-8&&Math.abs(m.rect.height-40.5*65628/65536)<1e-8));
 assert.deepEqual(r.pcm,[[84,2911,11025,1],[88,2932,11025,1],[91,2932,11025,1]]);
 for(const name of ["manifest.json","actor.png","sound-62.wav","sound-67.wav"]){
  const route="**/assets/stock-itachi-air-j/"+name;
  await page.route(route,async req=>{const res=await req.fetch(),body=await res.body();body[10]^=1;await req.fulfill({response:res,body});});
  assert(await page.evaluate(async()=>!(await(await import("./original-stock-itachi.mjs")).loadOriginalItachiAirJ())),name);
  await page.unroute(route);
 }
 console.log(JSON.stringify(r));
}finally{await browser.close();}
