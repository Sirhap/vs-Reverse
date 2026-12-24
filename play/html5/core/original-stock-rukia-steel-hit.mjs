// Original EffectCtrl steel_hit_qdj uses XG_qdj (#662), but snd_hit11 (#31),
// not the normal fist snd_hit2. The former is already source-restored for
// Naruto's steel reaction; only its signed original audio is needed here.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const root=new URL("../assets/zhao3-contact-fx/",import.meta.url),owners=new WeakSet();
export const isOriginalRukiaSteelHitAudio=pack=>owners.has(pack);
export async function loadOriginalRukiaSteelHitAudio({signal}={}){
 try{
  const read=async(path,mime,max,pin)=>{const b=await readWinnerAssetBytes(new URL(path,root),mime,max,{signal});if(await winnerDigest(b)!==pin||signal?.aborted)throw Error("Original steel hit digest");return b;};
  const bytes=await read("manifest.json","application/json",12000,"1e5a591d954a8f2fbf7d0ef2cf94f7526e157ed08004b605c3c96b9ed393b586");
  const m=JSON.parse(new TextDecoder().decode(bytes)),cue=m.sound[31];
  if(m.source!=="4aadb18ae015df5907876504f6b61c108ea8c401c1c4fb48b3ebe813ba05a2cc"||cue.file!=="sound-31.wav"||cue.rate!==22050||cue.samples!==30848)throw Error("Original snd_hit11 source");
  const raw=await read(cue.file,"audio/wav",70000,"b60be245687114996302f5ef8e8c0ac0c6c318bb670700d947e384dff0d31fbb");
  const audio=await new OfflineAudioContext(1,1,cue.rate).decodeAudioData(raw.buffer);
  if(audio.sampleRate!==cue.rate||audio.numberOfChannels!==1||audio.length!==cue.samples||signal?.aborted)return null;
  const pack=Object.freeze({audio,dispose(){owners.delete(pack);}});owners.add(pack);return pack;
 }catch{return null;}
}
