// Real Chromium PCM admission and native one-shots driven by the isolated
// Gaara assist model. This test does not admit the assistant into a live fight.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"), url=new URL(process.env.BVN_PREVIEW_URL);
assert(url.protocol==="http:"&&["127.0.0.1","localhost"].includes(url.hostname)&&!url.username&&!url.password);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:["--no-sandbox"]});
const portal="a57b40f1bd729831a77f3ed897b026dfdad4e95e3b45cfabe41a5d8b38420ba1";
const expected=[
  [2,22050,8992,portal],
  [16,11025,13248,"3aa1a1375d5b795dab14e32fbba4f4ace2da8182835ce495cb92dd9d33f76c94"],
  [43,22050,11520,"2375dea9539fd8ee3c3802d8cca30f796947200cf7f69b7a37eeae9b0e3e0678"],
  [47,11025,4130,"753935ff84d69706c969856e60a520110ec191654962a29ebc2f07b176d55c06"],
  [84,22050,8992,portal],
];
try{
  const page=await browser.newPage(), errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.goto(url.href);
  assert(await page.evaluate(async()=>{
    const {loadOriginalGarraAudio,isVerifiedOriginalGarraAudio}=await import("./core/original-garra-audio.mjs");
    const {createStockGarraAudio}=await import("./core/stock-garra-audio.mjs");
    const {createStockGarraAssist,advanceStockGarraAssist}=await import("./core/stock-garra-assist-state.mjs");
    const pack=await loadOriginalGarraAudio();
    if(!isVerifiedOriginalGarraAudio(pack)||isVerifiedOriginalGarraAudio({...pack}))return false;
    const audio=createStockGarraAudio(pack), observed=[];
    const start=AudioBufferSourceNode.prototype.start, resume=AudioContext.prototype.resume;
    let frame=null, unlocked=null;
    AudioContext.prototype.resume=function(...args){return unlocked=Reflect.apply(resume,this,args);};
    AudioBufferSourceNode.prototype.start=function(...args){
      const result=Reflect.apply(start,this,args);
      if(frame===null||!this.buffer)return result;
      if(this.loop||this.context.state!=="running"||this.buffer.numberOfChannels!==1||args[1]!==undefined)
        throw new Error("Unexpected Gaara playback mode");
      const samples=this.buffer.getChannelData(0), int=new DataView(new ArrayBuffer(samples.length*2));
      for(let i=0;i<samples.length;i++){
        const f=samples[i];
        int.setInt16(i*2,Math.round(f*(f<0?32768:32767)),true);
      }
      const row=[frame,this.buffer.sampleRate,this.buffer.length];
      observed.push(crypto.subtle.digest("SHA-256",int).then(hash=>[...row,
        Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,"0")).join("")]));
      return result;
    };
    const button=document.createElement("button");button.id="test-garra-audio";button.textContent="Gaara audio probe";document.body.prepend(button);
    button.onclick=async e=>{
      if(!e.isTrusted)return;
      audio.unlock();await unlocked;await new Promise(resolve=>setTimeout(resolve,0));
      let s=createStockGarraAssist({ownerId:"p2",x:420,y:570,direct:-1});
      for(;;){
        frame=s.frame;
        for(const event of s.events)audio.playEvent(event);
        if(!s.active)break;
        s=advanceStockGarraAssist(s,{animation:true,source:s.cinematic?"effect":"world"});
      }
      frame=null;
      pack.dispose();
      window.__garraAudioProbe={voices:await Promise.all(observed),packDisposed:!isVerifiedOriginalGarraAudio(pack)};
      audio.destroy();
    };
    return true;
  }),"private original Gaara audio was not admitted");
  await page.locator("#test-garra-audio").click();
  await page.waitForFunction(()=>window.__garraAudioProbe!==undefined);
  const result=await page.evaluate(()=>window.__garraAudioProbe);
  assert.deepEqual(result,{voices:expected,packDisposed:true});
  assert.deepEqual(errors,[]);

  const rejected=await browser.newPage();
  await rejected.route("**/garra-audio/garra-portal.wav",async route=>{
    const response=await route.fetch(), altered=Buffer.from(await response.body());
    altered[altered.length-1]^=1;
    await route.fulfill({response,body:altered});
  });
  await rejected.goto(url.href);
  assert.deepEqual(await rejected.evaluate(async()=>{
    const {loadOriginalGarraAudio}=await import("./core/original-garra-audio.mjs");return loadOriginalGarraAudio();
  }),{state:"unavailable"},"same-size altered portal media must fail atomically");
  console.log(JSON.stringify({result:"pass",...result,tamperedPortal:"refused"}));
}finally{await browser.close();}
