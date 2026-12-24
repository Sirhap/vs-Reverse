// First-form Ichigo SWF frame2 defineHurtSound(snd_hurt2,snd_hurt1).
// Reuse original #2 decoded voice already in the signed fly pack.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const owned=new WeakSet(),F=Object.freeze;
const rows=F([
 F({id:3,path:"../assets/stock-ichigo-hurt-voice/hurt-2.wav",count:15868,sha:"879c216cff9f5d652002a0e0f20de9525eaba6dbd35e5aa86b9c7bbe56d7fd5e"}),
 F({id:2,path:"../assets/ichigo-zhao3-hurt/fly.wav",count:11635,sha:"d75c5b2dd3a864a736c35c3725f17d59ac4dce0b8ebb088e002cd58f2d07ba06"}),
]);
export const isOriginalIchigoHurtVoice=p=>owned.has(p);
export async function loadOriginalIchigoHurtVoice({signal}={}){
 try{
  const buffers={};
  for(const row of rows){
   const raw=await readWinnerAssetBytes(new URL(row.path,import.meta.url),"audio/wav",44+2*row.count,{signal});
   if(await winnerDigest(raw)!==row.sha)throw Error("Ichigo source hurt voice pin");
   const b=await new OfflineAudioContext(1,1,22050).decodeAudioData(raw.buffer);
   if(b.numberOfChannels!==1||b.sampleRate!==22050||b.length!==row.count)throw Error("Ichigo source hurt format");
   buffers[row.id]=b;
  }
  if(signal?.aborted)return null;
  const pack=F({order:F(rows.map(r=>r.id)),audio:F(buffers),dispose(){owned.delete(pack);}});owned.add(pack);return pack;
 }catch{return null;}
}
