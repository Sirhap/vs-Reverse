// Compare Chromium-decoded bitmap pixels with the offline FFDec sprites, not thumbnails.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const page=await browser.newPage({serviceWorkers:"block"});
  await page.goto(new URL("core/original-mode40-jianchang-resources.mjs",process.env.BVN_PREVIEW_URL).href);
  const r=await page.evaluate(async()=>{
    const api=await import("./original-mode40-jianchang-resources.mjs");
    const {paintStagePlanes}=await import("./stage-paint.mjs");
    const p=await api.loadOriginalMode40JianchangPack({id:"jianchang"});
    if(!api.isVerifiedOriginalMode40JianchangPack(p))throw Error("no signed map");
    const hash=async x=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",x))].map(v=>v.toString(16).padStart(2,"0")).join("");
    const ctx=document.createElement("canvas").getContext("2d",{willReadFrequently:true});
    const pixels=[];
    for(const l of p.layers){
      const im=p.images[l.assetId];ctx.canvas.width=im.width;ctx.canvas.height=im.height;ctx.drawImage(im,0,0);
      // Transparent/antialiased edges may roundtrip differently via premultiplication.
      // Opaque RGB is platform-lossless and includes scenery / logo / front blades.
      const rgba=ctx.getImageData(0,0,im.width,im.height).data;
      for(let i=0;i<rgba.length;i+=4)if(rgba[i+3]!==255)rgba.fill(0,i,i+4);
      pixels.push([im.width,im.height,await hash(rgba)]);
    }
    ctx.canvas.width=800;ctx.canvas.height=600;const views=[];
    for(const x of [0,1247]){
      const plan=paintStagePlanes(ctx,{camera:{applied:true,rect:{x,y:0,width:800,height:600},scale:1},layers:p.layers,images:p.images,
        actorAreas:[{x:500,y:500,width:1200,height:200}],mapBottom:600});
      views.push([plan.planes.front[0].alpha,plan.planes.front[0].x,await hash(ctx.getImageData(0,0,800,600).data)]);
    }
    const audio=api.getOriginalJianchangBgmBuffer(p);
    const ac=new OfflineAudioContext(2,32000,16000),src=ac.createBufferSource();src.buffer=audio;src.connect(ac.destination);src.start(0);
    const rendered=await ac.startRendering(),l=rendered.getChannelData(0),r=rendered.getChannelData(1);
    const result={geo:p.stage,pixels,views,audio:[audio.sampleRate,audio.numberOfChannels,audio.length,l.some(v=>Math.abs(v)>.01),r.some(v=>Math.abs(v)>.01)]};
    p.dispose();return {...result,closed:!api.isVerifiedOriginalMode40JianchangPack(p)&&!api.getOriginalJianchangBgmBuffer(p)};
  });
  console.log(r);
  assert(r.closed);assert.deepEqual(r.audio,[16000,2,479808,true,true]);
  assert.deepEqual(r.geo.floors,[]);assert.deepEqual([r.geo.left,r.geo.right,r.geo.playerBottom],[0,2047,554]);
  assert.deepEqual(r.geo.p1pos,{x:874.1,y:554.85});assert.deepEqual(r.geo.p2pos,{x:1137.1,y:554.85});
  assert.deepEqual(r.pixels,[[800, 600, "8c437545869c8ec3edf599b4492aadc8ff64fc1bed9d995358b3f4faf7507c72"], [2048, 216, "c267037024d572f21ea01e7dda543cd2ac2772a0aa91c5d075bbdccce420c4c9"], [3051, 64, "864bd95856a19c7fb44fb69f58723f0e1d2041ab01bcf26106ad2d8e5b179e79"]]);
  assert.equal(r.views[0][0],1);assert.equal(r.views[1][0],1);assert(Math.abs(r.views[0][1]-r.views[1][1]-124.7)<1e-9);assert.notEqual(r.views[0][2],r.views[1][2]);
  for(const file of ["stage.json","bg.png","map.png","front.png","wind.mp3"]){
    const path="**/jianchang/"+file;await page.route(path,route=>file==="wind.mp3"?route.fulfill({status:404,body:"missing"}):
      route.fulfill({status:200,contentType:file.endsWith("png")?"image/png":"application/json",body:"corrupt"}));
    assert.equal(await page.evaluate(async()=>await (await import("./original-mode40-jianchang-resources.mjs")).loadOriginalMode40JianchangPack({id:"jianchang"})),null);
    await page.unroute(path);
  }
}finally{await browser.close();}
