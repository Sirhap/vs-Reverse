import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {getOriginalGarraHitAudioBuffer,loadOriginalGarraHitAudio} from "./original-garra-hit-audio.mjs";

const root=new URL("../assets/",import.meta.url);
const floorPin="c9df7f8d21c46379861fad409b7e836cc2b056b1db9549fac93810c6e9f6b990";
const voicePin="d979506096c85883c4363277cdefdebcfb417309af5c62f96fa7b56efc1b9c3c";
const voiceHash="672a664bbc2f5aee68f125f5ba14b686a6fa0114c4f0baf820934a3cef00ea72";
const floorHash="1ffe89083f3e20cd3a2b4fd3f0f8ae2da2dff98c09dc73ae0d075318c4067139";

async function checked(path,mime,max,hash){
  const raw=await readWinnerAssetBytes(new URL(path,root),mime,max);
  if(await winnerDigest(raw)!==hash)throw new Error("Original Air U contact audio digest");
  return raw;
}
const meta=async(dir,hash)=>JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(
  await checked(dir+"/manifest.json","application/json",16384,hash)));
async function wav(dir,file,samples,hash){
  const raw=await checked(dir+"/"+file,"audio/wav",44+samples*2,hash);
  if(raw.length!==44+samples*2)throw new Error("Original Air U contact WAV length");
  const audio=await new OfflineAudioContext(1,1,22050).decodeAudioData(raw.buffer);
  if(audio.numberOfChannels!==1||audio.sampleRate!==22050||audio.length!==samples)throw new Error("Original Air U contact PCM");
  return audio;
}

const floorOwners=new WeakSet();
export const isOriginalStockHeavyFloorAudio=b=>floorOwners.has(b);
// Source #19 belongs to the common heavy-floor effect, not to a unique move.
// Default Air I already loaded Naruto #1 and common impact #6 via Ground U.
export async function loadOriginalStockHeavyFloorAudio(){
  if(root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.OfflineAudioContext)return null;
  try{
    const dir="stock-rukia-air-u-floor-audio",floor=await meta(dir,floorPin);
    if(floor.schema!=="bvn33-stock-heavy-floor-audio/v1"||floor.soundId!==19||floor.effectSymbol!==280||
       floor.secondarySilentEffectSymbol!==246||floor.file!=="heavy-floor.wav"||floor.sha256!==floorHash||
       floor.swfSeekSamples!==1671||floor.pcmFrames!==33888||floor.channels!==1||floor.rate!==22050)return null;
    const buffer=await wav(dir,floor.file,33888,floorHash);floorOwners.add(buffer);return buffer;
  }catch{return null;}
}

export async function loadOriginalStockRukiaAirUContactAudio(){
  if(root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.OfflineAudioContext)return null;
  try{
    const vd="stock-rukia-j3-impact-audio";
    const [floorBuffer,voice,hit]=await Promise.all([loadOriginalStockHeavyFloorAudio(),meta(vd,voicePin),loadOriginalGarraHitAudio()]);
    const hitBuffer=getOriginalGarraHitAudioBuffer(hit),v=voice.sources?.["naruto-hurt"];
    if(!floorBuffer||!hitBuffer||voice.schema!=="bvn33-stock-type3-impact-audio/v1"||voice.voice?.fighter!=="naruto"||
       voice.voice?.actorId!==737||voice.voice?.outerFrame!==2||v?.soundId!==1||v.file!=="naruto-hurt.wav"||
       v.pcmFrames!==10944||v.rate!==22050||v.channels!==1||v.sha256!==voiceHash)return null;
    const voiceBuffer=await wav(vd,v.file,10944,voiceHash);
    return Object.freeze({audio:Object.freeze({1:voiceBuffer,6:hitBuffer,19:floorBuffer}),
      floorManifest:floorPin,voiceManifest:voicePin});
  }catch{return null;}
}
