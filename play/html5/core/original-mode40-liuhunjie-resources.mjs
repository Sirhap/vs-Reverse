// Exact source map export: manifest hash covers geometry, ordered layers and every byte pin.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const root=new URL("../assets/liuhunjie/",import.meta.url);
export const LIUHUNJIE_MANIFEST_SHA256="dc0f2f77f3d1bd5a15bd98e8260f8d57735fe6ab5c4f1ec3c1ed602f36557078";
const packs=new WeakSet(), music=new WeakMap();
const freezeTree=value=>{
  if(value&&typeof value==="object"){
    for(const child of Object.values(value))freezeTree(child);
    Object.freeze(value);
  }
  return value;
};
export const isVerifiedOriginalMode40LiuhunjiePack=pack=>packs.has(pack);
export const getOriginalLiuhunjieBgmBuffer=pack=>music.get(pack);
export async function loadOriginalMode40LiuhunjiePack({id,signal}={}){
  if(id!=="liuhunjie"||signal?.aborted||root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||
    !globalThis.OfflineAudioContext||!globalThis.createImageBitmap)return null;
  const images=Object.create(null);
  try{
    const raw=await readWinnerAssetBytes(new URL("stage.json",root),"application/json",16000,{signal});
    if(await winnerDigest(raw)!==LIUHUNJIE_MANIFEST_SHA256)return null;
    const m=freezeTree(JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw)));
    for(const a of m.assets){
      const bytes=await readWinnerAssetBytes(new URL(a.url,root),"image/png",a.byteLength,{signal});
      if(bytes.byteLength!==a.byteLength||await winnerDigest(bytes)!==a.sha256)throw new Error("Liuhunjie image digest");
      const image=images[a.id]=await createImageBitmap(new Blob([bytes],{type:"image/png"}),{imageOrientation:"none",colorSpaceConversion:"none"});
      if(image.width!==a.width||image.height!==a.height)throw new Error("Liuhunjie image bounds");
    }
    const track=m.music;
    const data=await readWinnerAssetBytes(new URL(track.url,root),"audio/mpeg",track.byteLength,{signal});
    if(data.byteLength!==track.byteLength||await winnerDigest(data)!==track.sha256)throw new Error("Liuhunjie music digest");
    const buffer=await new OfflineAudioContext(2,1,22050).decodeAudioData(data.buffer);
    if(buffer.sampleRate!==22050||buffer.numberOfChannels!==2||buffer.length!==661248||signal?.aborted)throw new Error("Liuhunjie music bounds");
    const pack=Object.freeze({state:"verified",scene:"liuhunjie",stage:m.geometry,images:Object.freeze(images),layers:m.layers,
      layout:Object.freeze({stage:m.layers}),dispose(){if(packs.delete(pack)){music.delete(pack);for(const image of Object.values(images))image.close();}}});
    packs.add(pack);music.set(pack,buffer);return pack;
  }catch{
    for(const image of Object.values(images))image.close();
    return null;
  }
}
