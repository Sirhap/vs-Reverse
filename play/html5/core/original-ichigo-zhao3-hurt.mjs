import {loadOriginalIchigoBreakfall} from "./original-ichigo-breakfall.mjs";
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

const root=new URL("../assets/ichigo-zhao3-hurt/",import.meta.url);
const pin="2a8d3f0a214da8f591817dec0755b486463a9bd62f01214050fcac63bff7aa0f";
const cellsByPack=new WeakMap();
export const isVerifiedOriginalIchigoZhao3Hurt=pack=>cellsByPack.has(pack);

export async function loadOriginalIchigoZhao3Hurt({signal}={}){
  let image,breakfall;
  async function read(file,type,size,digest){
    const bytes=await readWinnerAssetBytes(new URL(file,root),type,size,{signal});
    if(bytes.length!==size||await winnerDigest(bytes)!==digest)throw new Error("Ichigo fly asset digest");
    return bytes;
  }
  try{
    const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await read("manifest.json","application/json",3577,pin)));
    const [png,wav]=await Promise.all([read("ichigo.png","image/png",m.asset.bytes,m.asset.sha256),
      read("fly.wav","audio/wav",m.voice.bytes,m.voice.sha256)]);
    image=await createImageBitmap(new Blob([png],{type:"image/png"}),{imageOrientation:"none",colorSpaceConversion:"none"});
    if(image.width!==m.asset.width||image.height!==m.asset.height)throw new Error("Ichigo fly atlas size");
    const voice=await new OfflineAudioContext(1,1,m.voice.sampleRate).decodeAudioData(wav.buffer);
    if(voice.numberOfChannels!==1||voice.sampleRate!==m.voice.sampleRate||voice.length!==m.voice.samples)
      throw new Error("Ichigo fly voice format");
    breakfall=await loadOriginalIchigoBreakfall({signal});
    signal?.throwIfAborted();
    const pack=Object.freeze({image,breakfall,audio:Object.freeze({2:voice,...breakfall?.audio}),dispose(){
      if(cellsByPack.delete(pack)){image.close();breakfall?.dispose();}
    }});
    cellsByPack.set(pack,new Map(m.cells.map(c=>[c.frame*16+c.childFrame,Object.freeze(c)])));
    return pack;
  }catch{image?.close();breakfall?.dispose();return null;}
}

// Ordinary hurt, bounce and down already have separate signed sheets. F832's
// source callback dispatches idle; never use its prior get-up drawing as F1.
export function findOriginalIchigoZhao3HurtCell(pack,frame,childFrame=1){
  const cells=cellsByPack.get(pack);
  if(!cells||!Number.isInteger(frame))return null;
  if(frame>=790&&frame<=794)return Number.isInteger(childFrame)&&childFrame>=1&&childFrame<=10
    ?cells.get(790*16+childFrame):null;
  if(frame>=795&&frame<=804)return cells.get(795*16);
  if(frame>=823&&frame<=831)return cells.get((823+3*Math.floor((frame-823)/3))*16);
  return null;
}
