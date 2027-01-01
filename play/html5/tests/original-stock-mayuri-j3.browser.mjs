import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(base.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});
 await p.route("**/*",r=>new URL(r.request().url()).origin===base.origin?r.continue():r.abort());
 await p.goto(new URL("core/original-stock-mayuri.mjs",base).href);
 const result=await p.evaluate(async()=>{
  const M=await import("./original-stock-mayuri.mjs"),pack=await M.loadOriginalMayuriThirdJ();
  if(!M.isOriginalMayuriThirdJ(pack)||M.isOriginalMayuriThirdJ({...pack}))throw Error("identity");
  const c=new OffscreenCanvas(240,220),ctx=c.getContext("2d"),frames=[],hashes=new Set(),cues={};
  for(const face of [-1,1]){
   const hits=[];
   for(let f=186;f<224;f++){
    if(!pack.bodyArea(f,120,160,face))throw Error("body missing "+f);
    const rect=pack.attackArea(f,120,160,face),id=pack.attackId(f);
    if(Boolean(rect)!==Boolean(id))throw Error("marker mismatch "+f);
    if(rect)hits.push([f,id,rect]);
    if(pack.soundCues(f).length)cues[f]=pack.soundCues(f);
    ctx.clearRect(0,0,240,220);
    if(!pack.draw(ctx,f,120,160,face))throw Error("paint "+f);
    const pixels=ctx.getImageData(0,0,240,220).data;
    if(!pixels.some((v,i)=>i%4===3&&v))throw Error("blank "+f);
    hashes.add(pixels.reduce((a,v)=>(Math.imul(a,65599)+v)>>>0,0));
   }
   frames.push(hits);
  }
  const audio=[];
  for(const id of [74,43,83,65]){
   const pcm=pack.sound(id),ac=new OfflineAudioContext(pcm.numberOfChannels,pcm.length,pcm.sampleRate),src=ac.createBufferSource();
   src.buffer=pcm;src.connect(ac.destination);src.start();
   const rendered=await ac.startRendering();
   audio.push([id,rendered.length,rendered.sampleRate,rendered.numberOfChannels,...Array.from({length:rendered.numberOfChannels},(_,ch)=>rendered.getChannelData(ch).some(v=>v!==0))]);
  }
  const outside=[pack.attackArea(185,120,160,1),pack.attackId(224),pack.sound(195),...pack.soundCues(196)];
  pack.dispose();
  return {frames,hashes:hashes.size,cues,audio,outside,closed:!M.isOriginalMayuriThirdJ(pack)};
 });
 for(const hits of result.frames)assert.deepEqual(hits.map(([f,id])=>[f,id]),[[195,"k31"],[196,"k31"],[202,"k3"],[203,"k3"]]);
 for(let i=0;i<4;i++){
  const left=result.frames[0][i][2],right=result.frames[1][i][2];
  assert(Math.abs(left.x+left.width+right.x-240)<.000001);
  assert(Math.abs(left.width-right.width)<.000001);
  assert.equal(left.y,right.y);
 }
 assert.deepEqual(result.cues,{195:[74,43],202:[83,65]});
 assert.deepEqual(result.audio,[[74,2398,11025,1,true],[43,8064,44100,1,true],[83,2723,11025,1,true],[65,4130,11025,2,true,true]]);
 assert(result.hashes>=18&&result.closed);
 assert.deepEqual(result.outside,[null,null,null]);
 console.log(JSON.stringify(result));
 for(const file of ["manifest.json","actor.png","sound-74.wav","sound-43.wav","sound-83.wav","sound-65.wav"]){
  const pattern="**/stock-mayuri-j3/"+file;
  await p.route(pattern,r=>r.abort());
  const rejected=await p.evaluate(async()=>!(await (await import("./original-stock-mayuri.mjs")).loadOriginalMayuriThirdJ()));
  assert(rejected,file);await p.unroute(pattern);
 }
}finally{await browser.close();}
