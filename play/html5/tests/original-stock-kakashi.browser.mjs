import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(root.hostname));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});
 await page.goto(new URL("core/original-stock-kakashi.mjs",root).href);
 const results=await page.evaluate(async()=>{
  const {loadOriginalKakashiMotion,loadOriginalKakashiFirstJ,isOriginalKakashiMotion,isOriginalKakashiFirstJ}=await import(location.href),out=[];
  const hash=async data=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",data)),x=>x.toString(16).padStart(2,"0")).join("");
  document.body.innerHTML='<canvas width="800" height="600"></canvas>';const ctx=document.querySelector("canvas").getContext("2d",{willReadFrequently:true});
  const temp=document.createElement("canvas");temp.width=400;temp.height=300;const read=temp.getContext("2d",{willReadFrequently:true});
  let args;const draw=ctx.drawImage.bind(ctx);ctx.drawImage=(...a)=>{args=a;return draw(...a);};
  for(const [lane,load,owns,wrong] of [["motion",loadOriginalKakashiMotion,isOriginalKakashiMotion,isOriginalKakashiFirstJ],["j1",loadOriginalKakashiFirstJ,isOriginalKakashiFirstJ,isOriginalKakashiMotion]]){
   const p=await load(),m=await(await fetch("../assets/stock-kakashi-"+lane+"/manifest.json")).json(),cells=new Set();
   if(!owns(p)||wrong(p)||owns({...p}))throw Error("identity");
   for(const [f,r] of Object.entries(m.rows)){
    for(let t=0;t<r[4].length;t++){
     ctx.clearRect(0,0,800,600);
     if(!p.draw(ctx,+f,300,400,+f%2?1:-1,t)||!ctx.getImageData(200,250,200,250).data.some((v,i)=>i%4===3&&v))throw Error("blank frame "+f);
     const id=r[4][t];if(cells.has(id))continue;
     const [im,sx,sy,w,h]=args;read.clearRect(0,0,400,300);read.drawImage(im,sx,sy,w,h,0,0,w,h);
     if(await hash(read.getImageData(0,0,w,h).data.filter((_,i)=>i%4===3))!==m.cells[id][6])throw Error("source pixel mismatch "+id);
     cells.add(id);
    }
   }
   for(const [role,v] of Object.entries(m.faces)){
    const im=p.face(role);read.clearRect(0,0,400,300);read.drawImage(im,0,0);
    if(await hash(read.getImageData(0,0,im.width,im.height).data.filter((_,i)=>i%4===3))!==v.alpha)throw Error("wrong portrait "+role);
   }
   const cues=[];
   for(const f of Object.keys(m.audio)){
    const s=p.sound(+f),audio=new OfflineAudioContext(1,s.length,s.sampleRate),source=audio.createBufferSource();source.buffer=s;source.connect(audio.destination);source.start();
    const rendered=await audio.startRendering();if(!rendered.getChannelData(0).some(v=>Math.abs(v)>.02))throw Error("inaudible");if(+f===46){const energy=i=>s.getChannelData(i).reduce((a,v)=>a+v*v,0);
      if(s.numberOfChannels!==2||Math.abs(Math.sqrt(energy(0)/energy(1))-13284/12989)>1e-5)throw Error("jump sound envelope");}
     cues.push([+f,s.length,s.sampleRate]);
   }
   const key=lane==="motion"?1:143,b=p.bodyArea(key,0,0,1),a=p.bodyArea(key,0,0,-1);
   if(Math.abs(a.x+b.x+b.width)>1e-7||b.width<=0||!b||p.draw(ctx,1310,10,20,1))throw Error("body bounds");
   if(lane==="j1"&&[140,142,143,144,145,156].map(f=>Number(!!p.attackArea(f,0,0,1))).join("")!=="001100")throw Error("active frames");
   out.push([Object.keys(m.rows).length,cells.size,Object.keys(m.faces).length,cues]);p.dispose();
   if(owns(p)||p.sound(1297)||p.bodyArea(key,0,0,1)||p.draw(ctx,key,40,80,1))throw Error("stale pack");
  }return out;
 });
 assert.deepEqual(results,[[101,39,4,[[46,8064,11025],[1297,8064,44100]]],[17,6,0,[[144,8064,44100]]]]);
 await page.route("**/stock-kakashi-motion/kakashi-m.png",r=>r.fulfill({status:200,contentType:"image/png",body:"wrong"}));
 await page.route("**/stock-kakashi-j1/sound-54.wav",r=>r.fulfill({status:404}));
 assert(await page.evaluate(async()=>{const m=await import(location.href);return !(await m.loadOriginalKakashiMotion())&&!(await m.loadOriginalKakashiFirstJ());}));
 console.log("Base Kakashi F2/#642: 118 authored frames/45 pixel cells, four faces, three native sounds, damaged-media refusal",results);
}finally{await browser.close();}
