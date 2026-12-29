import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);assert.equal(root.hostname,"127.0.0.1");
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-sasuke-zy.mjs",root).href);
 const upper=process.env.BVN_ZY_BISHA_SOURCE==="upper";
 const out=await p.evaluate(async upper=>{
  const m=await import(location.href),load=upper?m.loadOriginalSasukeZyUpperBisha:m.loadOriginalSasukeZyGroundBisha,is=upper?m.isOriginalSasukeZyUpperBisha:m.isOriginalSasukeZyGroundBisha,pack=await load();if(!is(pack)||is({...pack}))throw Error("native #966 required");
  const ctx=new OffscreenCanvas(820,320).getContext("2d",{willReadFrequently:true}),ret={paint:0,blank:[],body:[],atk:[],pcm:[]};
  for(let f=upper?615:514;f<=(upper?677:604);f++){
   const xs=[];for(const d of [-1,1]){
    ctx.clearRect(0,0,820,320);if(!pack.draw(ctx,f,410,190,d))throw Error("missing source frame");
    const ink=ctx.getImageData(0,0,820,320).data.some((v,i)=>i%4===3&&v>0);
    if(ink)ret.paint++;else ret.blank.push(f);
    xs.push(pack.attackArea(f,410,190,d));
   }
   if(xs[0]){if(!xs[1]||Math.abs(xs[0].x+xs[1].x+xs[0].width-820)>1e-8)throw Error("source mirror");ret.atk.push(f);}
   if(pack.bodyArea(f,410,190,1))ret.body.push(f);
  }
  const face=pack.face("bisha");if(face.width!==169||face.height!==120)throw Error("native portrait");ctx.clearRect(0,0,820,320);ctx.drawImage(face,0,0);ret.opaque=ctx.getImageData(0,0,169,120).data.filter((v,i)=>i%4===3&&v===255).length;
  for(const [f,n,hz,channels,mix] of upper?[[629,8261,22050,2,["../assets/stock-sasuke-super-success/118.wav",Infinity,20369,20665]],[630,50840,44100,2,null]]:[[519,17792,22050,1,null],[534,9792,11025,2,["../assets/naruto-down-j/sound-75.wav",33366,16532,15646]],[551,28375,22050,2,["../assets/stock-sasuke-zy-ground-bisha/sound-805.wav",57152,32768,32768]],[553,13759,11025,1,null]]){
   const s=pack.sound(f),ctx=new OfflineAudioContext(channels,n,hz);if(s?.length!==n||s.sampleRate!==hz||s.numberOfChannels!==channels)throw Error("source sound dimensions "+f);
   const node=ctx.createBufferSource();node.buffer=s;node.connect(ctx.destination);node.start();const a=await ctx.startRendering();
   if(!a.getChannelData(0).some(v=>Math.abs(v)>.01))throw Error("silent "+f);
   if(mix){const [url,end,l,r]=mix,raw=await(await fetch(new URL(url,location.href))).arrayBuffer(),orig=await new OfflineAudioContext(1,1,hz).decodeAudioData(raw);
    for(let c=0;c<2;c++){const channel=a.getChannelData(c),mono=orig.getChannelData(0);let max=0;for(let i=0;i<n;i++){const want=mono[i]*(c?r:l)/32768*Math.max(0,1-i*44100/hz/end);max=Math.max(max,Math.abs(want-channel[i]));}if(max>1e-6)throw Error("incorrect envelope "+f+"/"+c+": "+max);}
   }ret.pcm.push([f,n,hz,channels]);
  }
  pack.dispose();if(is(pack)||pack.face("bisha")||pack.draw(ctx,514,410,190,1))throw Error("disposed source");return ret;
 },upper);
 const range=(a,z)=>Array.from({length:z-a+1},(_,i)=>a+i);assert.equal(out.opaque,17313);assert.equal(out.paint,upper?126:174);assert.deepEqual(out.blank,upper?[]:range(540,543).flatMap(f=>[f,f]));assert.deepEqual(out.atk,upper?range(635,654):range(553,588));assert.deepEqual(out.body,upper?range(665,677):[...range(514,516),...range(550,604)]);
 const paths=upper?["stock-sasuke-zy-upper-bisha/manifest.json","stock-sasuke-zy-upper-bisha/actor.png","stock-sasuke-zy-ground-bisha/face.png","stock-sasuke-super-success/118.wav","stock-sasuke-super-success/368.wav"]:["stock-sasuke-zy-ground-bisha/manifest.json","stock-sasuke-zy-ground-bisha/actor.png","stock-sasuke-zy-ground-bisha/face.png","stock-sasuke-zy-ground-bisha/sound-805.wav","stock-sasuke-zy-motion/sound-684.wav","naruto-down-j/sound-75.wav","stock-sasuke-up-bisha/sound-312.wav"];
 for(const s of paths){let n=0;const pat="**/assets/"+s;await p.route(pat,r=>{n++;return r.abort()});assert(await p.evaluate(async upper=>{const m=await import(location.href);return !(await (upper?m.loadOriginalSasukeZyUpperBisha:m.loadOriginalSasukeZyGroundBisha)());},upper));assert(n>0);await p.unroute(pat);}
 console.log(JSON.stringify({...out,refusals:paths.length}));
}finally{await b.close();}
