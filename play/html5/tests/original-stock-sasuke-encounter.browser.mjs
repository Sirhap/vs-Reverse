// Component-level native art/sound only. Does not simulate a successful game loading receipt.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost","[::1]"].includes(root.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});
 await page.goto(new URL("core/original-stock-sasuke-encounter.mjs",root).href);
 const result=await page.evaluate(async()=>{
   const {loadOriginalSasukeEncounter:load,isOriginalSasukeEncounter:owns}=await import(location.href);
   const p=await load(),m=await(await fetch("../assets/stock-sasuke-encounter/manifest.json")).json();
   if(!owns(p)||owns({}))throw Error("ownership");
   document.body.innerHTML='<canvas width="800" height="600"></canvas>';
   const ctx=document.querySelector("canvas").getContext("2d",{willReadFrequently:true});
   const scratch=document.createElement("canvas");scratch.width=400;scratch.height=300;
   const cells=scratch.getContext("2d",{willReadFrequently:true});
   const hex=async raw=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",raw)),x=>x.toString(16).padStart(2,"0")).join("");
   const checked=new Set(),faces=[],seen=[];
   const original=ctx.drawImage.bind(ctx);let call;
   ctx.drawImage=(...args)=>{call=args;return original(...args);};
   for(const frame of Object.keys(m.rows).map(Number)){
     const ids=m.rows[frame][4];
     for(let tick=0;tick<ids.length;tick++){
       const id=ids[tick],facing=frame%2?-1:1;
       ctx.clearRect(0,0,800,600);call=null;
       if(!p.draw(ctx,frame,400,400,facing,tick)||!ctx.getImageData(220,200,360,300).data.some((v,i)=>i%4===3&&v))throw Error("blank "+frame);
       const [im,x,y,w,h]=call;
       if(checked.has(id))continue;
       cells.clearRect(0,0,400,300);cells.drawImage(im,x,y,w,h,0,0,w,h);
       if(await hex(cells.getImageData(0,0,w,h).data.filter((_,i)=>i%4===3))!==m.leaves[id][6])throw Error("source cell "+frame);
       checked.add(id);
     }
   }
   for(const role of ["small","big","bar","win"]){
     const im=p.face(role),{width:w,height:h}=im;cells.clearRect(0,0,400,300);cells.drawImage(im,0,0);
     if(await hex(cells.getImageData(0,0,w,h).data.filter((_,i)=>i%4===3))!==m.faces[role].alpha)throw Error("portrait "+role);
     faces.push([w,h]);
   }
   for(const f of [864,874,972,"voice"]){
     const s=f==="voice"?p.voice("die"):p.sound(f),out=new OfflineAudioContext(2,s.length,s.sampleRate);
     const player=out.createBufferSource();player.buffer=s;player.connect(out.destination);player.start();
     const buf=await out.startRendering(),left=buf.getChannelData(0),right=buf.getChannelData(1);
     const sum=x=>x.reduce((a,v)=>a+v*v,0),a=sum(left),b=sum(right);
     if(a<.001||b<.001)throw Error("silent cue "+f);
     if(f===864&&Math.abs(Math.sqrt(a/b)-0x33e4/0x32bd)>1e-5||f===874&&Math.abs(Math.sqrt(a/b)-0x5307/0x5555)>1e-5)throw Error("source envelope");
     seen.push([s.length,s.sampleRate,s.numberOfChannels]);
   }
   const right=p.bodyArea(798,100,100,1),left=p.bodyArea(798,100,100,-1);
   if(!right||Math.abs(left.x+right.x+right.width-200)>1e-8||p.bodyArea(835,100,100,1))throw Error("source body");
   if(p.voice("hurt")!==p.voice("die")||p.voice("hurtFly")!==p.voice("die")||p.sound(889)||p.draw(ctx,950,10,10,1))throw Error("event boundary");
   p.dispose();if(owns(p)||p.face("bar")||p.sound(972)||p.draw(ctx,889,100,100,1)||p.bodyArea(798,0,0,1))throw Error("disposal");
   return {frames:Object.keys(m.rows).length,cells:checked.size,faces,seen};
 });
 assert.deepEqual(result,{frames:186,cells:47,faces:[[50,48],[245,62],[102,64],[300,250]],seen:[[8064,11025,2],[4700,22050,2],[87552,44100,2],[23040,44100,2]]});
 await page.route("**/stock-sasuke-encounter/sasuke-m.png",r=>r.fulfill({status:200,contentType:"image/png",body:Buffer.from("invalid")}));
 assert(await page.evaluate(async()=>!(await(await import(location.href)).loadOriginalSasukeEncounter())));
 console.log("Original base Sasuke: all 186 timeline rows, 47 unique pixel cells, 4 source faces, 3 timeline sounds + hurt/fly/death voice, held subclips and bad-media refusal.",result);
}finally{await browser.close();}
