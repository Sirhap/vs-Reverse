import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(base.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"}),errors=[],external=[];page.on("pageerror",e=>errors.push(e.message));
 await page.route("**/*",r=>new URL(r.request().url()).origin===base.origin?r.continue():(external.push(r.request().url()),r.abort()));
 await page.goto(new URL("core/original-stock-juggo.mjs",base).href);
 const r=await page.evaluate(async()=>{
  const m=await import("./original-stock-juggo.mjs"),[p,chain,u]=await Promise.all([m.loadOriginalJuggoThrows(),m.loadOriginalJuggoChain(),m.loadOriginalJuggoNeutralU()]);
  if(!m.isOriginalJuggoThrows(p)||m.isOriginalJuggoThrows(chain))throw Error("wrong actor identity");
  const can=document.createElement("canvas");can.width=320;can.height=240;document.body.replaceChildren(can);const ctx=can.getContext("2d",{willReadFrequently:true}),draw=ctx.drawImage;
  let count=0;ctx.drawImage=function(...a){count++;return draw.apply(this,a);};
  const rows={},cues={};
  for(const [start,end] of [[495,507],[521,539]])for(let f=start;f<=end;f++){
   if(p.cueIds(f).length)cues[f]=p.cueIds(f);
   const both=[];for(const face of [1,-1]){
    count=0;ctx.clearRect(0,0,320,240);if(!p.draw(ctx,f,160,150,face))throw Error("missing frame "+f);
    const rgba=ctx.getImageData(0,0,320,240).data;let n=0,left=320,right=0;
    for(let i=3;i<rgba.length;i+=4)if(rgba[i]){n++;const x=(i>>2)%320;left=Math.min(left,x);right=Math.max(right,x);}
    both.push({n,left,right,count,body:p.bodyArea(f,160,150,face),hit:p.attackArea(f,160,150,face),id:p.attackId(f)});
   }rows[f]=both;
  }
  const refs={66:chain.sound(164),67:chain.sound(167),172:u.sound(172)},pcm={};
  for(const id of [66,67,172]){
   const b=p.sound(id),ref=refs[id],ac=new OfflineAudioContext(1,b.length,b.sampleRate),src=ac.createBufferSource();
   src.buffer=b;src.connect(ac.destination);src.start();const out=(await ac.startRendering()).getChannelData(0);
   if(b.length!==ref.length||b.sampleRate!==ref.sampleRate||!out.some(v=>Math.abs(v)>.005)||!out.every((v,i)=>v===ref.getChannelData(0)[i]))throw Error("wrong original PCM "+id);
   pcm[id]=[b.length,b.sampleRate,b.numberOfChannels];
  }
  const ac=new OfflineAudioContext(1,5787,11025);for(const id of p.cueIds(500)){const src=ac.createBufferSource();src.buffer=p.sound(id);src.connect(ac.destination);src.start();}
  const mix=(await ac.startRendering()).getChannelData(0),a=refs[66].getChannelData(0),b=refs[67].getChannelData(0);
  if(!mix.every((v,i)=>Math.abs(v-(a[i]+(b[i]??0)))<1e-6))throw Error("F500 simultaneous cues not preserved");
  for(const f of [494,508,520,540])if(p.draw(ctx,f,0,0,1)||p.bodyArea(f,0,0,1)||p.attackArea(f,0,0,1)||p.cueIds(f).length)throw Error("scope");
  p.dispose();chain.dispose();u.dispose();if(m.isOriginalJuggoThrows(p)||p.cueIds(500).length)throw Error("retired");
  return {rows,cues,pcm,mix:mix.length};
 });
 const anchors={496:["sh1",27017,40142,114,-173],497:["sh1",27017,40142,114,-173],501:["sh12",27017,40142,214,-173],502:["sh12",27017,40142,214,-173],522:["sh2",27017,40142,114,-253],523:["sh2",27017,40142,114,-253],528:["sh22",63298,40142,113,-383],529:["sh22",63298,40142,113,-383]};
 const near=(a,b)=>assert(Math.abs(a-b)<1e-7);
 const mark=(q,face,[sx,sy,tx,ty])=>{const x=(tx-13)/20,w=sx/65536*1319/20;near(q.x,160+(face===1?x:-x-w));near(q.y,150-478/20+ty/20*65582/65536);near(q.width,w);near(q.height,sy/65536*810/20*65582/65536);};
 assert.equal(Object.keys(r.rows).length,32);
 for(const [f,poses] of Object.entries(r.rows)){
  assert(Math.abs(poses[0].left+poses[1].right-319)<=1&&Math.abs(poses[0].right+poses[1].left-319)<=1);
  for(const [i,q] of poses.entries()){assert(q.n>0&&q.count===(+f>=528&&+f<=535?2:1));const face=i?-1:1;mark(q.body,face,[22003,90467,-226,-658]);const a=anchors[f];assert.equal(q.id,a?.[0]??null);if(a)mark(q.hit,face,a.slice(1));else assert.equal(q.hit,null);}
 }
 assert.deepEqual(r.cues,{500:[66,67],526:[66],528:[172]});assert.deepEqual(r.pcm,{66:[5787,11025,1],67:[4130,11025,1],172:[6345,11025,1]});assert.equal(r.mix,5787);
 const missing=["throws/manifest.json","throws/actor.png","chain/sound-66.wav","chain/sound-67.wav","neutral-u/sound-172.wav"];
 for(const path of missing){const glob="**/stock-juggo-"+path;let n=0;await page.route(glob,x=>{n++;return x.abort();});
  assert(await page.evaluate(async()=>!(await (await import("./original-stock-juggo.mjs")).loadOriginalJuggoThrows()))&&n,path);await page.unroute(glob);}
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({frames:32,facingDraws:64,overlays:8,hitFrames:Object.keys(anchors).map(Number),cues:r.cues,pcm:r.pcm,simultaneous:r.mix,missing:5}));
}finally{await browser.close();}
