// Source admission and native offline PCM only: no fight BGM is played.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(url.protocol==="http:"&&["127.0.0.1","localhost"].includes(url.hostname)&&!url.username&&!url.password);
url.search="";url.hash="";
const stock=[
  {id:"ichigo",file:"ichigo.mp3",bytes:177087,frames:691200,sha:"82dcb3e4e9daee4ca4ceaeba5aa6460af4ca2665686bda5d2c40da5eca48db36"},
  {id:"naruto",file:"minren.mp3",bytes:196985,frames:770688,sha:"e6a96cf53c1a936f7697ef9f2a27581ac5e072f80d65df2590a02e5b7fcdfb34"},
  {id:"naruto_xianren",file:"minren.mp3",bytes:196985,frames:770688,sha:"e6a96cf53c1a936f7697ef9f2a27581ac5e072f80d65df2590a02e5b7fcdfb34"},
  {id:"sakura",file:"naruto.mp3",rate:.7,bytes:199758,frames:732096,sha:"6ae6358f662ab8c12b88ffa9887a01584a6e8296eba0190d68a6afd482641f22"},
  {id:"sasuke",file:"sasuke.mp3",bytes:191335,frames:740160,sha:"3edd302c787427dcb5a48221e45cfc3a06c4c6e688a68e78713cc2c020746866"},
  {id:"map",file:"city.mp3",bytes:126247,frames:479808,sha:"18c8cfa46e6fc4501e3121beadeb0304989ce84e43572723fa086c02b31566f4"},
];
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:["--no-sandbox"]});
try{
  const page=await b.newPage(), errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.addInitScript(()=>{
    let started=0, realContexts=0;
    const newContext=globalThis.AudioContext, start=AudioBufferSourceNode.prototype.start;
    globalThis.AudioContext=class extends newContext{constructor(...args){super(...args);realContexts++;}};
    AudioBufferSourceNode.prototype.start=function(...args){started++;return Reflect.apply(start,this,args);};
    Object.defineProperty(window,"__fightBgmProbe",{get:()=>({started,realContexts})});
  });
  await page.goto(url.href);
  const positive=await page.evaluate(async refs=>{
    const {loadOriginalFightBgmTrack,isVerifiedOriginalFightBgmTrack,getOriginalFightBgmBuffer}=await import("./core/original-stock-fight-bgm.mjs");
    const hex=async bytes=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",bytes))]
      .map(x=>x.toString(16).padStart(2,"0")).join("");
    const evidence=[];
    for(const ref of refs){
      const track={id:ref.id,url:`assets/bgm/${ref.file}`,rate:ref.rate??1};
      const valid=await loadOriginalFightBgmTrack(track);
      if(!isVerifiedOriginalFightBgmTrack(valid)||isVerifiedOriginalFightBgmTrack({...valid}))throw Error("invalid admission brand");
      const audio=getOriginalFightBgmBuffer(valid);
      // Independently verify original encoded bytes, then directly decode them
      // with the browser's native offline decoder, not the loader under test.
      const response=await fetch(`./assets/fight-bgm/${ref.file}`), raw=await response.arrayBuffer();
      if(response.status!==200||raw.byteLength!==ref.bytes||await hex(raw)!==ref.sha)throw Error("original MP3 pin differs");
      const reference=await new OfflineAudioContext(2,1,16000).decodeAudioData(raw);
      if(reference.length!==ref.frames||reference.sampleRate!==16000||reference.numberOfChannels!==2)
        throw Error("native source format differs");
      const pcm=[];
      for(let channel=0;channel<2;channel++){
        const live=audio.getChannelData(channel), expected=reference.getChannelData(channel);
        for(let i=0;i<expected.length;i++)if(!Object.is(live[i],expected[i]))throw Error("native PCM differs");
        pcm.push(await hex(live));
      }
      evidence.push({id:audio.length===valid.frames?valid.id:null,rate:audio.sampleRate,channels:audio.numberOfChannels,
        frames:audio.length,pcm});
      valid.dispose();
      if(isVerifiedOriginalFightBgmTrack(valid)||getOriginalFightBgmBuffer(valid))throw Error("asset was not disposed");
    }
    return {evidence,autoplay:window.__fightBgmProbe};
  },stock);
  assert.deepEqual(positive.evidence.map(({id,rate,channels,frames})=>({id,rate,channels,frames})),
    stock.map(({id,frames})=>({id,rate:16000,channels:2,frames})));
  assert.deepEqual(positive.autoplay,{started:0,realContexts:0});
  assert.deepEqual(errors,[]);

  const negative=await b.newPage();
  await negative.route("**/fight-bgm/minren.mp3",async route=>{
    const r=await route.fetch(), data=Buffer.from(await r.body());data[data.length-1]^=1;
    await route.fulfill({response:r,body:data});
  });
  await negative.route("**/fight-bgm/city.mp3",r=>r.fulfill({status:404,body:"missing"}));
  await negative.goto(url.href);
  assert.deepEqual(await negative.evaluate(async()=>{
    const {loadOriginalFightBgmTrack}=await import("./core/original-stock-fight-bgm.mjs");
    const prepare=(id,file,rate=1)=>loadOriginalFightBgmTrack({id,url:`assets/bgm/${file}.mp3`,rate});
    return [(await prepare("ichigo","ichigo")).state,(await prepare("naruto","minren")).state,
      (await prepare("map","city")).state,(await prepare("naruto","ichigo")).state,
      (await prepare("ichigo","ichigo",.5)).state,(await prepare("sakura","minren",.7)).state,
      (await prepare("sakura","naruto",1)).state,(await prepare("sasuke","naruto",1)).state,(await prepare("naruto_xianren","minren",.7)).state,(await prepare("naruto_xianren","naruto",1)).state];
  }),["verified","unavailable","unavailable","unavailable","unavailable","unavailable","unavailable","unavailable","unavailable","unavailable"]);
  console.log(JSON.stringify({result:"pass",...positive,tamper404AndSubstitution:"refused"}));
}finally{await b.close();}
