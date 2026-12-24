import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-arcade-candidate-dash.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const {loadOriginalArcadeCandidateDash:load,isOriginalArcadeCandidateDash:own}=await import("./original-arcade-candidate-dash.mjs");
  const d=await load({id:"juggo"}),cv=document.createElement("canvas");cv.width=260;cv.height=190;
  const ctx=cv.getContext("2d",{willReadFrequently:true});const paint=(frame,shadow=false,facing=1)=>{ctx.clearRect(0,0,260,190);const ok=d.draw(ctx,{frame,x:130,y:145,facing},shadow);return [ok,Array.from(ctx.getImageData(0,0,260,190).data)];};
  const atlas=async name=>{const im=await createImageBitmap(await (await fetch("../assets/candidate-dash/juggo/"+name+".png")).blob());const c=document.createElement("canvas");c.width=im.width;c.height=im.height;const x=c.getContext("2d");x.drawImage(im,0,0);return [true,Array.from(x.getImageData(0,0,c.width,c.height).data)];};
  const orig=await atlas("dash"),shadow=await atlas("shadow"),delta=[];let pCount=0;
  for(let i=0;i<orig[1].length;i+=4)if(orig[1][i+3]===255&&shadow[1][i+3]===255){pCount++;delta.push([shadow[1][i]===Math.min(255,orig[1][i]+100),shadow[1][i+1]===Math.min(255,orig[1][i+1]+40),shadow[1][i+2]===orig[1][i+2]].every(Boolean));}
  const hash=async(frame,facing=1)=>{const data=paint(frame,false,facing)[1];return [...new Uint8Array(await crypto.subtle.digest("SHA-256",Uint8Array.from(data)))].map(x=>x.toString(16).padStart(2,"0")).join("");};
  const body=d.body({frame:27,x:300,y:571,facing:-1}),frames=await Promise.all([26,27,28,29,30,31,32,33,34,35,36,37,38,39].map(f=>hash(f)));
  const result={keys:[d.first,d.launch,d.brake,d.idle],offset:d.offset,body,frames,mirror:(await hash(26,-1))!==(await hash(26)),tinted:[pCount,delta.every(Boolean)],audio:d.audio.length,dust:!!d.dust(1)?.cell,owned:own(d,"juggo")};
  d.dispose();result.released=!own(d);return result;
 });
 assert.deepEqual(r.keys,[26,27,36,40]);assert.deepEqual(r.offset,[100,40,0]);assert(r.body.width>0&&r.body.height>0&&r.mirror&&r.tinted[0]>50&&r.tinted[1]&&r.audio>0&&r.dust&&r.owned&&r.released);
 assert.notEqual(r.frames[10],r.frames[11]);assert.equal(r.frames[10],r.frames[13]);assert.notEqual(r.frames[10],r.frames[12]);assert.equal(r.frames[0],r.frames[11]);assert.notEqual(r.frames[0],r.frames[1]);
 console.log(JSON.stringify(r));
 const c=await browser.newPage({serviceWorkers:"block"});await c.route("**/assets/candidate-dash/juggo/shadow.png",q=>q.abort());await c.goto(new URL("core/original-arcade-candidate-dash.mjs",url).href);
 assert.equal(await c.evaluate(async()=>{const m=await import("./original-arcade-candidate-dash.mjs");return await m.loadOriginalArcadeCandidateDash({id:"juggo"})===null;}),true);
}finally{await browser.close();}
