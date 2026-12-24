import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-arcade-candidate-dash.mjs",url).href);
 const result=await page.evaluate(async()=>{
  const m=await import("./original-arcade-candidate-dash.mjs"),p=await m.loadOriginalArcadeCandidateDash({id:"uryuu"});
  if(!m.isOriginalArcadeCandidateDash(p,"uryuu")||m.isOriginalArcadeCandidateDash({...p},"uryuu"))throw Error("source signature");
  const c=document.createElement("canvas");c.width=400;c.height=260;document.body.append(c);const ctx=c.getContext("2d"),orig=ctx.drawImage;let calls=[];
  ctx.drawImage=function(im,...args){const t=this.getTransform();calls.push({matrix:[t.a,t.d,t.e,t.f],cell:args.slice(0,4),dest:args.slice(4)});return orig.apply(this,[im,...args]);};
  const pose=(frame,facing=1,shadow=false)=>{
   calls=[];ctx.clearRect(0,0,c.width,c.height);const drawn=p.draw(ctx,{frame,x:180,y:190,facing},shadow);
   const rgba=ctx.getImageData(0,0,c.width,c.height).data;let pixels=0;for(let i=3;i<rgba.length;i+=4)if(rgba[i])pixels++;
   return {frame,drawn,pixels,calls:calls.slice(),body:p.body({frame,x:180,y:190,facing})};
  };
  const frames=Array.from({length:13},(_,i)=>pose(i+30)),reverse=pose(30,-1),shadow=pose(31,1,true);
  const sourceImage=async name=>createImageBitmap(await(await fetch("../assets/candidate-dash/uryuu/"+name+".png")).blob());
  const bmp=await sourceImage("dash"),tinted=await sourceImage("shadow");
  const bank=document.createElement("canvas");bank.width=bmp.width;bank.height=bmp.height;const bc=bank.getContext("2d");
  bc.drawImage(bmp,0,0);const a=bc.getImageData(0,0,bank.width,bank.height).data;bc.clearRect(0,0,bank.width,bank.height);bc.drawImage(tinted,0,0);const t=bc.getImageData(0,0,bank.width,bank.height).data;
  let verified=0;
  for(let i=0;i<a.length;i+=4)if(a[i+3]===255){
   if(t[i]!==a[i]||t[i+1]!==Math.min(255,a[i+1]+150)||t[i+2]!==255||t[i+3]!==255)throw Error("original color offset");
   verified++;
  }
  bmp.close();tinted.close();
  const audio=new AudioContext();await audio.resume();const node=audio.createBufferSource();node.buffer=p.audio;node.connect(audio.destination);node.start();await audio.close();
  const dust=[0,1,2,18,19].map(n=>p.dust(n)?.frame??null),out={frames,reverse,shadow,verified,timing:[p.first,p.launch,p.brake,p.idle],offset:p.offset,dust,pcm:[p.audio.sampleRate,p.audio.length,p.audio.numberOfChannels],outside:pose(43)};
  ctx.clearRect(0,0,c.width,c.height);p.draw(ctx,{frame:31,x:120,y:190,facing:1},true);p.draw(ctx,{frame:32,x:190,y:190,facing:1});
  p.dispose();out.stale=!m.isOriginalArcadeCandidateDash(p,"uryuu")&&!p.draw(ctx,{frame:31,x:180,y:190,facing:1});
  return out;
 });
 assert.deepEqual(result.timing,[30,31,38,43]);assert.deepEqual(result.offset,[0,150,255]);
 assert(result.frames.every(f=>f.drawn&&f.pixels>0&&f.body));assert(result.verified>100);
 assert.equal(new Set(result.frames.map(f=>f.calls[0].cell.join())).size,3);
 assert(Math.abs(result.frames[8].calls[0].dest[0]-result.frames[1].calls[0].dest[0]-.75)<1e-9);
 const b=result.frames[0].body;assert(Math.abs(b.x+b.width+result.reverse.body.x-360)<1e-7);
 assert(result.reverse.calls[0].matrix[0]<0&&result.shadow.pixels>0&&!result.outside.drawn&&result.stale);
 assert.deepEqual(result.dust,[1,1,2,18,null]);assert.deepEqual(result.pcm,[22050,17952,1]);
 if(process.env.BVN_URYUU_DASH_SCREENSHOT)await page.locator("canvas").screenshot({path:process.env.BVN_URYUU_DASH_SCREENSHOT});
 for(const file of ["candidate-dash/uryuu/shadow.png","stock-ground-dash-fx/dash.wav"]){
  const bad=await browser.newPage({serviceWorkers:"block"});await bad.route("**/assets/"+file,r=>r.abort());await bad.goto(new URL("core/original-arcade-candidate-dash.mjs",url).href);
  assert(await bad.evaluate(async()=>await(await import("./original-arcade-candidate-dash.mjs")).loadOriginalArcadeCandidateDash({id:"uryuu"})===null));await bad.close();
 }
 console.log(JSON.stringify({timing:result.timing,offset:result.offset,body:b,bodyFrames:result.frames.length,mirrored:result.reverse.body,sourceCells:result.frames.map(f=>f.calls[0].cell),verifiedShadowPixels:result.verified,pcm:result.pcm,dust:result.dust,missing2:true}));
}finally{await browser.close();}
