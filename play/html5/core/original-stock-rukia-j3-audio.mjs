import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../original-assets/stock-rukia-j3-audio/",import.meta.url);
const pin="a7f6aed7ce882ff3131fd83f5a8d897b62f400da6e8b1a98b5c16c24e409ff05";
export async function loadOriginalStockRukiaJ3Audio(){
  if(!globalThis.OfflineAudioContext||!globalThis.crypto?.subtle||base.origin!==globalThis.location?.origin)return null;
  try{
    const raw=await readWinnerAssetBytes(new URL("manifest.json",base),"application/json",16000);
    if(await winnerDigest(raw)!==pin)return null;
    const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw));
    if(m.schema!=="bvn33-stock-rukia-j3-audio/v1"||m.source.outerFrame!==2||m.source.actorId!==499||
       m.startSounds.length!==2)return null;
    const decoded={};
    for(const [i,id] of [142,143].entries()){
      const s=m.startSounds[i];
      if(s.soundId!==id||s.actorFrame!==211||s.file!==`rukia-j3-${id}.wav`||s.channels!==2)return null;
      const bytes=await readWinnerAssetBytes(new URL(s.file,base),"audio/wav",s.byteLength);
      if(bytes.byteLength!==s.byteLength||await winnerDigest(bytes)!==s.sha256)return null;
      const cue=await new OfflineAudioContext(2,1,s.rate).decodeAudioData(bytes.buffer);
      if(cue.sampleRate!==s.rate||cue.length!==s.pcmFrames||cue.numberOfChannels!==2)return null;
      decoded[id]=cue;
    }
    return Object.freeze(decoded);
  }catch{return null;}
}
