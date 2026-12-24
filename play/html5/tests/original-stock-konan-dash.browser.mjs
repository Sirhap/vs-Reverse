import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});const requests=[];
 page.on("request",r=>requests.push(r.url()));
 await page.goto(new URL("core/original-stock-konan.mjs",url).href);
 const result=await page.evaluate(async()=>{
  const m=await import("./original-stock-konan.mjs"),a=await import("./original-arcade-candidate-dash.mjs");
  const [p,motion]=await Promise.all([a.loadOriginalArcadeCandidateDash({id:"konan"}),m.loadOriginalKonanMotion()]);
  if(!a.isOriginalArcadeCandidateDash(p,"konan")||a.isOriginalArcadeCandidateDash({...p},"konan"))throw Error("source signature");
  const c=document.createElement("canvas");c.width=360;c.height=260;document.body.append(c);
  const ctx=c.getContext("2d"),orig=ctx.drawImage;let calls=[];
  ctx.drawImage=function(im,...args){const t=this.getTransform();calls.push({matrix:[t.a,t.d,t.e,t.f],cell:args.slice(0,4)});return orig.apply(this,[im,...args]);};
  const at=(frame,facing=1,shadow=false)=>{
   calls=[];ctx.clearRect(0,0,c.width,c.height);const drawn=p.draw(ctx,{frame,x:180,y:190,facing},shadow);
   const rgba=ctx.getImageData(0,0,c.width,c.height).data;let pixels=0;for(let i=3;i<rgba.length;i+=4)if(rgba[i])pixels++;
   return {frame,drawn,pixels,calls:calls.slice(),body:p.body({frame,x:180,y:190,facing})};
  };
  const poses=Array.from({length:14},(_,i)=>at(i+26)),reverse=at(27,-1),reverseBody=at(26,-1).body;
  const pcm=p.audio,original=motion.sound(1041);
  if(!pcm.getChannelData(0).every((v,i)=>v===original.getChannelData(0)[i]))throw Error("original reused source sound differs");
  const audio=new AudioContext();await audio.resume();const n=audio.createBufferSource();n.buffer=pcm;n.connect(audio.destination);n.start();await audio.close();
  const out={timing:[p.first,p.cue,p.launch,p.brake,p.idle],poses,reverse,reverseBody,shadow:at(27,1,true),outside:at(40),dust:[0,1,15].map(i=>p.dust(i)),offset:p.offset,pcm:[pcm.sampleRate,pcm.length,pcm.numberOfChannels]};
  at(27);p.dispose();motion.dispose();
  out.stale=!a.isOriginalArcadeCandidateDash(p,"konan")&&!p.draw(ctx,{frame:27,x:180,y:190,facing:1})&&p.body({frame:26,x:180,y:190,facing:1})===null;
  return out;
 });
 assert.deepEqual(result.timing,[26,27,30,36,40]);
 assert(result.poses.every(p=>p.drawn));
 assert.deepEqual(result.poses.filter(p=>!p.pixels).map(p=>p.frame),[30,31,32,33,34]);
 assert.deepEqual(result.poses.filter(p=>p.body).map(p=>p.frame),[26]);
 assert.deepEqual(result.poses.map(p=>p.calls.length),[1,1,1,1,0,0,0,0,0,1,1,1,1,1]);
 const body=result.poses[0].body;assert(Math.abs(body.x+body.width+result.reverseBody.x-360)<1e-6);
 assert(result.reverse.calls[0].matrix[0]<0&&result.reverse.pixels>0);
 assert(!result.shadow.drawn&&!result.shadow.pixels&&!result.outside.drawn);
 assert.deepEqual(result.dust,[null,null,null]);assert.equal(result.offset,null);assert.deepEqual(result.pcm,[22050,17897,1]);assert(result.stale);
 assert(!requests.some(u=>u.includes("ground-dash-fx")&&u.includes("/assets/")));
 if(process.env.BVN_KONAN_SCREENSHOT)await page.locator("canvas").screenshot({path:process.env.BVN_KONAN_SCREENSHOT});
 for(const file of ["stock-konan-dash/actor.png","stock-konan-motion/sound-46.wav"]){
  const bad=await browser.newPage({serviceWorkers:"block"});await bad.route("**/"+file+"*",r=>r.abort());await bad.goto(new URL("core/original-arcade-candidate-dash.mjs",url).href);
  assert(await bad.evaluate(async()=>await(await import("./original-arcade-candidate-dash.mjs")).loadOriginalArcadeCandidateDash({id:"konan"})===null));await bad.close();
 }
 console.log(JSON.stringify({timing:result.timing,blank:result.poses.filter(p=>!p.pixels).map(p=>p.frame),bodyFrames:result.poses.filter(p=>p.body).map(p=>p.frame),sourceCells:result.poses.map(p=>p.calls[0]?.cell??null),body,reverseBody:result.reverseBody,mirror:result.reverse.calls[0].matrix,pcm:result.pcm,noCommonCue:true,missing2:true}));
}finally{await browser.close();}
