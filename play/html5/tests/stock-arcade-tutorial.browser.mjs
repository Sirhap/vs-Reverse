import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
const route=process.env.BVN_TUTORIAL_ROUTE??"click";
assert(["natural","click","key","damaged","manifest"].includes(route));
try{
  const page=await browser.newPage({viewport:{width:800,height:600},serviceWorkers:"block"});
  await page.goto(new URL("core/original-stock-arcade-tutorial.mjs",url).href);
  if(route==="damaged"||route==="manifest")await page.route("**/stock-arcade-tutorial/"+(route==="damaged"?"frames-068.json":"manifest.json"),r=>r.fulfill({status:200,contentType:"application/json",body:"{}"}));
  const start=await page.evaluate(async base=>{
    const [{loadOriginalArcadeTutorial},{createStockArcadeTutorial},{loadOriginalStockSettings},{createStockCharacterSelectAudio}]=await Promise.all(
      ["original-stock-arcade-tutorial","stock-arcade-tutorial-preview","original-stock-settings","stock-character-select-audio"].map(n=>import(new URL("core/"+n+".mjs",base))));
    const [pack,settings]=await Promise.all([loadOriginalArcadeTutorial(),loadOriginalStockSettings()]);if(!pack||!settings)return null;
    const music=[],origStart=AudioBufferSourceNode.prototype.start,origStop=AudioBufferSourceNode.prototype.stop;
    AudioBufferSourceNode.prototype.start=function(...args){if(this.buffer===settings.back)music.push(["start",this.buffer.sampleRate,this.buffer.numberOfChannels,this.loop]);return origStart.apply(this,args);};
    AudioBufferSourceNode.prototype.stop=function(...args){if(this.buffer===settings.back)music.push(["stop"]);return origStop.apply(this,args);};
    const audio=createStockCharacterSelectAudio({music:settings.back,back:settings.back},{acceptedCueIds:[]});
    document.body.innerHTML="";document.body.style.margin="0";const c=document.createElement("canvas");c.width=800;c.height=600;document.body.append(c);
    const ctx=c.getContext("2d",{willReadFrequently:true});const draws=[],labels=[],fill=ctx.fillText.bind(ctx),draw=ctx.drawImage.bind(ctx);
    ctx.fillText=(...args)=>{labels.push(args[0]);return fill(...args);};ctx.drawImage=(bitmap,...args)=>{draws.push([bitmap.width,bitmap.height,...args]);return draw(bitmap,...args);};
    let completed=0;const s=createStockArcadeTutorial(pack,{players:{1:{up:90}},audio,onComplete:()=>completed++});window.session=s;
    window.report=()=>({state:s.state,completed,music:[...music],ticks:window.ticks});
    c.addEventListener("pointerup",e=>{void audio.unlock(e);s.tap(e.offsetX,e.offsetY,performance.now());});
    document.addEventListener("keydown",e=>s.key(e.code,performance.now()));
    window.play=()=>{window.ticks=0;const tick=()=>{if(s.state.complete||s.state.failed)return;if(s.step()){window.ticks++;s.draw(ctx);}setTimeout(tick,1000/30);};tick();};
    window.dispose=()=>{s.dispose();audio.destroy();settings.dispose();};
    s.draw(ctx);return {frame:s.state.frame,keys:[...labels],registration:draws[0],pixel:[...ctx.getImageData(200,380,1,1).data]};
  },url.href);
  if(route==="manifest"){assert.equal(start,null);console.log("Damaged manifest rejected");}
  else{
    assert.equal(start.frame,2);assert.deepEqual(start.registration,[801,601,-.2,-.8]);assert.deepEqual(start.pixel,[7,7,7,255]);assert.deepEqual(start.keys,["Z","S","A","D","I","U","O","K","J","L"]);
    if(route==="natural")await page.mouse.click(100,100);
    else{
      await page.mouse.click(741,28);assert.equal((await page.evaluate(()=>window.report())).state.skipping,false);
      await page.waitForTimeout(1030);await page.mouse.click(700,20);assert.equal((await page.evaluate(()=>window.report())).state.skipping,false);
      if(route==="key"){await page.keyboard.press("KeyZ");assert.equal((await page.evaluate(()=>window.report())).state.skipping,false);await page.keyboard.press("KeyJ");}
      else await page.mouse.click(741,28);
      assert.equal((await page.evaluate(()=>window.report())).state.skipping,true);
    }
    await page.evaluate(()=>window.play());
    if(route==="natural"&&process.env.BVN_TUTORIAL_SHOT){
      await page.waitForFunction(()=>window.session.state.frame>=350,null,{timeout:60000});
      await page.screenshot({path:process.env.BVN_TUTORIAL_SHOT});
    }
    await page.waitForFunction(()=>window.session.state.complete||window.session.state.failed,null,{timeout:120000});
    const result=await page.evaluate(()=>window.report());
    assert.deepEqual(result.music,[["start",16000,2,true],["stop"]]);
    if(route==="damaged"){assert(result.state.failed);assert.equal(result.completed,0);assert(!result.state.complete);}
    else {assert.equal(result.state.frame,1211);assert.equal(result.completed,1);assert.equal(result.ticks,route==="natural"?1209:13);assert.equal(result.state.skipping,route!=="natural");}
    console.log(JSON.stringify({route,start,result}));await page.evaluate(()=>window.dispose());
  }
}finally{await browser.close();}
