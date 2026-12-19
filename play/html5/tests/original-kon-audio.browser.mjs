// Verified media → authored isolated assist timeline → real WebAudio. Not an
// assertion of physical O admission, battle hits, painting, or full rematch.
import assert from "node:assert/strict";
import {createRequire} from "node:module";

const {chromium}=createRequire(import.meta.url)("playwright"), url=new URL(process.env.BVN_PREVIEW_URL);
assert(url.protocol==="http:"&&["127.0.0.1","localhost"].includes(url.hostname)&&!url.username&&!url.password);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:["--no-sandbox"]});
const expected=[
  [2,22050,17952,"0371fb2958c1088603261641d2744ae54f2dc593fb4df4a4461650e834f5d810"],
  [15,11025,13248,"3aa1a1375d5b795dab14e32fbba4f4ace2da8182835ce495cb92dd9d33f76c94"],
  [37,11025,4130,"54d0d9931af56802284668b5744c21cc8482edbd549506cf23040c5eb40ef9f0"],
  [62,22050,35210,"716f1a446532110dabfd932273fb8416946d8b014af75932ca93057ae01c1423"],
  [101,22050,17952,"0371fb2958c1088603261641d2744ae54f2dc593fb4df4a4461650e834f5d810"],
];
try{
  const page=await browser.newPage(), pageErrors=[];
  page.on("pageerror",e=>pageErrors.push(e.message));
  await page.goto(url.href);
  const admitted=await page.evaluate(async()=>{
    const {loadOriginalKonAudio,isVerifiedOriginalKonAudio}=await import("./core/original-kon-audio.mjs");
    const {createStockKonAudio}=await import("./core/stock-kon-audio.mjs");
    const pack=await loadOriginalKonAudio();
    if(!isVerifiedOriginalKonAudio(pack))return false;
    const bus=createStockKonAudio(pack);
    const {advanceStockKonAssist,createStockKonAssist}=await import("./core/stock-kon-assist-state.mjs");
    const started=[];const nativeStart=AudioBufferSourceNode.prototype.start;
    const nativeResume=AudioContext.prototype.resume;
    let frame=null, unlocked=null;
    AudioContext.prototype.resume=function(...args){return unlocked=Reflect.apply(nativeResume,this,args);};
    AudioBufferSourceNode.prototype.start=function(...args){
      const result=Reflect.apply(nativeStart,this,args);
      if(frame!==null&&this.buffer){
        if(this.context.state!=="running"||this.loop||this.buffer.numberOfChannels!==1||args[1]!==undefined)
          throw new Error("Unexpected Kon audio playback mode");
        const samples=this.buffer.getChannelData(0), data=new DataView(new ArrayBuffer(samples.length*2));
        for(let i=0;i<samples.length;i++){
          const f=samples[i];
          // Invert Chromium native WAV conversion's asymmetric signed range.
          data.setInt16(i*2,Math.round(f*(f<0?32768:32767)),true);
        }
        const row=[frame,this.buffer.sampleRate,this.buffer.length];
        started.push(crypto.subtle.digest("SHA-256",data).then(digest=>[...row,
          [...new Uint8Array(digest)].map(v=>v.toString(16).padStart(2,"0")).join("")]));
      }
      return result;
    };
    const button=document.createElement("button");button.id="test-kon-audio";button.textContent="Kon audio probe";document.body.prepend(button);
    button.onclick=async e=>{
      if(!e.isTrusted)return;
      bus.unlock();
      // Let the trusted gesture's native context resume before exercising the
      // isolated reducer. No forged starts or direct source calls are used.
      await unlocked;
      await new Promise(resolve=>setTimeout(resolve,0));
      let s=createStockKonAssist({ownerId:"p1",x:400,y:570,direct:1});
      for(;;){
        frame=s.frame;
        for(const event of s.events)bus.playEvent(event);
        if(!s.active)break;
        s=advanceStockKonAssist(s,{animation:true,source:s.cinematic?"effect":"world"});
      }
      frame=null;
      window.__konAudioProbe=await Promise.all(started);
      bus.destroy();
    };
    return true;
  });
  assert(admitted,"private signed Kon audio pack not admitted");
  await page.locator("#test-kon-audio").click();
  await page.waitForFunction(()=>Array.isArray(window.__konAudioProbe));
  const voices=await page.evaluate(()=>window.__konAudioProbe);
  assert.deepEqual(voices,expected);
  assert.deepEqual(pageErrors,[]);

  const bad=await browser.newPage();
  await bad.route("**/kon-audio/kon-portal.wav",async route=>{
    const response=await route.fetch(), bytes=Buffer.from(await response.body());bytes[bytes.length-1]^=1;
    await route.fulfill({response,body:bytes});
  });
  await bad.goto(url.href);
  assert.deepEqual(await bad.evaluate(async()=>{
    const {loadOriginalKonAudio}=await import("./core/original-kon-audio.mjs");return loadOriginalKonAudio();
  }),{state:"unavailable"},"do not admit a same-dimension substituted portal waveform");
  console.log(JSON.stringify({result:"pass",voices,tamperedPortal:"refused"}));
}finally{await browser.close();}
