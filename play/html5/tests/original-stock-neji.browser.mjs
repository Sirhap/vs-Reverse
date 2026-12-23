import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(root.hostname));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});
 await page.goto(new URL("core/original-stock-neji.mjs",root).href);
 const results=await page.evaluate(async()=>{
  const {loadOriginalNejiMotion,loadOriginalNejiFirstJ,isOriginalNejiMotion,isOriginalNejiFirstJ}=await import(location.href),out=[];
  const hash=async data=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",data)),x=>x.toString(16).padStart(2,"0")).join("");
  document.body.innerHTML='<canvas width="800" height="600"></canvas>';const ctx=document.querySelector("canvas").getContext("2d",{willReadFrequently:true});
  const temp=document.createElement("canvas");temp.width=400;temp.height=300;const read=temp.getContext("2d",{willReadFrequently:true});
  const opaque=p=>new Uint8Array([...p].filter((v,i)=>i%4<3&&p[(i&~3)+3]===255));
  let args,affine;const draw=ctx.drawImage.bind(ctx);ctx.drawImage=(...a)=>{args=a;affine=ctx.getTransform();return draw(...a);};
  for(const [lane,load,owns,wrong] of [["motion",loadOriginalNejiMotion,isOriginalNejiMotion,isOriginalNejiFirstJ],["j1",loadOriginalNejiFirstJ,isOriginalNejiFirstJ,isOriginalNejiMotion]]){
   const p=await load(),m=await(await fetch("../assets/stock-neji-"+lane+"/manifest.json")).json(),cells=new Set();
   if(!owns(p)||wrong(p)||owns({...p}))throw Error("identity");
   for(const [f,r] of Object.entries(m.rows)){
    for(let t=0;t<r[4].length;t++){
     ctx.clearRect(0,0,800,600);
     if(!p.draw(ctx,+f,300,400,+f%2?1:-1,r[4].length===1?0:t+1)||!ctx.getImageData(200,250,200,250).data.some((v,i)=>i%4===3&&v))throw Error("blank frame "+f);
     const [ox,oy]=m.outer.slice(4),face=+f%2?1:-1;
     if(Math.abs(affine.e-(300+face*(ox/20+r[2]*m.outer[0]/65536)))>1e-4||
        Math.abs(affine.f-(400+oy/20+r[3]*m.outer[3]/65536))>1e-4)throw Error("registration "+f);
     const id=r[4][t];if(cells.has(id))continue;
     const [im,sx,sy,w,h]=args;read.clearRect(0,0,400,300);read.drawImage(im,sx,sy,w,h,0,0,w,h);
     const px=read.getImageData(0,0,w,h).data;if(await hash(opaque(px))!==m.cells[id][7]||await hash(px.filter((_,i)=>i%4===3))!==m.cells[id][6])throw Error("source pixel mismatch "+id);
     cells.add(id);
    }
   }
   for(const [role,v] of Object.entries(m.faces)){
    const im=p.face(role);read.clearRect(0,0,400,300);read.drawImage(im,0,0);
    const px=read.getImageData(0,0,im.width,im.height).data;if(await hash(opaque(px))!==v.opaque||await hash(px.filter((_,i)=>i%4===3))!==v.alpha)throw Error("wrong portrait "+role);
   }
   const cues=[];
   for(const f of Object.keys(m.cues))for(const s of p.sounds(+f)){
    const audio=new OfflineAudioContext(1,s.length,s.sampleRate),source=audio.createBufferSource();source.buffer=s;source.connect(audio.destination);source.start();
    const rendered=await audio.startRendering();if(!rendered.getChannelData(0).some(v=>Math.abs(v)>.02))throw Error("inaudible");cues.push([+f,s.length,s.sampleRate]);
   }
   const key=lane==="motion"?1:124,b=p.bodyArea(key,0,0,1),a=p.bodyArea(key,0,0,-1);
   if(Math.abs(a.x+b.x+b.width)>1e-7||b.width<=0||!b||p.draw(ctx,1139,10,20,1))throw Error("body bounds");
   if(lane==="j1"&&[122,123,124,125,126,136].map(f=>Number(!!p.attackArea(f,0,0,1))).join("")!=="001100")throw Error("active frames");
   if(lane==="motion"){
    for(let i=0;i<130;i++){const {frame,child}=p.introPose(i);if(!p.draw(ctx,frame,250,340,-1,child))throw Error("intro cel "+i);}
    const ends=[p.introPose(57),p.introPose(88),p.introPose(89),p.introPose(105)];
    if(JSON.stringify(ends)!==JSON.stringify([{frame:1107,child:2},{frame:1138,child:15},{frame:1,child:3},{frame:1,child:1}]))throw Error("intra-intro child to idle");
    if(p.bodyArea(1107,0,0,1))throw Error("body absent until controller goes idle");
   }
   out.push([Object.keys(m.rows).length,cells.size,Object.keys(m.faces).length,cues]);p.dispose();
   if(owns(p)||p.sounds(1052).length||p.bodyArea(key,0,0,1)||p.draw(ctx,key,40,80,1))throw Error("stale pack");
  }return out;
 });
 assert.deepEqual(results,[[128,21,4,[[1052,64204,22050]]],[15,4,0,[[124,3304,22050],[124,8064,44100]]]]);
 await page.route("**/stock-neji-motion/neji-m.png",r=>r.fulfill({status:200,contentType:"image/png",body:"wrong"}));
 await page.route("**/stock-neji-j1/sound-61.wav",r=>r.fulfill({status:404}));
 assert(await page.evaluate(async()=>{const m=await import(location.href);return !(await m.loadOriginalNejiMotion())&&!(await m.loadOriginalNejiFirstJ());}));
 console.log("Base Neji F2/#539: 143 authored frames/25 pixel cells, four faces, three native sounds, damaged-media refusal",results);
}finally{await browser.close();}
