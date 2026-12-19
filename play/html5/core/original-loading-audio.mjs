import {readWinnerAssetBytes, winnerDigest} from "./original-winner-actors.mjs";

const url = new URL("../original-assets/loading-audio/loading.mp3", import.meta.url);
const admitted = new WeakMap();
const unavailable = Object.freeze({state:"unavailable"});
export const ORIGINAL_LOADING_AUDIO_SHA256 = "636012fdf7fd76ade37c9b1fc14be2fcff8a48386d1253f23f4a689a691e4ec9";

export const isVerifiedOriginalLoadingAudio = pack => admitted.has(pack);
export const originalLoadingAudioBuffer = pack => admitted.get(pack);

export async function loadOriginalLoadingAudio() {
  if (url.origin !== globalThis.location?.origin || !globalThis.crypto?.subtle || !globalThis.OfflineAudioContext)
    return unavailable;
  try {
    const expectedBytes=254287;
    const raw=await readWinnerAssetBytes(url,"audio/mpeg",expectedBytes);
    if(raw.length!==expectedBytes||await winnerDigest(raw)!==ORIGINAL_LOADING_AUDIO_SHA256)return unavailable;
    const rate=16000, channels=2, frames=991872;
    const buffer=await new OfflineAudioContext(channels,1,rate).decodeAudioData(raw.buffer);
    if(buffer.sampleRate!==rate||buffer.numberOfChannels!==channels||buffer.length!==frames)return unavailable;
    const pack=Object.freeze({state:"verified",rate,channels,frames});
    admitted.set(pack,buffer);
    return pack;
  }catch{return unavailable;}
}
