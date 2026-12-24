// Original effect.swf Type9: XG_leidian #701, xg_dian_ing #131, snd_hit_dian #11.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-shock-impact/",import.meta.url),PIN="4077d226b59db5c36082c2124daf5ed08a97c2ba3e340c63a77e87ecf18b57e7",owned=new WeakSet();
export const isOriginalStockShockImpact=p=>owned.has(p);
export async function loadOriginalStockShockImpact({signal}={}){
 const images=new Map(),close=()=>{for(const im of images.values())im.close();images.clear();};
 async function read(path,mime,max,hash){
  const b=await readWinnerAssetBytes(new URL(path,base),mime,max,{signal});if(await winnerDigest(b)!==hash||signal?.aborted)throw Error("Type9 source digest");return b;
 }
 try{
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",16000,PIN))),a=m.audio,impact=m.assets[701],attached=m.assets[131];
  if(m.schema!=="bvn33-stock-shock/v1"||m.sourceSha256!=="4aadb18ae015df5907876504f6b61c108ea8c401c1c4fb48b3ebe813ba05a2cc"||
   impact.symbol!==701||impact.sourceFrames!==12||impact.cache.length!==11||attached.symbol!==131||attached.sourceFrames!==21||attached.cache.length!==20||
   attached.labels[6]!=="loop"||attached.labels[7]!=="finish"||a.soundId!==11)throw Error("Type9 source metadata");
  for(const p of [impact,attached]){
   const im=await createImageBitmap(new Blob([await read(p.file,"image/png",250000,p.sha256)],{type:"image/png"}));images.set(p.symbol,im);
   if(im.width!==p.width||im.height!==p.height)throw Error("Type9 source dimensions");
  }
  const voice=await new OfflineAudioContext(1,1,a.rate).decodeAudioData((await read(a.file,"audio/wav",a.byteLength,a.sha256)).buffer);
  if(voice.sampleRate!==22050||voice.numberOfChannels!==1||voice.length!==17792||signal?.aborted)throw Error("Type9 source sound");
  const pack=Object.freeze({voice,read(symbol,index){
   if(!owned.has(pack)||![701,131].includes(symbol)||!Number.isInteger(index)||index<0)return null;
   const p=m.assets[symbol];if(index>=p.cache.length)return null;const indexCell=p.cache[index];
   // Source terminal empty cels are authored states, not missing assets.
   return Object.freeze({image:images.get(symbol),cell:indexCell===null?null:Object.freeze({...p.cells[indexCell]}),frame:index+1});
  },dispose(){if(owned.delete(pack))close();}});
  owned.add(pack);return pack;
 }catch{close();return null;}
}
