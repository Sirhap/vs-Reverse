// Shared effect SWF XG_fire #825, xg_fire_ing #73, snd_hit_fire #15.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const dir=new URL("../assets/stock-rukia-fire/",import.meta.url),owned=new WeakSet(),PIN="52dac72c9b482714578f1de56911bc6a3385e75941b57abcb50dc9a87bb618d5";
export const isOriginalStockFireImpact=p=>owned.has(p);
export async function loadOriginalStockFireImpact({signal}={}){
 const images=new Map(),close=()=>{for(const i of images.values())i.close();images.clear();};
 async function read(file,type,max,hash){
  const b=await readWinnerAssetBytes(new URL(file,dir),type,max,{signal});
  if(await winnerDigest(b)!==hash||signal?.aborted)throw Error("Original fire effect digest");return b;
 }
 try{
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",15000,PIN)));
  if(m.sourceSha256!=="4aadb18ae015df5907876504f6b61c108ea8c401c1c4fb48b3ebe813ba05a2cc"||m.audio.soundId!==15||m.assets[825].symbol!==825||m.assets[825].cache.length!==22||m.assets[73].symbol!==73||m.assets[73].labels[12]!=="loop"||m.assets[73].labels[13]!=="finish")throw Error("Fire effect provenance");
  for(const id of [825,73]){
   const a=m.assets[id],i=await createImageBitmap(new Blob([await read(a.file,"image/png",1000000,a.sha256)],{type:"image/png"}));
   images.set(id,i);if(i.width!==a.width||i.height!==a.height)throw Error("Fire effect dimensions");
  }
  const a=m.audio,voice=await new OfflineAudioContext(1,1,a.rate).decodeAudioData((await read(a.file,"audio/wav",a.byteLength,a.sha256)).buffer);
  if(voice.length!==51350||voice.sampleRate!==22050||voice.numberOfChannels!==1||signal?.aborted)throw Error("Fire effect audio");
  const pack=Object.freeze({voice,read(id,index){
   if(!owned.has(pack)||![825,73].includes(id)||!Number.isInteger(index))return null;
   const a=m.assets[id],cell=a.cells[a.cache[index]];return cell?{image:images.get(id),cell:Object.freeze({...cell})}:null;
  },dispose(){if(owned.delete(pack))close();}});
  owned.add(pack);return pack;
 }catch{close();return null;}
}
