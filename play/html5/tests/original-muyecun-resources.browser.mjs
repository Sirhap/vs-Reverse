// Decode exact Leaf Village exports; absent original planes remain absent, even if an actor crosses them.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 for(const failure of [null,"missing-map","missing-bgm","wrong-layout"]){
  const page=await browser.newPage({serviceWorkers:"block"});
  if(failure==="missing-map"||failure==="missing-bgm"){
   const path=failure==="missing-map"?"muyecun/map.png":"liuhunjie/village.mp3";
   await page.route("**/assets/"+path,r=>r.abort());
  }else if(failure==="wrong-layout")await page.route("**/assets/muyecun/stage.json",async r=>{
   const response=await r.fetch();const altered=await response.json();altered.geometry.floors.reverse();
   await r.fulfill({response,json:altered});
  });
  // This module-only test intentionally does not enter any game or play a sound.
  await page.goto(new URL("core/original-mode40-muyecun-resources.mjs",url).href);
  const result=await page.evaluate(async()=>{
   const m=await import("./original-mode40-muyecun-resources.mjs");
   const load=id=>m.loadOriginalMode40MuyecunPack({id});
   if(await load("liuhunjie")||m.isVerifiedOriginalMode40MuyecunPack({scene:"muyecun"}))throw Error("Unexpected source admission");
   const pack=await load("muyecun");if(!pack)return null;
   const {planStagePlanes}=await import("./stage-paint.mjs");
   const plan=planStagePlanes({camera:{applied:true,scale:1,rect:{x:125,y:60,width:800,height:600}},mapBottom:600,
    layers:pack.layers,images:pack.images,actorAreas:[{x:0,y:0,width:1000,height:600}]});
   const px=(id,positions)=>{
    const bitmap=pack.images["stage-"+id],c=document.createElement("canvas");c.width=bitmap.width;c.height=bitmap.height;
    const ctx=c.getContext("2d");ctx.drawImage(bitmap,0,0);
    return positions.map(([x,y])=>Array.from(ctx.getImageData(x,y,1,1).data));
   };
   const sound=m.getOriginalMuyecunBgmBuffer(pack);
   const evidence={admitted:m.isVerifiedOriginalMode40MuyecunPack(pack),stage:pack.stage,
    dims:pack.layers.map(v=>[v.assetId,pack.images[v.assetId].width,pack.images[v.assetId].height]),
    planes:Object.fromEntries(Object.entries(plan.planes).map(([k,v])=>[k,v.length])),
    mapRect:pack.layers[1],bgPixels:px("bg",[[80,50],[350,100]]),mapPixels:px("map",[[50,130],[875,190]]),
    audio:[sound.sampleRate,sound.numberOfChannels,sound.length]};
   pack.dispose();return {...evidence,disposed:!m.isVerifiedOriginalMode40MuyecunPack(pack)&&!m.getOriginalMuyecunBgmBuffer(pack)};
  });
  if(failure)assert.equal(result,null,failure+" must reject loading");
  else {
   assert(result.admitted&&result.disposed);
   assert.deepEqual(result.dims,[["stage-bg",800,600],["stage-map",1000,222]]);
   assert.deepEqual(result.planes,{bg:1,map:1,front_fix:0,front:0});
   assert.deepEqual(result.bgPixels,[[91,165,214,255],[107,181,220,255]]);
   assert.deepEqual(result.mapPixels,[[99,32,15,255],[255,229,182,255]]);
   assert.deepEqual(result.audio,[22050,2,661248]);
   const g=result.stage;
   assert.deepEqual([g.id,g.left,g.right,g.bottom,g.playerBottom,g.p1pos.x,g.p2pos.x,g.p1pos.y,g.p2pos.y],
    ["muyecun",0,1000,600,570,374.1,637.1,569.85,569.85]);
   assert.equal(g.floors.length,9);
   assert.deepEqual(g.floors.map(f=>[f.xFrom,Math.round(100*f.y)/100]),
    [[27.3,458.95],[310,412],[614.25,477.95],[800.25,390],[806.85,466.6],[909,440],[591.25,440],[498.45,405.35],[171.2,432.7]]);
   assert(Math.abs(result.mapRect.y-378.65)<1e-8);assert.equal(result.mapRect.width,1000*65539/65536);
  }
  console.log(JSON.stringify(failure?{failure,rejected:true}:{planes:result.planes,pixels:[result.bgPixels,result.mapPixels],audio:result.audio,platforms:9}));
  await page.close();
 }
}finally{await browser.close();}
