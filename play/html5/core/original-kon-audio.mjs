import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

const base=new URL("../original-assets/kon-audio/",import.meta.url), owned=new WeakMap();
const unavailable=Object.freeze({state:"unavailable"});
const manifestSha="857975f1db878269a9bc527e2092254bd582004a7eb75076c1bb313b78b9c9cc";
export const ORIGINAL_KON_AUDIO_IDS=Object.freeze([19,44,20,8]);
const paths=Object.freeze(["kon-root-37.wav","kon-root-62.wav","kon-portal.wav","kon-bisha.wav"]);
const rates=Object.freeze([11025,22050,22050,11025]);
const frames=Object.freeze([4130,35210,17952,13248]);
const clips=Object.freeze([null,70420,null,null]);

export const isVerifiedOriginalKonAudio=pack=>owned.has(pack);
export const getOriginalKonAudioBuffers=pack=>owned.get(pack);

export async function loadOriginalKonAudio(){
  if(base.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.OfflineAudioContext)return unavailable;
  try{
    const raw=await readWinnerAssetBytes(new URL("manifest.json",base),"application/json",12288);
    if(await winnerDigest(raw)!==manifestSha)return unavailable;
    const data=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw));
    if(data.schema!=="bvn33-kon-audio/v1"||data.cues.length!==4)return unavailable;
    const buffers=Object.create(null);
    for(const [i,id] of ORIGINAL_KON_AUDIO_IDS.entries()){
      const cue=data.cues[i], length=44+frames[i]*2;
      if(cue.soundId!==id||cue.file!==paths[i]||cue.rate!==rates[i]||cue.channels!==1||cue.pcmFrames!==frames[i]||
          cue.outPoint44100!==clips[i]||cue.byteLength!==length)return unavailable;
      const bytes=await readWinnerAssetBytes(new URL(paths[i],base),"audio/wav",length);
      if(bytes.length!==length||await winnerDigest(bytes)!==cue.sha256)return unavailable;
      const buffer=await new OfflineAudioContext(1,1,rates[i]).decodeAudioData(bytes.buffer);
      if(buffer.numberOfChannels!==1||buffer.sampleRate!==rates[i]||buffer.length!==frames[i])return unavailable;
      buffers[id]=buffer;
    }
    const pack=Object.freeze({state:"verified",dispose(){owned.delete(pack);}});
    owned.set(pack,Object.freeze(buffers));
    return pack;
  }catch{return unavailable;}
}
