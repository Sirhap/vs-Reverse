import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),outside=[];await p.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():(outside.push(r.request().url()),r.abort()));
 await p.goto(new URL("core/original-stock-byakuya.mjs",url).href);
 const got=await p.evaluate(async()=>{
  const M=await import("./original-stock-byakuya.mjs"),[s,j]=await Promise.all([M.loadOriginalByakuyaGroundU(),M.loadOriginalByakuyaDirectionJ()]);
  if(!M.isOriginalByakuyaGroundU(s)||M.isOriginalByakuyaGroundU(j)||M.isOriginalByakuyaGroundU({...s}))throw Error("ordinary spell identity");
  const frames=[...Array.from({length:22},(_,i)=>295+i),...Array.from({length:30},(_,i)=>338+i),...Array.from({length:26},(_,i)=>383+i)];
  const ctx=new OffscreenCanvas(700,600).getContext("2d",{willReadFrequently:true}),hit=[],noBody=[],sounds=[];let draws=0;
  for(const face of [-1,1])for(const f of frames){
   ctx.clearRect(0,0,700,600);if(!s.draw(ctx,f,350,400,face)||!ctx.getImageData(0,0,700,600).data.some((v,i)=>i%4===3&&v))throw Error("missing actor "+f);draws++;
   if(!s.bodyArea(f,500,400,face))noBody.push([face,f]);const r=s.attackArea(f,500,400,face),label=s.attackLabel(f);if(!!r!==!!label)throw Error("tag disagreement");if(r)hit.push([face,f,label,r]);
  }
  for(const f of frames.filter(f=>s.sound(f))){
   const pcm=s.sound(f),ac=new OfflineAudioContext(pcm.numberOfChannels,pcm.length,pcm.sampleRate),node=ac.createBufferSource();node.buffer=pcm;node.connect(ac.destination);node.start();
   const o=await ac.startRendering(),src=(f===348?s.sound(296):[340,387].includes(f)?j.sound(194):null)?.getChannelData(0);
   for(let c=0;c<o.numberOfChannels;c++){const samples=o.getChannelData(c);if(!samples.some(v=>Math.abs(v)>.005))throw Error("silent "+f);
    if(src){const offset=f===348?2200:0,volume=f===348?[15996,16306][c]/32768:1;for(let i=0;i<samples.length;i++)if(samples[i]!==Math.fround(src[offset+i]*volume))throw Error("wrong source clip/pan "+f+":"+i);}
   }sounds.push([f,o.length,o.sampleRate,o.numberOfChannels]);
  }
  if(![294,317,337,368,382,409].every(f=>!s.draw(ctx,f,350,400,1)&&!s.attackLabel(f)&&!s.bodyArea(f,0,0,-1)))throw Error("wrong root ranges");
  s.dispose();j.dispose();return {draws,hit,noBody,sounds,disposed:!M.isOriginalByakuyaGroundU(s)&&s.sound(348)===null};
 });
 const fy=(lo,hi)=>Array.from({length:hi-lo+1},(_,i)=>lo+i);assert.equal(got.draws,156);assert(got.disposed);assert.deepEqual(got.noBody,[-1,1].flatMap(d=>[387,388,389].map(f=>[d,f])));
 assert.deepEqual(got.sounds,[[295,21888,44100,1],[296,12691,22050,1],[340,19584,44100,1],[348,10491,22050,2],[387,19584,44100,1],[388,14336,22050,1]]);
 for(const face of [-1,1]){
  const rows=got.hit.filter(r=>r[0]===face);
  assert.deepEqual(rows.map(r=>[r[1],r[2]]),[[299,300],fy(350,355),fy(387,397),[400,401]].flatMap((fs,i)=>fs.map(f=>[f,["zh1atm","zh2atm","zh3atm","zh32atm"][i]])));
  for(const [,f,,box] of rows){const [a,d,tx,ty]=f<338?[211350,86923,360,-872]:f<383?[195603,161802,17,-1337]:[135042,262484,-944,-1912],w=a*1319/1310720,h=d*810/1310720,l=500+face*(tx-30)/20-(face<0?w:0),t=400+(ty-505)/20;assert([box.width-w,box.height-h,box.x-l,box.y-t].every(v=>Math.abs(v)<1e-7));}
 }
 for(const path of ["ground-u/manifest.json","ground-u/actor.png","ground-u/sound-54.wav","ground-u/sound-197.wav","ground-u/sound-264.wav","direction-j/sound-159.wav"]){
  const pat="**/stock-byakuya-"+path;let count=0;await p.route(pat,r=>{count++;return r.abort()});assert(await p.evaluate(async()=>!(await(await import("./original-stock-byakuya.mjs")).loadOriginalByakuyaGroundU())));assert(count);await p.unroute(pat);
 }
 assert.deepEqual(outside,[]);console.log(JSON.stringify({draws:got.draws,markers:got.hit.length,originalBodyMissing:got.noBody,sounds:got.sounds,coldRefusals:6}));
}finally{await b.close();}
