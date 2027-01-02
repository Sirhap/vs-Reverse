import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-sakura-air-j/",import.meta.url),live=new WeakSet();
export const SAKURA_AIR_J_PIN="79a2827019307f0eae4a6ca1cfd2b679a79192bde46acaa598260baef0a8f2f3";
const pngPin="28328907ed1a93b1d0c3f479d25c1c74731aa4af48e2a978645f5cc13c6f013c";
export const isOriginalStockSakuraAirJ=p=>live.has(p);
export async function loadOriginalStockSakuraAirJ({signal}={}){
 let image=null;try{
  const read=async(file,mime,bytes,pin)=>{const b=await readWinnerAssetBytes(new URL(file,base),mime,bytes,{signal});if(b.length!==bytes||await winnerDigest(b)!==pin)throw Error("Sakura air J source");return b;};
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await read("manifest.json","application/json",2960,SAKURA_AIR_J_PIN)));
  if(m.actor!==629||m.schema!=="bvn33-sakura-air-j/v1"||m.cells.length!==12||m.image.sha256!==pngPin||m.cues[82]!==45||m.stopSample!==5286)throw Error("Sakura air J layout");
  const png=await read("air-j.png","image/png",2957,pngPin);image=await createImageBitmap(new Blob([png],{type:"image/png"}));
  if(signal?.aborted||image.width!==52||image.height!==565)throw Error("Sakura air J atlas");
  // StartSound #45 uses outPoint=5286. Verify the existing original PCM
  // rather than adding another WAV or approximating the source sound.
  const raw=await read("../stock-sakura-j1/swing.wav","audio/wav",16172,"aea0cc09bcad43244dcbcaa9de1776fa149b653f30a98132b05781d72ac92b29");
  const decoder=new OfflineAudioContext(1,1,44100),pcm=await decoder.decodeAudioData(raw.buffer);
  if(signal?.aborted||pcm.numberOfChannels!==1||pcm.sampleRate!==44100||pcm.length!==8064)throw Error("Sakura air J PCM");
  const audio=decoder.createBuffer(1,m.stopSample,44100);audio.copyToChannel(pcm.getChannelData(0).subarray(0,m.stopSample),0);
  const cell=f=>Number.isInteger(f)&&f>=80&&f<92?m.cells[f-80]:null;
  const pack=Object.freeze({draw(ctx,{frame,x,y,facing}){const r=cell(frame);if(!live.has(pack)||!r||![x,y].every(Number.isFinite)||![1,-1].includes(facing))return false;ctx.save();try{ctx.translate(x,y);ctx.scale(facing,1);ctx.drawImage(image,...r.src,...r.dest);}finally{ctx.restore();}return true;},
   body({frame,x,y,facing}){if(!live.has(pack)||!cell(frame)||![x,y].every(Number.isFinite)||![1,-1].includes(facing))return null;const [l,t,w,h]=m.body;return {left:x+(facing===1?l:-l-w),top:y+t,right:x+(facing===1?l+w:-l),bottom:y+t+h};},
   sound:id=>live.has(pack)&&id===45?audio:null,dispose(){if(live.delete(pack))image?.close();image=null;}});
  live.add(pack);return pack;
 }catch{image?.close();return null;}
}
