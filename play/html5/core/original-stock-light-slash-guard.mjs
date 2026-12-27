// Native Type1 defence_1 (XG_fykan #603 and snd_fykan #2).
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const root=new URL("../assets/zhao3-contact-fx/",import.meta.url),live=new WeakSet(),f=Object.freeze;
export const isOriginalStockLightSlashGuard=p=>live.has(p);
export async function loadOriginalStockLightSlashGuard({signal}={}){
 let image;const read=async(n,type,max,hash)=>{const b=await readWinnerAssetBytes(new URL(n,root),type,max,{signal});if(await winnerDigest(b)!==hash)throw Error("Original light slash guard digest");return b;};
 try{
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",16384,"1e5a591d954a8f2fbf7d0ef2cf94f7526e157ed08004b605c3c96b9ed393b586")));
  const art=m.art[603],snd=m.sound[2];
  const [png,pcm]=await Promise.all([read(art.file,"image/png",art.byteLength,art.sha256),read(snd.file,"audio/wav",27544,snd.sha256)]);
  image=await createImageBitmap(new Blob([png],{type:"image/png"}));const audio=await new OfflineAudioContext(1,1,22050).decodeAudioData(pcm.buffer);
  if(image.width!==162||image.height!==1135||audio.numberOfChannels!==1||audio.sampleRate!==22050||audio.length!==13750||signal?.aborted)throw Error("Original slash guard source dimensions");
  const cells=art.cells.map(c=>f({...c,sw:c.width,sh:c.height})),frames=Array.from({length:14},(_,i)=>cells[Math.trunc(i/2)]);
  const pack=f({audio,read(age){const c=live.has(pack)&&Number.isInteger(age)&&age>=0&&frames[Math.max(0,age-1)];return c?f({image,cell:c}):null;},dispose(){if(live.delete(pack))image.close();}});
  live.add(pack);return pack;
 }catch{image?.close();return null;}
}
