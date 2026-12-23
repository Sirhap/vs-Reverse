import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1","[::1]"].includes(root.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-kakashi.mjs",root).href);
 const observed=await page.evaluate(async()=>{
  const {loadOriginalKakashiEncounter:load,isOriginalKakashiEncounter:owns,isOriginalKakashiMotion}=await import(location.href),p=await load();
  if(!owns(p)||isOriginalKakashiMotion(p)||owns({...p}))throw Error("source identity");
  const m=await(await fetch("../assets/stock-kakashi-encounter/manifest.json")).json(),seen=new Set(),body=[],attack=[];
  document.body.innerHTML='<canvas width="800" height="600"></canvas>';const ctx=document.querySelector("canvas").getContext("2d",{willReadFrequently:true});
  const c=document.createElement("canvas");c.width=300;c.height=180;const raw=c.getContext("2d",{willReadFrequently:true}),draw=ctx.drawImage.bind(ctx);
  let args;ctx.drawImage=(...a)=>{args=a;draw(...a);};
  const sha=async data=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",data)),v=>v.toString(16).padStart(2,"0")).join("");
  for(const [f,r] of Object.entries(m.rows)){
   for(let child=0;child<r[4].length;child++)for(const d of [-1,1]){
    const id=r[4][child];
    ctx.clearRect(0,0,800,600);if(!p.draw(ctx,+f,400,430,d,child)||!ctx.getImageData(250,300,300,160).data.some((v,i)=>i%4===3&&v))throw Error("blank "+f);
    if(!seen.has(id)){
     const [im,x,y,w,h]=args;raw.clearRect(0,0,300,180);raw.drawImage(im,x,y,w,h,0,0,w,h);
     if(await sha(raw.getImageData(0,0,w,h).data.filter((_,i)=>i%4===3))!==m.cells[id][6])throw Error("source cell");seen.add(id);
    }
   }
   const bodyRight=p.bodyArea(+f,400,430,1),left=p.bodyArea(+f,400,430,-1);
   if(bodyRight){if(Math.abs(left.x+bodyRight.x+left.width-800)>1e-8)throw Error("body facing");body.push(+f);}
   if(p.attackArea(+f,400,430,1))attack.push(+f);
  }
  if([1215,1235,1352,1380].some(f=>p.draw(ctx,f,400,430,1)))throw Error("callback / stopped root overrun");
  const labels=m.labels,layout=p.bodyArea(1164,0,0,1),fly=m.rows[1177][4],win=m.rows[1351][4];
  const out=[];
  for(const key of [1224,1234]){
   const s=p.sound(key);if(!s)throw Error("missing audio "+key);
   const ctx=new OfflineAudioContext(s.numberOfChannels,s.length,s.sampleRate),src=ctx.createBufferSource();src.buffer=s;src.connect(ctx.destination);src.start();const buf=await ctx.startRendering();
   const energy=i=>buf.getChannelData(i).reduce((a,v)=>a+v*v,0);if(energy(0)<.001)throw Error("silent ");
   {const ratio=key===1224?13284/12989:21255/21845;if(Math.abs(Math.sqrt(energy(0)/energy(1))-ratio)>1e-5)throw Error("wrong original envelope");}
   out.push([s.sampleRate,s.length,s.numberOfChannels]);
  }
  if(["hurt","hurtFly","die"].some(role=>p.voice(role)!==null)||p.sound("voice")||p.sound(1164))throw Error("wrong voice trigger");
  p.dispose();if(owns(p)||p.sound(1224)||p.voice("die")||p.draw(ctx,1164,0,0,1)||p.bodyArea(1164,0,0,1))throw Error("retired");
  return {count:Object.keys(m.rows).length,cells:seen.size,body,attack,out,labels,layout,fly,win};
 });
 assert.equal(observed.count,130);assert.equal(observed.cells,36);
 assert.deepEqual(observed.labels,{1140:"防御",1147:"防御恢复",1164:"被打",1177:"击飞",1184:"击飞_落",1193:"击飞_弹",1200:"击飞_倒",1208:"击飞_起",1224:"起身",1329:"胜利",1359:"失败"});
 assert.deepEqual(observed.body,Array.from({length:37},(_,i)=>1140+i));assert.deepEqual(observed.attack,[]);
 assert.deepEqual(observed.layout,{x:-11/20-236/20,y:-464/20-275/20,width:22269/65536*1319/20,height:59727/65536*810/20});
 assert.deepEqual(observed.fly,[536,536,538,538,540,540,542,542,544,544]);assert.deepEqual(observed.win,[618,618,620,620]);
 assert.deepEqual(observed.out,[[11025,8064,2],[22050,4700,2]]);
 for(const file of ["manifest.json","actor.png","sound-40.wav","sound-49.wav"]){
  const route="**/stock-kakashi-encounter/"+file;await page.route(route,e=>e.fulfill({status:200,contentType:file.endsWith("wav")?"audio/wav":"image/png",body:"different"}));
  assert(await page.evaluate(async()=>!(await(await import(location.href)).loadOriginalKakashiEncounter())));await page.unroute(route);
 }
 console.log("Original base Kakashi: 130 source frames / 36 cels, two nested loops, native wake-up stereo; no registered hurt/fly/death voice or wake-up attack marker.");
}finally{await b.close();}
