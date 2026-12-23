// Distinct super focus, ice and magic guard displays. Idle ice loops its
// authored label until the original victim actionState calls "finish".
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const dir=new URL("../assets/stock-rukia-super-effects/",import.meta.url),owners=new WeakSet(),freeze=Object.freeze;
export const isOriginalStockRukiaSuperEffects=p=>owners.has(p);
export async function loadOriginalStockRukiaSuperEffects({signal}={}){
 if(signal?.aborted||dir.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.createImageBitmap||!globalThis.OfflineAudioContext)return null;
 let image;
 try{
   const read=async(path,mime,max,pin)=>{const b=await readWinnerAssetBytes(new URL(path,dir),mime,max,{signal});if(await winnerDigest(b)!==pin)throw Error("super FX digest");return b;};
   const bytes=await read("manifest.json","application/json",4000,"396b3f90bbbdde5033fd89bdd9dc99b1fe575e77074746540aefd84a2f5bdd4c"),m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
   if(m.schema!=="bvn33-rukia-super-effects/v1"||m.cells.length!==34||Object.keys(m.effects).join()!=="48,678,754,765,841")throw Error("unexpected effect symbols");
   const png=await read("effects.png","image/png",660000,m.art.sha256);image=await createImageBitmap(new Blob([png],{type:"image/png"}));
   if(image.width!==941||image.height!==1166)throw Error("bad FX bitmap");
   const sounds={};for(const [id,path,count,hash] of [[13,"ice.wav",32128,"90f684631f171b6107c4d52a64433a0f8833866c04ef3c04471c6608173b5433"],
     [26,"../stock-heavy-guard/guard.wav",14842,"9e2554ff2c09d43ae2e4ba0d3783e7eaf013c3bf93c9a7f3867a25cab22279b2"]]){
     const b=await read(path,"audio/wav",44+2*count,hash),v=await new OfflineAudioContext(1,1,22050).decodeAudioData(b.buffer);
     if(v.length!==count||v.sampleRate!==22050||v.numberOfChannels!==1)throw Error("bad FX PCM");sounds[id]=v;
   }
   if(signal?.aborted)throw Error("aborted");
   const cells=m.cells.map(c=>freeze({...c,width:c.sw,height:c.sh}));
   const pack=freeze({sounds:freeze(sounds),frame(id,f){const frames=m.effects[id]?.frames;
     if(!owners.has(pack)||!Number.isInteger(f)||!frames||f<1||f>frames.length)return null;
     return freeze({symbol:id,frame:f,image,cell:cells[frames[f-1]]??null,blendMode:"add"});},
     sample(id,age){return Number.isInteger(age)&&age>=0&&age<m.effects[id]?.frames.length?pack.frame(id,Math.max(1,age)):null;},
     dispose(){if(owners.delete(pack))image.close();}});
   owners.add(pack);return pack;
 }catch{image?.close();return null;}
}
