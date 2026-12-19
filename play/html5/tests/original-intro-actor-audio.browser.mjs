// Browser PCM admission, exact envelope math and cue order only. The loader
// must not create a real-time AudioContext or start any scheduled playback.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(url.protocol==="http:"&&["127.0.0.1","localhost"].includes(url.hostname)&&!url.username&&!url.password);
url.search="";url.hash="";
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:["--no-sandbox"]});
try{
  const p=await b.newPage(), errors=[];p.on("pageerror",e=>errors.push(e.message));
  await p.addInitScript(()=>{
    let contexts=0,sources=0;
    const original=globalThis.AudioContext,start=AudioBufferSourceNode.prototype.start;
    globalThis.AudioContext=class extends original{constructor(...args){super(...args);contexts++;}};
    AudioBufferSourceNode.prototype.start=function(...args){sources++;return Reflect.apply(start,this,args);};
    Object.defineProperty(globalThis,"__introAudioAuto",{get:()=>({contexts,sources})});
  });
  await p.goto(url.href);
  const result=await p.evaluate(async()=>{
    const imported=await import("./core/original-intro-actor-audio.mjs");
    const {loadOriginalIntroActorAudio,isVerifiedOriginalIntroActorAudio,
      readOriginalIntroActorAudioFrame:read,originalIntroActorEnvelopeAt:gain}=imported;
    const pack=await loadOriginalIntroActorAudio();
    if(!isVerifiedOriginalIntroActorAudio(pack)||isVerifiedOriginalIntroActorAudio({...pack}))throw Error("intro audio admission");
    const samples=async cue=>{
      const clip=cue.buffer, channels=[];
      for(let i=0;i<clip.numberOfChannels;i++)channels.push(clip.getChannelData(i));
      const pcm=new DataView(new ArrayBuffer(clip.length*clip.numberOfChannels*2));
      for(let i=0;i<clip.length;i++)for(let j=0;j<channels.length;j++){
        const f=channels[j][i];pcm.setInt16((i*channels.length+j)*2,Math.round(f*(f<0?32768:32767)),true);
      }
      const sha=[...new Uint8Array(await crypto.subtle.digest("SHA-256",pcm))].map(x=>x.toString(16).padStart(2,"0")).join("");
      return [cue.soundId,clip.sampleRate,channels.length,clip.length,sha];
    };
    const ichigo=read(pack,"ichigo",871), first=read(pack,"naruto",1121), pair=read(pack,"naruto",1148);
    const cues=[...ichigo,...first,...pair];
    const cooked=await Promise.all(cues.map(samples));
    const timeline=cues.map(c=>({actor:c.actor,frame:c.frame,id:c.soundId,volume:c.volume,envelope:c.envelope}));
    const gainPositions=[0,16683,33364,33366,33368];
    const gains=gainPositions.map(pos=>gain(first[0],pos));
    const dry=gain(pair[0],33366), reused=first[0].buffer===pair[1].buffer;
    const disabled=[read(pack,"ichigo",870).length,read(pack,"naruto",1120).length,
      read(pack,"naruto",1149).length,read(pack,"naruto-winner",1148).length];
    const fakeGain=gain({...pair[1]},0);
    pack.dispose();
    return {cooked,timeline,gains,dry,reused,disabled,fakeGain,disposed:!isVerifiedOriginalIntroActorAudio(pack)&&
      read(pack,"naruto",1148).length===0&&gain(pair[1],0)===null, autoplay:window.__introAudioAuto};
  });
  const raw75=[75,11025,1,9792,"2b9ea27b4b0560ad97700ca1bff4cb36693379ecf08efbe9c220cdecd3167a35"];
  assert.deepEqual(result.cooked,[
    [508,22050,1,49737,"9531cf9ad0c51c90616c8ebc5a6861ca23d2032b62098bcd06d38c91662ee875"],
    raw75,[654,22050,2,40320,"8f478210f004e5709bd1b351f41219448f4f42f1085082b3e895b2372465564e"],raw75,
  ]);
  const envelope=[{position44100:0,leftLevel:16532,rightLevel:15646},{position44100:33366,leftLevel:0,rightLevel:0}];
  assert.deepEqual(result.timeline,[{actor:"ichigo",frame:871,id:508,volume:.7,envelope:[]},
    {actor:"naruto",frame:1121,id:75,volume:.7,envelope},{actor:"naruto",frame:1148,id:654,volume:.7,envelope:[]},
    {actor:"naruto",frame:1148,id:75,volume:.7,envelope}]);
  const seed=[16532/32768,15646/32768];
  assert.deepEqual(result.gains.slice(0,2),[seed,seed.map(x=>x*.5)]);
  for(const [i,value] of result.gains[2].entries())assert(Math.abs(value-seed[i]*2/33366)<1e-16);
  assert.deepEqual(result.gains.slice(3),[[0,0],[0,0]]);
  assert.deepEqual({dry:result.dry,reused:result.reused,disabled:result.disabled,fakeGain:result.fakeGain,
    disposed:result.disposed,autoplay:result.autoplay},
    {dry:[1,1],reused:true,disabled:[0,0,0,0],fakeGain:null,disposed:true,autoplay:{contexts:0,sources:0}});
  assert.deepEqual(errors,[]);

  const bad=await b.newPage();
  await bad.route("**/intro-actor-audio/naruto-75.wav",async route=>{
    const original=await route.fetch(), bytes=Buffer.from(await original.body());bytes[bytes.length-1]^=1;
    await route.fulfill({response:original,body:bytes});
  });
  await bad.goto(url.href);
  assert.deepEqual(await bad.evaluate(async()=>{
    const {loadOriginalIntroActorAudio}=await import("./core/original-intro-actor-audio.mjs");return loadOriginalIntroActorAudio();
  }),{state:"unavailable"});
  console.log(JSON.stringify({result:"pass",...result,tampered:"refused"}));
}finally{await b.close();}
