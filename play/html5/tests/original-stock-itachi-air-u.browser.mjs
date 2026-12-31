// The two original rotating #81 layers share a leaf, but not a transform.
// Itachi's airborne dive has no bdmn from F108, seven frames before tzatm disappears.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});
 await page.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());
 await page.goto(new URL("core/original-stock-itachi.mjs",url).href);
 const result=await page.evaluate(async()=>{
  const M=await import("./original-stock-itachi.mjs"),p=await M.loadOriginalItachiAirU(),ground=await M.loadOriginalItachiUpJ();
  if(!M.isOriginalItachiAirU(p)||M.isOriginalItachiAirU({...p})||M.isOriginalItachiAirU(ground))throw Error("wrong receipt");
  const c=document.createElement("canvas");c.width=c.height=240;const g=c.getContext("2d",{willReadFrequently:true});
  const real=g.drawImage.bind(g);let draws=[];g.drawImage=(im,...a)=>{const t=g.getTransform();draws.push([a[1],...["a","b","c","d","e","f"].map(k=>t[k])]);real(im,...a);};
  const frames=[],phaseLeaf=[1,1,52,52,93,93];let pixels=0;
  for(let f=98;f<=119;f++)for(const d of [-1,1]){
   draws=[];g.clearRect(0,0,240,240);const t=Math.max(f-104,0);
   if(!p.draw(g,f,120,120,d,t))throw Error("missing "+f);
   if(draws.length!==(f<104?1:2)||draws[0][0]!==(f<104?[162,283,404,525,646,811][f-98]:phaseLeaf[t%6]))throw Error("source cell "+f);
   if(f>=104){
    if(draws[0][0]!==draws[1][0]||draws[0][5]===draws[1][5]||draws[0][6]===draws[1][6])throw Error("two co-located/missing blades");
    const [a,b,c,e]=({117:[64337,-12269,12269,64337],118:[60783,-24303,24303,60783],119:[55133,-35430,35430,55133]})[f]??[65536,0,0,65536];
    const sx=65628/65536,dx=draws[1][5]-draws[0][5],dy=draws[1][6]-draws[0][6];
    if(Math.abs(dx-d*sx*(-14*a+44*c)/65536)>.0001||Math.abs(dy-sx*(-14*b+44*e)/65536)>.0001)throw Error("mount offset "+[f,d,dx,dy]);
   }
   const bd=p.bodyArea(f,120,120,d),at=p.attackArea(f,120,120,d);
   if(!!bd!==(f<=107)||!!at!==(f>=104&&f<=114))throw Error("wrong body/attack "+f);
   if(at&&(Math.abs(at.width-65.95*65535/65536*65628/65536)>1e-8||Math.abs(at.height-40.5*122543/65536*65628/65536)>1e-8))throw Error("attack aspect");
   const n=g.getImageData(0,0,240,240).data.reduce((s,v,i)=>s+(i%4===3&&v>0?1:0),0);
   if(n===0)throw Error("empty frame "+f);pixels+=n;
   if(d===1)frames.push([f,!!bd,!!at,draws.length,n]);
  }
  const snd=p.sound(99),ctx=new OfflineAudioContext(1,snd.length,snd.sampleRate),src=ctx.createBufferSource();src.buffer=snd;src.connect(ctx.destination);src.start();
  const data=(await ctx.startRendering()).getChannelData(0),orig=ground.sound(452).getChannelData(0);
  if(snd.length!==6086||snd.sampleRate!==11025||!data.some(x=>x!==0)||!data.every((v,i)=>v===orig[i]))throw Error("source #72");
  if(p.sound(98)||p.sound(100)||p.draw(g,120,120,120,1))throw Error("invented frame/cue");
  p.dispose();ground.dispose();if(M.isOriginalItachiAirU(p)||p.draw(g,98,120,120,1)||p.sound(99))throw Error("release");
  return {frames,pixels,pcm:data.length};
 });
 for(const path of ["manifest.json","actor.png","sound-72.wav"]){
  const pattern="**/assets/stock-itachi-air-u/"+path;
  await page.route(pattern,async r=>{const response=await r.fetch(),body=await response.body();body[10]^=1;await r.fulfill({response,body});});
  assert(await page.evaluate(async()=>!(await(await import("./original-stock-itachi.mjs")).loadOriginalItachiAirU())),path);
  await page.unroute(pattern);
 }
 console.log(JSON.stringify(result));
}finally{await browser.close();}
