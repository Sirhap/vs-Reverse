import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(base.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),errors=[],external=[];
 p.on("pageerror",e=>errors.push(e.message));await p.route("**/*",r=>{if(new URL(r.request().url()).origin===base.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-toushirou.mjs",base).href);
 const out=await p.evaluate(async()=>{
  const M=await import("./original-stock-toushirou.mjs"),W=await import("./original-stock-toushirou-wanjie.mjs");
  const [pack,j1,j23,down,wrong]=await Promise.all([M.loadOriginalToushirouAir(),M.loadOriginalToushirouFirstJ(),M.loadOriginalToushirouJ23(),M.loadOriginalToushirouDownU(),W.loadOriginalToushirouWanjieFirstJ()]);
  if(!M.isOriginalToushirouAir(pack)||[j1,j23,down,wrong,{...pack}].some(M.isOriginalToushirouAir))throw Error("wrong media brand");
  const canvas=new OffscreenCanvas(360,300),ctx=canvas.getContext("2d",{willReadFrequently:true});
  const rect=q=>[q.x,q.y,q.width,q.height],approx=(a,b)=>a.every((v,i)=>Math.abs(v-b[i])<1e-8);
  const mirror=(a,z)=>approx(rect(z),[-a.x-a.width,a.y,a.width,a.height]);
  const nativeBody=[-16.25,-44.264599609375,26.63017044067383,44.74601551797241];
  const rawHits={91:[-49.05,-53.02074127197265,93.48686218261719,44.985342014813796],
   109:[-37.65,-60.275830078125,107.49680938720704,81.51077065290883]};
  let actors=0,shots=0,blank=0;const attackFrames=[],shotRects=[],specs=[];
  const nonblank=()=>{const d=ctx.getImageData(0,0,360,300).data;for(let i=3;i<d.length;i+=4)if(d[i]===255)return true;return false;};
  for(const f of [...Array.from({length:12},(_,i)=>87+i),...Array.from({length:40},(_,i)=>103+i)]){
   const body=pack.bodyArea(f,0,0,1),reverse=pack.bodyArea(f,0,0,-1);
   if(!approx(rect(body),nativeBody)||!mirror(body,reverse))throw Error("body frame "+f);
   const a=pack.attackArea(f,0,0,1),z=pack.attackArea(f,0,0,-1);
   if(a){attackFrames.push(f);if(!mirror(a,z)||!approx(rect(a),rawHits[f===92?91:f===110?109:f]))throw Error("attached strike "+f);}
   else if(z)throw Error("false mirrored strike");
   for(const face of [-1,1]){
    ctx.clearRect(0,0,360,300);
    if(!pack.draw(ctx,f,180,200,face)||!nonblank())throw Error("blank native actor "+f);
    actors++;
   }
  }
  const nativeSpecs={
   116:["tzatm",[60571,-25022,25022,60571,122,238],[13,7],[72.17506561279296,-15.902964274314254,24.70761436811881,34.65463137979407]],
   118:["tz1atm",[65536,0,0,65536,-325,433],[10,10],[70.8,17.677584838867183,13.570186614990234,31.88546299003064]],
   120:["tz2atm",[56617,33007,-33007,56617,-674,159],[7,13],[36.22748976964503,50.94746449345257,27.771126343344804,34.38544919537462]]
  };
  for(const [key,[name,mat,velocity,marker]] of Object.entries(nativeSpecs)){
   const f=+key,s=pack.shotSpec(f),r=pack.shotArea(f,0,0,1),z=pack.shotArea(f,0,0,-1);
   if(!s||!Object.isFrozen(s.matrix)||s.name!==name||s.matrix.join()!==mat.join()||s.velocity.join()!==velocity.join()||
      [s.symbol,s.count,s.loopStart,s.loopAt,s.hit,s.hold,s.hits].join()!==[101,22,4,10,11,2,1].join()||!mirror(r,z)||!approx(rect(r),marker))throw Error("detached source "+f);
   specs.push(s);shotRects.push(rect(r));
   for(let child=1;child<=22;child++)for(const face of [-1,1]){
    ctx.clearRect(0,0,360,300);
    const ok=pack.drawShot(ctx,f,child,180,150,face),pixels=nonblank();
    if(child<=20){if(!ok||!pixels)throw Error("detached visual "+f+":"+child);shots++;}
    else {if(ok||pixels)throw Error("native blank "+f+":"+child);blank++;}
   }
  }
  if([115,117,119,121,"116"].some(f=>pack.shotSpec(f)||pack.shotArea(f,0,0,1)||pack.drawShot(ctx,f,1,180,150,1)))throw Error("false repeated fire");
  if([86,99,102,143].some(f=>pack.bodyArea(f,0,0,1)||pack.attackArea(f,0,0,1)||pack.draw(ctx,f,180,200,1)))throw Error("false actor frame");
  const PCM=[[89,2778,44100,1],[104,20160,22050,2],[106,16256,11025,1]],audio=[];
  for(const [f,length,hz,ch] of PCM){
   const q=pack.sound(f);if(q.length!==length||q.sampleRate!==hz||q.numberOfChannels!==ch)throw Error("native PCM "+f);
   const ac=new OfflineAudioContext(ch,length,hz),source=ac.createBufferSource();source.buffer=q;source.connect(ac.destination);source.start();
   const rendered=await ac.startRendering();if(!rendered.getChannelData(0).some(v=>v!==0))throw Error("unplayed PCM");
   audio.push([f,length,hz,ch]);
  }
  // Same original sample data, not a substitute sound or a reconstructed tail.
  const exact=(a,start,b,startB,count)=>Array.from({length:a.numberOfChannels},(_,c)=>a.getChannelData(c).subarray(start,start+count).every((v,i)=>v===b.getChannelData(c)[i+startB])).every(Boolean);
  if(!exact(j1.sound(152),5286,pack.sound(89),0,2778)||!exact(pack.sound(104),1150,j23.sound(194),0,19010)||!exact(pack.sound(106),0,down.sound(395),0,16231))throw Error("PCM source segment mismatch");
  j1.dispose();j23.dispose();down.dispose();wrong.dispose();
  pack.dispose();if(M.isOriginalToushirouAir(pack)||pack.shotSpec(116)||pack.shotArea(116,0,0,1)||pack.drawShot(ctx,116,1,180,150,1)||pack.draw(ctx,87,180,200,1))throw Error("retired source");
  return {actors,shots,blank,attackFrames,shotRects,specs,audio};
 });
 assert.equal(out.actors,104);assert.equal(out.shots,120);assert.equal(out.blank,12);assert.deepEqual(out.attackFrames,[91,92,109,110]);
 assert.deepEqual(out.audio,[[89,2778,44100,1],[104,20160,22050,2],[106,16256,11025,1]]);
 const missing=[];
 for(const asset of ["stock-toushirou-air/manifest.json","stock-toushirou-air/actor.png","stock-toushirou-air/sound-59.wav","stock-toushirou-air/sound-62.wav","stock-toushirou-j1/sound-48.wav"]){
  const pattern="**/assets/"+asset;let blocked=0;await p.route(pattern,r=>{blocked++;return r.abort();});
  assert(await p.evaluate(async()=>!(await(await import("./original-stock-toushirou.mjs")).loadOriginalToushirouAir())));
  await p.unroute(pattern);assert(blocked>0);missing.push(asset);
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({...out,missing}));
}finally{await b.close();}
