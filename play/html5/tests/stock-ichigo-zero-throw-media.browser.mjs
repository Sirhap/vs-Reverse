import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-ichigo-zero.mjs",url).href);
 await page.evaluate(async()=>{
  const S=await import("./original-stock-ichigo-zero.mjs"),L=await import("./original-stock-renji-direction-media.mjs"),C=await import("./original-naruto-throw1.mjs"),H=await import("./original-stock-heavy-hit.mjs"),T=await import("./original-tenten-type6.mjs"),V=await import("./original-stock-ichigo-hurt-voice.mjs"),M=await import("./stock-ichigo-zero-projectile-media.mjs");
  const [zeroGroundProjectiles,zeroProjectileLaunch,zeroDownU,zeroAirJ,zeroThrows,zeroCatchFx,zeroThrowImpact,zeroHeavy,zeroHurtVoice]=await Promise.all([S.loadOriginalIchigoZeroGroundProjectiles(),L.loadOriginalLaunchImpactMedia(),S.loadOriginalIchigoZeroDownU(),S.loadOriginalIchigoZeroAirJ(),S.loadOriginalIchigoZeroThrows(),C.loadOriginalNarutoThrow1Contact(),H.loadOriginalStockHeavyContact(),T.loadOriginalTentenType6(),V.loadOriginalIchigoHurtVoice()]);
  const entry={id:"ichigo_zero",zeroGroundProjectiles,zeroProjectileLaunch,zeroDownU,zeroAirJ,zeroThrows,zeroCatchFx,zeroThrowImpact,zeroHeavy,zeroHurtVoice};
  if(Object.values(entry).some(x=>!x))throw Error("source media package");
  const calls=[],original=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer)calls.push([this.buffer.sampleRate,this.buffer.numberOfChannels,this.buffer.length,this.context.currentTime]);return original.apply(this,a);};
  const playback=M.createZeroProjectileMedia(entry),btn=document.createElement("button");btn.id="unlock";btn.textContent="unlock";document.body.append(btn);btn.addEventListener("click",()=>playback.unlock());window.throwMediaTest={playback,calls,entry};
 });
 await page.click("#unlock");await page.waitForTimeout(100);
 const result=await page.evaluate(()=>{
  const {playback,calls,entry}=window.throwMediaTest,ctx=new OffscreenCanvas(400,400).getContext("2d"),ink=[];
  const actual=(id,hitType)=>({id,hitType,attacker:"p2",target:"p1",hpAfter:950,hitCenter:{x:200,y:200}});
  let prior={p1:{},p2:{}};let seq=[{cueFrame:350},{hit:actual("sh1",11)},{hit:actual("sh12",3)},{cueFrame:376},{hit:actual("sh2",11)},{hit:actual("sh22",6)}];
  for(const q of seq){
   const battle={p1:{},p2:{zeroThrow:q}};playback.step(true,q.hit?[q.hit]:[],battle,prior);prior=battle;
   ctx.clearRect(0,0,400,400);playback.draw(ctx);let n=0;const a=ctx.getImageData(0,0,400,400).data;for(let i=3;i<a.length;i+=4)if(a[i])n++;if(q.hit&&!n)throw Error("blank original contact");if(q.hit)ink.push(n);
  }
  playback.dispose();for(const p of Object.values(entry))p?.dispose?.();return {calls,ink};
 });
 assert(result.ink.every(n=>n>0));for(const n of [8257,14390]){const i=result.calls.findIndex(r=>r[2]===n);assert(i>=0&&result.calls[i+1][2]===8261&&Math.abs(result.calls[i][3]-result.calls[i+1][3])<.02);}
 assert(result.calls.some(r=>r.slice(0,3).join()==="11025,1,8064"));assert(result.calls.some(r=>r[2]===9024));console.log(JSON.stringify(result));
}finally{await b.close();}
