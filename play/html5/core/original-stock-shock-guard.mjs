import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-shock-guard/",import.meta.url),own=new WeakSet();
export const isOriginalShockGuard=p=>own.has(p);
export async function loadOriginalShockGuard({signal}={}){
 let image;
 const read=async(file,mime,max,pin)=>{
  const bytes=await readWinnerAssetBytes(new URL(file,base),mime,max,{signal});
  if(await winnerDigest(bytes)!==pin||signal?.aborted)throw Error("Original shock guard pin");return bytes;
 };
 try{
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",4096,"1a28ad113a844238aa43c15ae418df892f6ef235c0b1f4abba31355890b41f8d")));
  if(m.schema!=="bvn33-shock-guard/v1"||m.source!=="4aadb18ae015df5907876504f6b61c108ea8c401c1c4fb48b3ebe813ba05a2cc"||
     m.effects[828].frames.join()!=="0,1,1,2,2,3,3,4,4,5,5,6,6,7,7")throw Error("Original Type9 guard timeline");
  const [png,wav]=await Promise.all([read("guard.png","image/png",1000000,m.art.sha256),
    read("../stock-heavy-guard/guard.wav","audio/wav",29728,"9e2554ff2c09d43ae2e4ba0d3783e7eaf013c3bf93c9a7f3867a25cab22279b2")]);
  const audio=await new OfflineAudioContext(1,1,22050).decodeAudioData(wav.buffer);
  if(audio.sampleRate!==22050||audio.numberOfChannels!==1||audio.length!==14842)throw Error("Original snd_defx PCM");
  image=await createImageBitmap(new Blob([png],{type:"image/png"}));signal?.throwIfAborted();
  if(image.width!==961||image.height!==322)throw Error("Original guard extent");
  const p=Object.freeze({audio,read(age){
    if(!own.has(p)||!Number.isInteger(age)||age<0||age>=15)return null;
    const cell=m.cells[m.effects[828].frames[Math.max(1,age)-1]];
    return {image,cell:Object.freeze({...cell}),symbol:828,blendMode:"add"};
   },dispose(){if(own.delete(p))image.close();}});own.add(p);return p;
 }catch{image?.close();return null;}
}
