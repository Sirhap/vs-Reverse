// SoundInfo counts in 44100Hz units even though both actual buffers are 22050Hz.
// Keep the half-sample offsets for AudioBufferSourceNode instead of rounding.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const dir=new URL("../assets/stock-rukia-super-bisha-audio/",import.meta.url),owners=new WeakSet();
export const isOriginalStockRukiaSuperBishaAudio=p=>owners.has(p);
export async function loadOriginalStockRukiaSuperBishaAudio({signal}={}){
 if(signal?.aborted||dir.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.OfflineAudioContext)return null;
 try{
   const read=async(name,mime,max,pin)=>{const b=await readWinnerAssetBytes(new URL(name,dir),mime,max,{signal});if(await winnerDigest(b)!==pin)throw Error("super audio digest");return b;};
   const b=await read("manifest.json","application/json",3000,"811dfe25b50988204c9c4d06e560abed3670c93832543e09edf2d3372054b22f");
   const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(b));
   if(m.schema!=="bvn33-stock-rukia-super-bisha-audio/v1"||m.actor!==499||m.outerFrame!==2)throw Error("not original super audio");
   const sound=new Map();
   for(const r of m.rows){
     const bytes=await read(r.file,"audio/wav",44+2*r.samples,r.sha256),a=await new OfflineAudioContext(1,1,r.rate).decodeAudioData(bytes.buffer);
     if(a.length!==r.samples||a.sampleRate!==22050||a.numberOfChannels!==1)throw Error("super PCM format");
     sound.set(r.symbol,a);
   }
   if(signal?.aborted)return null;
   const result=Object.freeze({cue:f=>{const c=m.cues.find(c=>c[0]===f);if(!c)return null;
     const [,id,from,to]=c,buffer=sound.get(id);
     return Object.freeze({id,buffer,offset:from/44100,duration:(Math.min(to,2*buffer.length)-from)/44100});}});
   owners.add(result);return result;
 }catch{return null;}
}
