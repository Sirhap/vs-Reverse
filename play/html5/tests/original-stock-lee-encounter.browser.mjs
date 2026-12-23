import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1","[::1]"].includes(root.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-lee.mjs",root).href);
 const observed=await page.evaluate(async()=>{
  const {loadOriginalLeeEncounter:load,isOriginalLeeEncounter:owns,isOriginalLeeMotion}=await import(location.href),p=await load();
  if(!owns(p)||isOriginalLeeMotion(p)||owns({...p}))throw Error("source identity");
  const m=await(await fetch("../assets/stock-lee-encounter/manifest.json")).json(),seen=new Set(),body=[],attack=[];
  document.body.innerHTML='<canvas width="800" height="600"></canvas>';const ctx=document.querySelector("canvas").getContext("2d",{willReadFrequently:true});
  const c=document.createElement("canvas");c.width=300;c.height=180;const raw=c.getContext("2d",{willReadFrequently:true}),draw=ctx.drawImage.bind(ctx);
  let args;ctx.drawImage=(...a)=>{args=a;draw(...a);};
  const sha=async data=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",data)),v=>v.toString(16).padStart(2,"0")).join("");
  for(const [f,r] of Object.entries(m.rows)){
   const id=r[4][0];for(const d of [-1,1]){
    ctx.clearRect(0,0,800,600);if(!p.draw(ctx,+f,400,430,d)||!ctx.getImageData(250,300,300,160).data.some((v,i)=>i%4===3&&v))throw Error("blank "+f);
    if(!seen.has(id)){
     const [im,x,y,w,h]=args;raw.clearRect(0,0,300,180);raw.drawImage(im,x,y,w,h,0,0,w,h);
     if(await sha(raw.getImageData(0,0,w,h).data.filter((_,i)=>i%4===3))!==m.cells[id][6])throw Error("source cell");seen.add(id);
    }
   }
   const bodyRight=p.bodyArea(+f,400,430,1),left=p.bodyArea(+f,400,430,-1);
   if(bodyRight){if(Math.abs(left.x+bodyRight.x+left.width-800)>1e-8)throw Error("body facing");body.push(+f);}
   if(p.attackArea(+f,400,430,1))attack.push(+f);
  }
  if([1038,1064,1181,1209].some(f=>p.draw(ctx,f,400,430,1)))throw Error("callback / stopped root overrun");
  const labels=m.labels,layout=p.bodyArea(987,0,0,1),wake=p.attackArea(1056,0,0,1);
  const out=[];
  for(const key of [1053,1063,1161,"voice"]){
   const s=key==="voice"?p.voice("die"):p.sound(key);if(!s)throw Error("missing audio "+key);
   const ctx=new OfflineAudioContext(s.numberOfChannels,s.length,s.sampleRate),src=ctx.createBufferSource();src.buffer=s;src.connect(ctx.destination);src.start();const buf=await ctx.startRendering();
   const energy=i=>buf.getChannelData(i).reduce((a,v)=>a+v*v,0);if(energy(0)<.001)throw Error("silent ");
   if(key===1053||key===1063){const ratio=key===1053?13405/12909:21349/21845;if(Math.abs(Math.sqrt(energy(0)/energy(1))-ratio)>1e-5)throw Error("wrong original envelope");}
   out.push([s.sampleRate,s.length,s.numberOfChannels]);
  }
  if(p.voice("hurt")!==p.voice("die")||p.voice("hurtFly")!==p.voice("die")||p.sound("voice")||p.sound(987))throw Error("wrong voice trigger");
  p.dispose();if(owns(p)||p.sound(1161)||p.voice("die")||p.draw(ctx,987,0,0,1)||p.bodyArea(987,0,0,1))throw Error("retired");
  return {count:Object.keys(m.rows).length,cells:seen.size,body,attack,out,labels,layout,wake};
 });
 assert.equal(observed.count,124);assert.equal(observed.cells,21);
 assert.deepEqual(observed.labels,{969:"防御",975:"防御恢复",987:"被打",1000:"击飞",1005:"击飞_落",1015:"击飞_弹",1024:"击飞_倒",1033:"击飞_起",1053:"起身",1158:"胜利",1188:"失败"});
 assert.deepEqual(observed.body,Array.from({length:31},(_,i)=>969+i));assert.deepEqual(observed.attack,[1056,1057]);
 const marker=(a,d,x,y)=>({x:18/20+57943/65536*x/20,y:-401/20+56692/65536*y/20,width:57943/65536*a/65536*1319/20,height:56692/65536*d/65536*810/20});
 assert.deepEqual(observed.layout,marker(21529,90738,-216,-638));assert.deepEqual(observed.wake,marker(37492,92300,70,-558));
 assert.deepEqual(observed.out,[[11025,8064,2],[22050,4700,2],[11025,20000,1],[11025,12744,1]]);
 for(const file of ["actor.png","sound-1.wav","sound-455.wav"]){
  const route="**/stock-lee-encounter/"+file;await page.route(route,e=>e.fulfill({status:200,contentType:file.endsWith("wav")?"audio/wav":"image/png",body:"different"}));
  assert(await page.evaluate(async()=>!(await(await import(location.href)).loadOriginalLeeEncounter())));await page.unroute(route);
 }
 console.log("Original base Lee damage/round art: 124 source frames / 21 cels, standing and wake-up markers, native stereo envelope and die voice.");
}finally{await b.close();}
