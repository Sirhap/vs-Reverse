// Shared Bleach hurt-break media. Native EffectView uses ordinary blending,
// fixed world coordinates and +1 facing even if its owner faces the other way.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const dir=new URL("../assets/stock-energy-burst/",import.meta.url),owners=new WeakSet(),freeze=Object.freeze;
export const isOriginalStockEnergyBurst=p=>owners.has(p);
export async function loadOriginalStockEnergyBurst({signal}={}){
 if(signal?.aborted||dir.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.createImageBitmap||!globalThis.OfflineAudioContext)return null;
 let image;
 try{
  async function read(path,type,max,pin){const b=await readWinnerAssetBytes(new URL(path,dir),type,max,{signal});if(await winnerDigest(b)!==pin)throw Error("energy burst digest");return b;}
  const bytes=await read("manifest.json","application/json",4000,"df100cfbb8360690be7dd1bdf028f35150c0c35c3e2ef14e6e38416d00441354");
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
  if(m.schema!=="bvn33-stock-energy-burst/v1"||m.cells.length!==23||m.effects[875].frames.length!==15||m.effects[911].frames.length!==14)throw Error("energy burst timeline");
  const png=await read("effects.png","image/png",160000,m.art.sha256);image=await createImageBitmap(new Blob([png],{type:"image/png"}));
  if(image.width!==966||image.height!==2433)throw Error("burst atlas size");
  const audio=new OfflineAudioContext(1,1,22050),sounds={};
  for(const sid of [12,24]){
   const r=m.sounds[sid],b=await read(r.asset,"audio/wav",44+r.samples*2,r.sha256);
   const v=await audio.decodeAudioData(b.buffer);if(v.numberOfChannels!==1||v.sampleRate!==22050||v.length!==r.samples)throw Error("burst PCM");sounds[sid]=v;
  }
  if(signal?.aborted)throw Error("aborted");
  const cells=m.cells.map(c=>freeze({...c,width:c.sw,height:c.sh}));
  const pack=freeze({sounds:freeze(sounds),frame(id,f){
   const rows=m.effects[id]?.frames;
   if(!owners.has(pack)||!rows||!Number.isInteger(f)||f<1||f>rows.length)return null;
   return freeze({symbol:id,frame:f,image,cell:cells[rows[f-1]],blendMode:"normal",direct:1});
  },sample(id,age){const rows=m.effects[id]?.frames;return rows&&Number.isInteger(age)&&age>=0&&age<rows.length?pack.frame(id,Math.max(1,age)):null;},
  dispose(){if(owners.delete(pack))image.close();}});
  owners.add(pack);return pack;
 }catch{image?.close();return null;}
}
