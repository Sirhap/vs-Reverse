import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../original-assets/stock-rukia-j1-audio/",import.meta.url);
const pin="b13390c7e88ade26a8d4ceba98548c87a1e02d7baa906b4ef0cfeae480060e76";
export async function loadOriginalStockRukiaJ1Audio(){
  if(!globalThis.OfflineAudioContext||!globalThis.crypto?.subtle||base.origin!==globalThis.location?.origin)return null;
  try{
    const raw=await readWinnerAssetBytes(new URL("manifest.json",base),"application/json",16384);
    if(await winnerDigest(raw)!==pin)return null;
    const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw));
    if(m.schema!=="bvn33-stock-rukia-j1-audio/v1"||m.source.outerFrame!==2||m.source.actorId!==499||
       m.source.frame!==153||m.source.event!=="StartSound"||m.source.soundId!==72)return null;
    const wav=await readWinnerAssetBytes(new URL("rukia-j1-swing.wav",base),"audio/wav",16172);
    if(wav.byteLength!==16172||await winnerDigest(wav)!==m.swing.sha256)return null;
    const sound=await new OfflineAudioContext(1,1,44100).decodeAudioData(wav.buffer);
    return sound.sampleRate===44100&&sound.numberOfChannels===1&&sound.length===8064?sound:null;
  }catch{return null;}
}
