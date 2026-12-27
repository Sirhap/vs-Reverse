import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

const base=new URL("../assets/",import.meta.url);
const pins=Object.freeze({
  art:"9a1fcd0f66e05af6fa65474ed0aaf24d14643813119afbcc114a6a2206cc6bdb",
  audio:"d979506096c85883c4363277cdefdebcfb417309af5c62f96fa7b56efc1b9c3c",
});
const verified=new WeakSet(),contactOnly=new WeakSet();
export const isVerifiedOriginalStockHeavyHit=pack=>verified.has(pack);
export const isOriginalStockHeavyContact=pack=>contactOnly.has(pack);
export const loadOriginalStockHeavyHit=()=>load(null,true);
export const loadOriginalStockHeavyContact=({signal}={})=>load(signal,false);
async function load(signal,withNarutoVoice){
  if(signal?.aborted||!globalThis.OfflineAudioContext||!globalThis.crypto?.subtle||base.origin!==globalThis.location?.origin)return null;
  let image;
  const read=async(path,mime,limit,pin)=>{
    const bytes=await readWinnerAssetBytes(new URL(path,base),mime,limit,{signal});
    if(await winnerDigest(bytes)!==pin)throw new Error("Unexpected original heavy media");
    return bytes;
  };
  const loadMeta=async(dir,pin)=>JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(
    await read(dir+"/manifest.json","application/json",24576,pin)));
  try{
    const [visuals,sounds]=await Promise.all([loadMeta("stock-heavy-hit-effects",pins.art),
      loadMeta("stock-rukia-j3-impact-audio",pins.audio)]);
    const v=visuals.heavyContact,a=v.art;
    if(visuals.schema!=="bvn33-stock-heavy-hit-effects/v1"||v.symbolId!==651||v.hitType!==3||
       v.removeBeforeSourceFrame!==16||v.cachedCells.length!==16||a.cells.length!==9||
       sounds.schema!=="bvn33-stock-type3-impact-audio/v1")return null;
    const png=await read("stock-heavy-hit-effects/heavy-hit.png","image/png",1200000,a.sha256);
    image=await createImageBitmap(new Blob([png],{type:"image/png"}));
    if(image.width!==a.width||image.height!==a.height)throw new Error("Original heavy atlas dimensions");
    const audio={};
    for(const [key,id] of (withNarutoVoice?[["impact",9],["naruto-hurt",1]]:[["impact",9]])){
      const s=sounds.sources[key];
      if(s.soundId!==id||s.file!==key+".wav"||s.channels!==1)throw new Error("Original heavy cue metadata");
      const raw=await read("stock-rukia-j3-impact-audio/"+s.file,"audio/wav",s.byteLength,s.sha256);
      const decoded=await new OfflineAudioContext(1,1,s.rate).decodeAudioData(raw.buffer);
      if(decoded.sampleRate!==s.rate||decoded.length!==s.pcmFrames||decoded.numberOfChannels!==1)throw new Error("Original heavy PCM metadata");
      audio[id]=decoded;
    }
    signal?.throwIfAborted();
    const brand=withNarutoVoice?verified:contactOnly;
    const p=Object.freeze({image,audio:Object.freeze(audio),frames:Object.freeze(v.cachedCells.slice(0,15).map(i=>Object.freeze({...a.cells[i]}))),
      manifest:pins.art,audioManifest:pins.audio,dispose(){if(brand.delete(p))image.close();}});
    brand.add(p);return p;
  }catch{image?.close();return null;}
}
