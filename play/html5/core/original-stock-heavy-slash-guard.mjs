// Original Type6 defence_6: #602 XG_fykanx and #28 snd_fykanx.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-heavy-slash-guard/",import.meta.url),own=new WeakSet(),F=Object.freeze;
export const isOriginalStockHeavySlashGuard=p=>own.has(p);
export async function loadOriginalStockHeavySlashGuard({signal}={}){
 let image;const read=async(file,mime,limit,pin)=>{const b=await readWinnerAssetBytes(new URL(file,base),mime,limit,{signal});if(await winnerDigest(b)!==pin||signal?.aborted)throw Error("original heavy slash guard pin");return b;};
 try{const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",4096,"ace1b100fdb197fa3949e6925d754d9a309753d25315ce7e021a8e566eba5504")));
 if(m.schema!=="bvn33-heavy-slash-guard/v1"||m.symbol!==602||m.source!=="4aadb18ae015df5907876504f6b61c108ea8c401c1c4fb48b3ebe813ba05a2cc"||m.frames.join()!=="1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9")throw Error("original heavy slash guard identity");
 const [png,wav]=await Promise.all([read("guard.png","image/png",400000,m.art.sha256),read(m.audio.path,"audio/wav",m.audio.bytes,m.audio.sha256)]);
 image=await createImageBitmap(new Blob([png],{type:"image/png"}));const audio=await new OfflineAudioContext(1,1,22050).decodeAudioData(wav.buffer);
 if(image.width!==263||image.height!==2192||audio.numberOfChannels!==1||audio.sampleRate!==22050||audio.length!==29951||signal?.aborted)throw Error("original heavy slash guard extent");
 const p=F({audio,read(age){if(!own.has(p)||!Number.isInteger(age)||age<0||age>=18)return null;const cell=m.cells[m.frames[Math.max(1,age)-1]];return F({image,cell:F(cell),symbol:602});},dispose(){if(own.delete(p))image.close();}});own.add(p);return p;
 }catch{image?.close();return null;}
}
