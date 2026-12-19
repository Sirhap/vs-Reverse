import { readWinnerAssetBytes, winnerDigest } from "./original-winner-actors.mjs";
const manifestSha="569372acf735cd2a298f3a2097d1b2d160929d1682fc932c95018ae8c8f6b992";
const source=new URL("../original-assets/winner-actor-audio/",import.meta.url);
const cues={
  ichigo:{id:535,length:58204,channels:1,byteLength:116452,sha:"a7bd41c860d557f68c2edefcf04976d9f488156ca83f5fef1481281db7cf8dba"},
  naruto:{id:679,length:55532,channels:2,byteLength:222172,sha:"7d6859fee3061e7cd1ec89db7b72337a54b0fb390b7b141ddc4dc7e9173f2019"},
};
const owned=new WeakSet();
const missing=reason=>Object.freeze({state:"unavailable",reason});
export function isVerifiedOriginalWinnerAudio(value){return owned.has(value);}
export async function loadOriginalWinnerAudio({expectedManifestSha256}={}){
  if(expectedManifestSha256!==manifestSha||source.origin!==globalThis.location?.origin||
    !globalThis.OfflineAudioContext||!globalThis.crypto?.subtle)return missing();
  try{
    const read=(path,mime,max)=>readWinnerAssetBytes(new URL(path,source),mime,max);
    const json=await read("winner-actor-audio.json","application/json",16000);
    if(await winnerDigest(json)!==manifestSha)return missing();
    const manifest=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(json));
    if(manifest.schema!=="bvn33-winner-actor-audio/v1")return missing();
    const audio=Object.create(null);
    for(const [role,c] of Object.entries(cues)){
      const bytes=await read(role+"-winner.wav","audio/wav",c.byteLength);
      if(bytes.length!==c.byteLength||await winnerDigest(bytes)!==c.sha)return missing("wav pin:"+role);
      const out=await new OfflineAudioContext(c.channels,1,22050).decodeAudioData(bytes.buffer);
      if(out.sampleRate!==22050||out.numberOfChannels!==c.channels||out.length!==c.length)return missing("decoded bounds:"+role+" "+out.length);
      audio[c.id]=out;
    }
    const pack=Object.freeze({state:"verified",audio:Object.freeze(audio)});
    owned.add(pack);
    return pack;
  }catch(error){return missing(error?.message);}
}
