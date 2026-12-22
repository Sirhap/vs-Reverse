// Exact source map export: manifest hash covers geometry, ordered layers and every byte pin.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const root=new URL("../assets/muyecun/",import.meta.url);
export const MUYECUN_MANIFEST_SHA256="cae6872cc8e26f990edd9eae82e5c481b396ee99b782ce974b46113af2988fe1";
const packs=new WeakSet(), music=new WeakMap();
const freezeTree=value=>{
  if(value&&typeof value==="object"){
    for(const child of Object.values(value))freezeTree(child);
    Object.freeze(value);
  }
  return value;
};
export const isVerifiedOriginalMode40MuyecunPack=pack=>packs.has(pack);
export const getOriginalMuyecunBgmBuffer=pack=>music.get(pack);
export async function loadOriginalMode40MuyecunPack({id,signal}={}){
  if(id!=="muyecun"||signal?.aborted||root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||
    !globalThis.OfflineAudioContext||!globalThis.createImageBitmap)return null;
  const images=Object.create(null);
  try{
    const raw=await readWinnerAssetBytes(new URL("stage.json",root),"application/json",16000,{signal});
    if(await winnerDigest(raw)!==MUYECUN_MANIFEST_SHA256)return null;
    const m=freezeTree(JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw)));
    for(const a of m.assets){
      const bytes=await readWinnerAssetBytes(new URL(a.url,root),"image/png",a.byteLength,{signal});
      if(bytes.byteLength!==a.byteLength||await winnerDigest(bytes)!==a.sha256)throw new Error("Muyecun image digest");
      const image=images[a.id]=await createImageBitmap(new Blob([bytes],{type:"image/png"}),{imageOrientation:"none",colorSpaceConversion:"none"});
      if(image.width!==a.width||image.height!==a.height)throw new Error("Muyecun image bounds");
    }
    const track=m.music;
    const data=await readWinnerAssetBytes(new URL(track.url,root),"audio/mpeg",track.byteLength,{signal});
    if(data.byteLength!==track.byteLength||await winnerDigest(data)!==track.sha256)throw new Error("Muyecun music digest");
    const buffer=await new OfflineAudioContext(2,1,22050).decodeAudioData(data.buffer);
    if(buffer.sampleRate!==22050||buffer.numberOfChannels!==2||buffer.length!==661248||signal?.aborted)throw new Error("Muyecun music bounds");
    const pack=Object.freeze({state:"verified",scene:"muyecun",stage:m.geometry,images:Object.freeze(images),layers:m.layers,
      layout:Object.freeze({stage:m.layers}),dispose(){if(packs.delete(pack)){music.delete(pack);for(const image of Object.values(images))image.close();}}});
    packs.add(pack);music.set(pack,buffer);return pack;
  }catch{
    for(const image of Object.values(images))image.close();
    return null;
  }
}
