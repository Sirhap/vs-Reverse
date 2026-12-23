// Exact source map export: manifest hash covers geometry, ordered layers and every byte pin.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
export function createSignedStaticStage({scene,pin,sampleRate,frames}){
const root=new URL("../assets/"+scene+"/",import.meta.url);
const packs=new WeakSet(), music=new WeakMap();
const freezeTree=value=>{
  if(value&&typeof value==="object"){
    for(const child of Object.values(value))freezeTree(child);
    Object.freeze(value);
  }
  return value;
};
const owns=pack=>packs.has(pack);
const sound=pack=>music.get(pack);
async function load({id,signal}={}){
  if(id!==scene||signal?.aborted||root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||
    !globalThis.OfflineAudioContext||!globalThis.createImageBitmap)return null;
  const images=Object.create(null);
  try{
    const raw=await readWinnerAssetBytes(new URL("stage.json",root),"application/json",16000,{signal});
    if(await winnerDigest(raw)!==pin)return null;
    const m=freezeTree(JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw)));
    for(const a of m.assets){
      const bytes=await readWinnerAssetBytes(new URL(a.url,root),"image/png",a.byteLength,{signal});
      if(bytes.byteLength!==a.byteLength||await winnerDigest(bytes)!==a.sha256)throw new Error("Stage image digest");
      const image=images[a.id]=await createImageBitmap(new Blob([bytes],{type:"image/png"}),{imageOrientation:"none",colorSpaceConversion:"none"});
      if(image.width!==a.width||image.height!==a.height)throw new Error("Stage image bounds");
    }
    const track=m.music;
    const data=await readWinnerAssetBytes(new URL(track.url,root),"audio/mpeg",track.byteLength,{signal});
    if(data.byteLength!==track.byteLength||await winnerDigest(data)!==track.sha256)throw new Error("Stage music digest");
    const buffer=await new OfflineAudioContext(2,1,sampleRate).decodeAudioData(data.buffer);
    if(buffer.sampleRate!==sampleRate||buffer.numberOfChannels!==2||buffer.length!==frames||signal?.aborted)throw new Error("Stage music bounds");
    const pack=Object.freeze({state:"verified",scene,stage:m.geometry,images:Object.freeze(images),layers:m.layers,
      layout:Object.freeze({stage:m.layers}),dispose(){if(packs.delete(pack)){music.delete(pack);for(const image of Object.values(images))image.close();}}});
    packs.add(pack);music.set(pack,buffer);return pack;
  }catch{
    for(const image of Object.values(images))image.close();
    return null;
  }
}
return Object.freeze({owns,sound,load});
}
