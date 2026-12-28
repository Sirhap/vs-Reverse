// Native Naruto hurt replacement, not Bleach energy explosion: original #470
// (including its blank blink frames), #467 smoke, and snd_fz #10.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const dir=new URL("../assets/stock-naruto-replacement/",import.meta.url),owned=new WeakSet(),F=Object.freeze;
export const isOriginalStockNarutoReplacement=p=>owned.has(p);
export async function loadOriginalStockNarutoReplacement({signal}={}){
 if(signal?.aborted||dir.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.createImageBitmap||!globalThis.OfflineAudioContext)return null;
 let image;
 try{
  const read=async(path,type,max,pin)=>{const b=await readWinnerAssetBytes(new URL(path,dir),type,max,{signal});if(await winnerDigest(b)!==pin)throw Error("replacement digest");return b;};
  const bytes=await read("manifest.json","application/json",8192,"f7d1c3b6cfa85a32b21a0393ca63978d26af80973e2940e4993203f448afce06"),m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
  if(m.schema!=="bvn33-naruto-replacement/v1"||m.source!=="4aadb18ae015df5907876504f6b61c108ea8c401c1c4fb48b3ebe813ba05a2cc"||m.cells.length!==25||m.effects[470].frames.length!==34||m.effects[467].frames.length!==17||m.effects[470].frames.flatMap((v,i)=>v===null?[i+1]:[]).join()!=="29,31,33"||m.audio.id!==10||m.audio.samples!==8992||m.audio.rate!==22050)throw Error("replacement timeline");
  const png=await read("effects.png","image/png",128000,m.art.sha256);image=await createImageBitmap(new Blob([png],{type:"image/png"}));
  if(image.width!==992||image.height!==132)throw Error("replacement atlas");
  const data=await read("snd_fz.wav","audio/wav",44+m.audio.samples*2,m.audio.sha256),sound=await new OfflineAudioContext(1,1,22050).decodeAudioData(data.buffer);
  if(sound.numberOfChannels!==1||sound.sampleRate!==22050||sound.length!==8992||signal?.aborted)throw Error("replacement PCM");
  const cells=m.cells.map(c=>F({...c,width:c.sw,height:c.sh}));
  const pack=F({sound,frame(symbol,f){const frames=m.effects[symbol]?.frames;if(!owned.has(pack)||!frames||!Number.isInteger(f)||f<1||f>frames.length)return null;const index=frames[f-1];return F({symbol,frame:f,image,cell:index==null?null:cells[index],direct:1,blendMode:"normal"});},
   sample(symbol,age){return Number.isInteger(age)&&age>=0&&age<(m.effects[symbol]?.frames?.length??0)?pack.frame(symbol,Math.max(1,age)):null;},
   dispose(){if(owned.delete(pack))image.close();}});
  owned.add(pack);return pack;
 }catch{image?.close();return null;}
}
