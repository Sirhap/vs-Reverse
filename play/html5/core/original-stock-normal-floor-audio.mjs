import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

const root=new URL("../original-assets/",import.meta.url);
const normalManifest="70abec2e6b5b543626c3cba89d6417eb9aff3eb7e5860e95d68723b3d5200537";
const lowManifest="94778f4c565894e1a0146b9c85930bb37cb3589274b85311fb745457e165ca1b";
const effectSha="4aadb18ae015df5907876504f6b61c108ea8c401c1c4fb48b3ebe813ba05a2cc";
const normalHash="079ce997dfc6350c12f5a622f23c3907d159fc0e70d627c61ed7cdefcc6a69a0";
const lowHash="671149596cb69a2124df622adad085a81fa92c3e6d00c4beef0f8eb1b5a0715a";
async function read(path,mime,size,expected,signal){
  const raw=await readWinnerAssetBytes(new URL(path,root),mime,size,{signal});
  if(await winnerDigest(raw)!==expected)throw new Error("Invalid original floor audio digest");
  return raw;
}
const meta=async(path,pin,signal)=>JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(
  await read(path,"application/json",24000,pin,signal)));
async function wav(dir,file,samples,hash,signal){
  const bytes=await read(dir+"/"+file,"audio/wav",44+samples*2,hash,signal);
  if(bytes.length!==44+samples*2)throw new Error("Invalid original floor WAV length");
  const buffer=await new OfflineAudioContext(1,1,22050).decodeAudioData(bytes.buffer);
  if(buffer.length!==samples||buffer.numberOfChannels!==1||buffer.sampleRate!==22050)
    throw new Error("Invalid original floor PCM");
  return buffer;
}
export async function loadOriginalStockNormalFloorAudio({signal}={}){
  if(root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.OfflineAudioContext)return null;
  const normalDir="stock-normal-floor-audio",lowDir="normal-ko-effects";
  try{
    const [normal,low]=await Promise.all([meta(normalDir+"/manifest.json",normalManifest,signal),
      meta(lowDir+"/normal-ko-effects.json",lowManifest,signal)]);
    const lowVisual=low.effects?.["ko-floor-low"], l=lowVisual?.sound;
    if(normal.schema!=="bvn33-stock-normal-floor-audio/v1"||normal.effectSha256!==effectSha||
       normal.effectSymbol!==543||normal.soundId!==16||normal.file!=="normal-floor.wav"||
       normal.pcmFrames!==26262||normal.swfSeekSamples!==1671||normal.sha256!==normalHash||
       low.schema!=="bvn33-normal-ko-effects/v1"||lowVisual?.symbolId!==261||l?.soundId!==22||
       l.file!=="ko-floor-low.wav"||l.pcmFrames!==15296||l.swfSeekSamples!==1671||l.sha256!==lowHash)return null;
    const [main,quiet]=await Promise.all([wav(normalDir,normal.file,26262,normalHash,signal),
      wav(lowDir,l.file,15296,lowHash,signal)]);
    return Object.freeze({audio:Object.freeze({16:main,22:quiet}),normalManifest,lowManifest});
  }catch{return null;}
}
