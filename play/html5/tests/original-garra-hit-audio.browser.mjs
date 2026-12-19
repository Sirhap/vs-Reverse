// Actual pinned PCM output on an isolated, geometry-validated contact. This
// proves the audio gate, not physical input or a complete Gaara match.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(url.protocol==="http:"&&["127.0.0.1","localhost"].includes(url.hostname)&&!url.username&&!url.password);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:["--no-sandbox"]});
try{
  const p=await b.newPage(), errors=[];
  p.on("pageerror",e=>errors.push(e.message));await p.goto(url.href);
  assert(await p.evaluate(async()=>{
    const {loadOriginalGarraHitAudio,isVerifiedOriginalGarraHitAudio}=await import("./core/original-garra-hit-audio.mjs");
    const {createStockGarraHitAudio}=await import("./core/stock-garra-hit-audio.mjs");
    const {resolveStockGarraStandingContact}=await import("./core/stock-garra-assist-contact.mjs");
    const pack=await loadOriginalGarraHitAudio();
    if(!isVerifiedOriginalGarraHitAudio(pack)||isVerifiedOriginalGarraHitAudio({...pack}))return false;
    const audio=createStockGarraHitAudio(pack), voices=[];
    const start=AudioBufferSourceNode.prototype.start, connect=AudioBufferSourceNode.prototype.connect;
    const gainFor=new WeakMap();
    AudioBufferSourceNode.prototype.connect=function(target,...args){
      if(target instanceof GainNode)gainFor.set(this,target);
      return Reflect.apply(connect,this,[target,...args]);
    };
    AudioBufferSourceNode.prototype.start=function(...args){
      const result=Reflect.apply(start,this,args);
      if(this.buffer?.sampleRate!==11025)return result;
      const samples=this.buffer.getChannelData(0), pcm=new DataView(new ArrayBuffer(samples.length*2));
      for(let i=0;i<samples.length;i++){
        const f=samples[i];pcm.setInt16(i*2,Math.round(f*(f<0?32768:32767)),true);
      }
      const row={frames:samples.length,channels:this.buffer.numberOfChannels,rate:this.buffer.sampleRate,
        loop:this.loop,mode:this.context.state,offset:args[1]??0,gain:gainFor.get(this)?.gain.value};
      voices.push(crypto.subtle.digest("SHA-256",pcm).then(hash=>({...row,
        hash:[...new Uint8Array(hash)].map(v=>v.toString(16).padStart(2,"0")).join("")})));
      return result;
    };
    const attacker={active:true,hitActive:true,frame:7,x:374.1,y:480.85,direct:-1};
    const victim={id:"ichigo",frame:1,cachedBodyFrame:1,pose:"idle",active:"move",grounded:true,alive:true,
      hp:875,x:374.1,y:570,facing:1};
    const resolve=(a=attacker,v=victim)=>resolveStockGarraStandingContact(a,v,{animation:true});
    const stale=resolve(), skipped=audio.playHit(stale);
    const button=document.createElement("button");button.id="test-garra-hit-audio";button.textContent="Gaara hit cue probe";document.body.prepend(button);
    button.onclick=async e=>{
      if(!e.isTrusted)return;
      const unlocked=await audio.unlock();
      const hit=resolve(),miss=resolve({...attacker,frame:10}),guard=resolve(attacker,{...victim,pose:"guard"});
      const results=[skipped,audio.playHit(stale),audio.playHit(miss),audio.playHit(guard),audio.playHit({...hit}),
        audio.playHit(hit),audio.playHit(hit)];
      audio.destroy();results.push(audio.playHit(resolve()));pack.dispose();
      window.__garraHitAudio={unlocked,hp:[hit.hpBefore,hit.hpAfter],results,voices:await Promise.all(voices)};
    };
    return true;
  }),"original conditional hit WAV not admitted");
  await p.locator("#test-garra-hit-audio").click();await p.waitForFunction(()=>window.__garraHitAudio!==undefined);
  const result=await p.evaluate(()=>window.__garraHitAudio);
  assert.deepEqual({unlocked:result.unlocked,hp:result.hp,results:result.results},{unlocked:true,hp:[875,825],
    results:[false,false,false,false,false,true,false,false]});
  assert.deepEqual(result.voices,[{frames:9216,channels:1,rate:11025,loop:false,mode:"running",offset:0,gain:Math.fround(.7),
    hash:"aed348f154494f8d55a3f135326eadc0696f5cad77b81e8ad0663c0b8ca2e82c"}]);
  assert.deepEqual(errors,[]);

  const rejected=await b.newPage();
  await rejected.route("**/garra-hit-audio/garra-type5-hit.wav",async route=>{
    const response=await route.fetch(), wav=Buffer.from(await response.body());wav[wav.length-2]^=1;
    await route.fulfill({response,body:wav});
  });
  await rejected.goto(url.href);
  assert.deepEqual(await rejected.evaluate(async()=>{
    const {loadOriginalGarraHitAudio}=await import("./core/original-garra-hit-audio.mjs");return loadOriginalGarraHitAudio();
  }),{state:"unavailable"});
  console.log(JSON.stringify({result:"pass",...result,tampered:"refused"}));
}finally{await b.close();}
