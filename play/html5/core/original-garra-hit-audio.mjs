import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

const root=new URL("../original-assets/garra-hit-audio/",import.meta.url);
const unavailable=Object.freeze({state:"unavailable"}), verified=new WeakMap();
const manifestSha="42f55ef56531ab6d87ced614b72ae67d24677040b13ed8da04a96ccc12269d33";
const waveSha="21d190ea86e830bdd1ea6cdce6af6daa9f2f82c2f235c8b65395efee1d6dbb60";
const effectSha="4aadb18ae015df5907876504f6b61c108ea8c401c1c4fb48b3ebe813ba05a2cc";
const file="garra-type5-hit.wav", frames=9216, rate=11025, length=18476;
export const isVerifiedOriginalGarraHitAudio=pack=>verified.has(pack);
export const getOriginalGarraHitAudioBuffer=pack=>verified.get(pack);

export async function loadOriginalGarraHitAudio(){
  if(root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.OfflineAudioContext)return unavailable;
  try{
    const data=await readWinnerAssetBytes(new URL("manifest.json",root),"application/json",4096);
    if(await winnerDigest(data)!==manifestSha)return unavailable;
    const meta=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(data));
    if(meta.schema!=="bvn33-garra-type5-hit-audio/v1"||meta.effectSha256!==effectSha||meta.effectSymbol!==679||
        meta.soundId!==6||meta.file!==file||meta.rate!==rate||meta.channels!==1||meta.pcmFrames!==frames||
        meta.seekSamples!==0||meta.byteLength!==length||meta.sha256!==waveSha)return unavailable;
    const raw=await readWinnerAssetBytes(new URL(file,root),"audio/wav",length);
    if(raw.length!==length||await winnerDigest(raw)!==waveSha)return unavailable;
    const buffer=await new OfflineAudioContext(1,1,rate).decodeAudioData(raw.buffer);
    if(buffer.sampleRate!==rate||buffer.length!==frames||buffer.numberOfChannels!==1)return unavailable;
    const pack=Object.freeze({state:"verified",dispose(){verified.delete(pack);}});
    verified.set(pack,buffer);
    return pack;
  }catch{return unavailable;}
}
