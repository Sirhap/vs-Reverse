import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const page=await browser.newPage({serviceWorkers:"block"});
  await page.goto(new URL("core/original-arcade-continue.mjs",process.env.BVN_PREVIEW_URL).href);
  const r=await page.evaluate(async()=>{
    const {loadOriginalArcadeContinue}=await import("./original-arcade-continue.mjs");
    const pack=await loadOriginalArcadeContinue();if(!pack)throw Error("no verified source media");
    const ctx=document.createElement("canvas").getContext("2d",{willReadFrequently:true});ctx.canvas.width=800;ctx.canvas.height=600;
    const hash=async b=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",b))].map(x=>x.toString(16).padStart(2,"0")).join("");
    const hashes=[];let ct=null;
    for(const f of [5,20,50,55,85,92,124,132,181,238]){
      ctx.clearRect(0,0,800,600);
      if(!pack.paint(ctx,{frame:f,score:12345,arrow:f===50?"yes":f===238?"back":null,drawLoser(ctx){
        const m=ctx.getTransform();ct=[m.a,m.d,m.e,m.f];
      }}))throw Error("bad frame");
      // Independent reference from FFDec full-root F50/F238, crop origin 149.25/142.75.
      const refs=f===50?[[30,30,106,106,106],[421,47,238,238,238],[30,404,54,54,54]]:
          f===238?[[30,30,24,20,19],[122,81,21,17,16]]:[];
      for(const [x,y,...rgb] of refs){const got=ctx.getImageData(x,y,1,1).data;
        if(got[3]!==255||rgb.some((v,i)=>Math.abs(v-got[i])>3))throw Error("FFDec composite pixel at "+[f,x,y,got]);}
      hashes.push(await hash(ctx.getImageData(0,0,800,600).data));
    }
    const sounds={};
    for(const k of ["continue","f20","gameover","f181","focus","confirm"]){
      const b=pack.sound(k),ac=new OfflineAudioContext(b.numberOfChannels,Math.min(44100,b.length),b.sampleRate);
      const src=ac.createBufferSource();src.buffer=b;src.connect(ac.destination);src.start();
      const audio=await ac.startRendering();sounds[k]=[b.numberOfChannels,b.sampleRate,b.length,audio.getChannelData(0).some(x=>Math.abs(x)>.005)];
    }
    const buttons=pack.buttons(50),back=pack.buttons(238);
    const missingActor=pack.paint(ctx,{frame:50,score:0});pack.dispose();return {hashes,sounds,ct,buttons,back,missingActor,disposed:!pack.sound("continue")};
  });
  console.log(r);
  assert(r.disposed&&!r.missingActor);assert.deepEqual(r.ct.slice(0,2),[3,3]);assert(Math.abs(r.ct[2]-377.9)<.001&&Math.abs(r.ct[3]-526.05)<.001);assert.equal(r.buttons.length,2);
  assert.deepEqual(r.buttons.map(b=>[b.name,b.x,b.y,b.width,b.height]),[["yes",80.75,373.35,109,59],["no",614.95,373.35,100,59]]);
  assert.equal(r.back[0].name,"back");assert.equal(r.sounds.continue[2],359424);assert.equal(r.sounds.gameover[2],434304);
  assert(Object.values(r.sounds).every(row=>row.at(-1)));assert(new Set(r.hashes).size>=7);
  for(const name of ["chrome.png","manifest.json","continue.mp3","gameover.wav","f20.wav","f181.wav"]){
    const pattern="**/stock-arcade-continue/"+name;await page.route(pattern,r=>r.fulfill({status:404,body:"missing"}));
    assert(await page.evaluate(async()=>!(await (await import("./original-arcade-continue.mjs")).loadOriginalArcadeContinue())));await page.unroute(pattern);
  }
}finally{await browser.close();}
