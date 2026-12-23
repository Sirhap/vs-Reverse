import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});
 await page.goto(new URL("core/original-sakura-arcade-actor.mjs",process.env.BVN_PREVIEW_URL).href);
 const r=await page.evaluate(async()=>{
   const {loadOriginalSakuraArcadeActor,isOriginalSakuraArcadeActor}=await import("./original-sakura-arcade-actor.mjs");
   const p=await loadOriginalSakuraArcadeActor();if(!isOriginalSakuraArcadeActor(p))throw Error("no canonical actor");
   const rgba=async a=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",a))].map(v=>v.toString(16).padStart(2,"0")).join("");
   const canvas=new OffscreenCanvas(220,220),c=canvas.getContext("2d",{willReadFrequently:true});c.imageSmoothingEnabled=false;
   const m=await(await fetch("../assets/sakura-arcade-actor/manifest.json")).json(),faces={};
   for(const [k,b] of Object.entries(p.faces)){
     const v=new OffscreenCanvas(b.width,b.height).getContext("2d");v.drawImage(b,0,0);
     faces[k]=await rgba(v.getImageData(0,0,b.width,b.height).data);
   }
   const draw=c.drawImage.bind(c);let src;
   c.drawImage=(b,...rest)=>{src=[b,...rest];draw(b,...rest);};
   const seen=new Set(),cues=[];
   for(let age=0;age<94;age++){
     const u=p.introPose(age),o={...u,x:110,y:120},b=p.sound(u.frame);
     c.clearRect(0,0,220,220);if(!p.draw(c,o))throw Error("missing pose "+age);
     const a=c.getImageData(0,0,220,220).data;if(!a.some(v=>v))throw Error("empty pose");
     c.clearRect(0,0,220,220);p.draw(c,{...o,facing:-1});const mirror=c.getImageData(0,0,220,220).data;
     for(let y=0;y<220;y++)for(let x=0;x<220;x++)if(a[(y*220+x)*4+3]!==mirror[(y*220+219-x)*4+3])throw Error("bad registration");
     if(age<61){const sid=m.rows[age][2],r=m.cells[sid].src;
       if(!seen.has(sid)){const v=new OffscreenCanvas(r[2],r[3]).getContext("2d");v.drawImage(src[0],...r,0,0,r[2],r[3]);
         if(await rgba(v.getImageData(0,0,r[2],r[3]).data)!==m.cells[sid].rgba)throw Error("wrong FFDec cel");seen.add(sid);}}
     if(b){const ac=new OfflineAudioContext(b.numberOfChannels,b.length,b.sampleRate),s=ac.createBufferSource();s.buffer=b;s.connect(ac.destination);s.start();
       const got=await ac.startRendering();cues.push([age,u.frame,b.numberOfChannels,b.sampleRate,b.length,got.getChannelData(0).some(x=>Math.abs(x)>.005)]);}
   }
   const hand=[60,61,76,77].map(age=>p.introPose(age));if(p.draw(c,{frame:1078,x:0,y:0})||p.sound(932))throw Error("fabricated media");
   p.dispose();return {faces,hand,cues,shapes:seen.size,disposed:!isOriginalSakuraArcadeActor(p)&&!p.introPose(0)&&!p.sound(1022)};
 });
 console.log(r);assert(r.disposed);assert.equal(r.shapes,6);
 assert.deepEqual(r.cues,[[5,1022,2,44100,41472,true]]);assert.deepEqual(r.hand.map(v=>[v.frame,v.child]),[[1077,0],[1,3],[1,2],[1,3]]);
 assert.deepEqual(r.faces,{
  small:"a585af0748b408131c304ddf9ecda335720e4a79ea4359db707f812377723895",big:"4df81ab90cdfd314629fd251a816fa0d644b207a3632c7cfa0ab9e7353f8a399",
  bar:"b5e7e19e030c39f159715ffb781d621b812889fd8d8ecf1f26f35f109bb543a9",win:"7e6f5ff481ead1695321f05f4c43c55ff9298c30b6dfcd68e1cd9a0a63b3a1e8"});
 for(const name of ["sakura-arcade-actor/bar.png","sakura-arcade-actor/intro.wav","sakura-arcade-actor/actor.png","stock-sakura-base/sakura.png","stock-sakura-j1/j1.png"]){
   const route="**/assets/"+name;await page.route(route,r=>r.fulfill({status:404,body:"missing"}));
   assert(await page.evaluate(async()=>!(await (await import("./original-sakura-arcade-actor.mjs")).loadOriginalSakuraArcadeActor())));await page.unroute(route);
 }
}finally{await browser.close();}
