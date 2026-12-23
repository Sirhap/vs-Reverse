// Original forest exposes four separate front MovieClips, not one painted opaque layer.
import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});
 await page.goto(new URL("core/original-mode40-senlin-resources.mjs",process.env.BVN_PREVIEW_URL).href);
 const r=await page.evaluate(async()=>{
  const api=await import("./original-mode40-senlin-resources.mjs"),{paintStagePlanes}=await import("./stage-paint.mjs");
  const p=await api.loadOriginalMode40SenlinPack({id:"senlin"});if(!api.isVerifiedOriginalMode40SenlinPack(p))throw Error("missing original forest");
  const hash=async a=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",a))].map(v=>v.toString(16).padStart(2,"0")).join("");
  const c=new OffscreenCanvas(800,600).getContext("2d",{willReadFrequently:true}),pixels=[];
  for(const im of Object.values(p.images)){
    const probe=new OffscreenCanvas(im.width,im.height).getContext("2d");probe.drawImage(im,0,0);const b=probe.getImageData(0,0,im.width,im.height).data;
    for(let i=0;i<b.length;i+=4)if(b[i+3]!==255)b.fill(0,i,i+4);pixels.push([im.width,im.height,await hash(b)]);
  }
  const shots=[];
  for(const [x,actor] of [[0,317],[0,556],[820,960],[820,1040.2+240-82]]){
    const rect={x:actor,y:350,width:10,height:30};c.clearRect(0,0,800,600);
    const q=paintStagePlanes(c,{camera:{applied:true,rect:{x,y:0,width:800,height:600},scale:1},
      layers:p.layers,images:p.images,actorAreas:[rect],mapBottom:600,drawActors(c){c.fillStyle="#d20042";c.fillRect(rect.x,rect.y,rect.width,rect.height);}});
    shots.push({alpha:q.planes.front.map(a=>a.alpha),positions:q.planes.front.map(f=>f.x),pixels:await hash(c.getImageData(0,0,800,600).data)});
  }
  const b=api.getOriginalSenlinBgmBuffer(p),ac=new OfflineAudioContext(2,32000,16000),src=ac.createBufferSource();
  src.buffer=b;src.connect(ac.destination);src.start();const mix=await ac.startRendering();const result={geo:p.stage,pixels,shots,
    audio:[b.sampleRate,b.numberOfChannels,b.length,...[0,1].map(k=>mix.getChannelData(k).some(x=>Math.abs(x)>.01))]};
  p.dispose();return {...result,closed:!api.getOriginalSenlinBgmBuffer(p)&&!api.isVerifiedOriginalMode40SenlinPack(p)};
 });console.log(r);assert(r.closed);assert.deepEqual(r.audio,[16000,2,479808,true,true]);
 assert.deepEqual([r.geo.left,r.geo.right,r.geo.playerBottom,r.geo.p1pos,r.geo.p2pos],[8,1607,556,{x:528.1,y:317.85},{x:791.1,y:317.85}]);
 assert.deepEqual(r.geo.floors,[[117.25,1490.705810546875,440.1],[202.25,1415.1143035888672,315.05],[880.4,1073.0040649414063,266.5]].map(([xFrom,xTo,y])=>({xFrom,xTo,y})));
 assert.deepEqual(r.pixels,[[800,600,"7a0c75236eb8f4106b3fc6bc8f91993c1c7ce54550e70d69c56ac2aa25cfcfd9"],
  [1620,718,"9f88a428a4e2fc61dd2bb12346e8ee5eafcaee2287f09a5650f68dfec8ddf867"],[240,882,"8e4bed6d57011b6677ecdf96b0f8148ec686a4396d361eefc77542bd938edcdf"]]);
 assert.deepEqual(r.shots.map(s=>s.alpha),[[.5,1,1,1],[1,1,1,1],[1,.5,1,1],[1,1,1,1]]);
 assert(r.shots[0].positions.every((x,i)=>Math.abs(x-r.shots[2].positions[i]-82)<1e-6));assert.equal(new Set(r.shots.map(s=>s.pixels)).size,4);
 for(const file of ["senlin/stage.json","senlin/bg.png","senlin/map.png","senlin/tree.png","jianchang/wind.mp3"]){
  const url="**/assets/"+file;await page.route(url,q=>q.fulfill({status:404,body:"missing"}));
  assert(await page.evaluate(async()=>!(await (await import("./original-mode40-senlin-resources.mjs")).loadOriginalMode40SenlinPack({id:"senlin"}))));await page.unroute(url);
 }
}finally{await browser.close();}
