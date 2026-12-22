// Decode the real stage and map music; no thumbnail or Xianshi substitution.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  for(const failure of [null,"front.png","village.mp3"]){
    const context=await browser.newContext({serviceWorkers:"block"});
    const page=await context.newPage();
    if(failure)await context.route(`**/assets/liuhunjie/${failure}`,route=>route.fulfill({status:404,body:"missing"}));
    assert((await page.goto(url.href)).ok());
    const result=await page.evaluate(async()=>{
      const {loadOriginalMode40LiuhunjiePack,isVerifiedOriginalMode40LiuhunjiePack,getOriginalLiuhunjieBgmBuffer}=await import("./core/original-mode40-liuhunjie-resources.mjs");
      const p=await loadOriginalMode40LiuhunjiePack({id:"liuhunjie"});
      if(!p)return null;
      const audio=getOriginalLiuhunjieBgmBuffer(p);
      const {planStagePlanes}=await import("./core/stage-paint.mjs");
      const plan=planStagePlanes({camera:{applied:true,rect:{x:100,y:100,width:800,height:600},scale:1},layers:p.layers,images:p.images,mapBottom:600,
        actorAreas:[{x:0,y:0,width:1000,height:600}]});
      const proof={verified:isVerifiedOriginalMode40LiuhunjiePack(p),stage:p.stage,layerSizes:Object.values(p.images).map(i=>[i.width,i.height]),
        planeCounts:Object.fromEntries(Object.entries(plan.planes).map(([k,v])=>[k,v.length])),frontAlpha:plan.planes.front[0].alpha,
        music:[audio.sampleRate,audio.numberOfChannels,audio.length]};
      p.dispose();return {...proof,disposed:!isVerifiedOriginalMode40LiuhunjiePack(p)&&!getOriginalLiuhunjieBgmBuffer(p)};
    });
    if(failure)assert.equal(result,null,`${failure} must reject resource pack`);
    else{
      assert(result?.verified&&result.disposed);
      assert.equal(result.stage.id,"liuhunjie");assert.equal(result.stage.floors.length,6);
      assert.deepEqual([result.stage.left,result.stage.right,result.stage.playerBottom],[0,1000,570]);
      assert.deepEqual(result.layerSizes,[[800,600],[1000,327],[1653,65]]);
      assert.deepEqual(result.planeCounts,{bg:1,map:1,front_fix:0,front:1});
      assert.equal(result.frontAlpha,1,"The authored Shape must not be treated as an optical MovieClip");
      assert.deepEqual(result.music,[22050,2,661248]);
      console.log(JSON.stringify(result));
    }
    await context.close();
  }
}finally{await browser.close();}
