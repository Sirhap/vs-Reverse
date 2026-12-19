import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const root=new URL("../original-assets/stock-rukia-air-j-audio/",import.meta.url);
const pin="357e51c8207a5208a068d3c4d5a8b60c2bf6f52e17878505c41060ef4d8f327e";
export async function loadOriginalStockRukiaAirJAudio(){
  if(root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.OfflineAudioContext)return null;
  try{
    const bytes=await readWinnerAssetBytes(new URL("manifest.json",root),"application/json",16384);
    if(await winnerDigest(bytes)!==pin)return null;
    const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
    if(m.schema!=="bvn33-stock-rukia-air-j-audio/v1"||m.startSounds?.length!==2)return null;
    const audio={};
    for(const [i,id] of [71,72].entries()){
      const row=m.startSounds[i],file="rukia-air-j-"+id+".wav";
      if(row.soundId!==id||row.actorFrame!==87+i||row.file!==file||row.rate!==44100||
         row.channels!==(i===0?2:1)||row.pcmFrames!==(i===0?13824:5286)||
         row.startSoundOutPoint44!==(i===0?null:5286)||row.swfSeekSamples!==0)throw new Error("Wrong original Air J cue");
      const raw=await readWinnerAssetBytes(new URL(file,root),"audio/wav",row.byteLength);
      if(raw.byteLength!==row.byteLength||await winnerDigest(raw)!==row.sha256)throw new Error("Wrong Air J PCM digest");
      const cue=await new OfflineAudioContext(row.channels,1,row.rate).decodeAudioData(raw.buffer);
      if(cue.numberOfChannels!==row.channels||cue.sampleRate!==row.rate||cue.length!==row.pcmFrames)throw new Error("Wrong Air J PCM format");
      audio[id]=cue;
    }
    return Object.freeze({audio:Object.freeze(audio),manifest:pin});
  }catch{return null;}
}
