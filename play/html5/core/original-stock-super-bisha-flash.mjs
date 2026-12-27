// Original common effect XG_cbs (#841) and snd_cbs (#4), shared by all
// fighters. The original files were archived with Rukia's effects; load only
// the common signed resources, not her actor voice or ice/guard audio.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const assets=new URL("../assets/",import.meta.url),live=new WeakSet(),F=Object.freeze;
export const isOriginalStockSuperBishaFlash=p=>live.has(p);
export async function loadOriginalStockSuperBishaFlash({signal}={}){
 let image;
 const read=async(path,mime,max,pin)=>{const b=await readWinnerAssetBytes(new URL(path,assets),mime,max,{signal});if(await winnerDigest(b)!==pin)throw Error("Original common super effect digest");return b;};
 try{
  const raw=await read("stock-rukia-super-effects/manifest.json","application/json",4000,"396b3f90bbbdde5033fd89bdd9dc99b1fe575e77074746540aefd84a2f5bdd4c");
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw)),frames=m.effects[841].frames;
  if(m.source!=="4aadb18ae015df5907876504f6b61c108ea8c401c1c4fb48b3ebe813ba05a2cc"||frames.join()!=="0,0,1,2,2,3,3,4,4,5,5,,,,,"||m.cells.length!==34)throw Error("Original #841 source");
  const [png,wav]=await Promise.all([read("stock-rukia-super-effects/effects.png","image/png",660000,m.art.sha256),
   read("stock-rukia-super-bisha-audio/super.wav","audio/wav",59948,"71937cb51ab3c3f64c99ebdabaaa6b9b1c8211a7534f76dee70b3ce20fedc0db")]);
  image=await createImageBitmap(new Blob([png],{type:"image/png"}));
  const audio=await new OfflineAudioContext(1,1,22050).decodeAudioData(wav.buffer);
  if(image.width!==941||image.height!==1166||audio.sampleRate!==22050||audio.numberOfChannels!==1||audio.length!==29952||signal?.aborted)throw Error("Common super flash extent");
  const p=F({audio,sample(age){if(!live.has(p)||!Number.isInteger(age)||age<0||age>=16)return null;const i=frames[Math.max(1,age)-1];return F({symbol:841,image,cell:i==null?null:m.cells[i]});},dispose(){if(live.delete(p))image.close();}});
  live.add(p);return p;
 }catch{image?.close();return null;}
}
