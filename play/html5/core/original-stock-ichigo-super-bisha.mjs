// F2 #642 超必杀 source: its second face and #431/#440 are distinct from ground/upper I.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {ichigoLayeredSuperAtlas} from "./ichigo-layered-super-atlas.mjs";
const root=new URL("../assets/stock-ichigo-super-bisha/",import.meta.url),pin="334db15d57a15fdc03aeb8b1d6602c3157318688d49667c38016012de0698418",owned=new WeakSet(),F=Object.freeze;
export const isOriginalIchigoSuperBisha=p=>owned.has(p);
export async function loadOriginalIchigoSuperBisha({signal}={}){
 let atlas,face;
 try{
  async function bytes(n,t,size,hash){const b=await readWinnerAssetBytes(new URL(n,root),t,size,{signal});if(await winnerDigest(b)!==hash)throw Error("super content");return b;}
  const bitmap=async r=>createImageBitmap(new Blob([await bytes(r.path,"image/png",r.size,r.sha256)],{type:"image/png"}));
  const m=JSON.parse(new TextDecoder().decode(await bytes("manifest.json","application/json",20000,pin)));
  atlas=await bitmap(m.atlas);face=await bitmap(m.face);
  if(atlas.width!==m.atlas.width||atlas.height!==m.atlas.height||m.face.symbol!==12||face.width!==169||face.height!==120||m.actor!==642||Object.keys(m.rows).length!==57)throw Error("super identity");
  const audio={};for(const [id,r] of Object.entries({...m.audio,4:{path:"../stock-rukia-super-bisha-audio/super.wav",size:59948,samples:29952,sha256:"71937cb51ab3c3f64c99ebdabaaa6b9b1c8211a7534f76dee70b3ce20fedc0db"}})){
   const data=await bytes(r.path,"audio/wav",r.size,r.sha256),buf=await new OfflineAudioContext(1,1,22050).decodeAudioData(data.buffer);
   if(buf.length!==r.samples||buf.sampleRate!==22050||buf.numberOfChannels!==1)throw Error("super PCM");audio[id]=buf;
  }
  if(signal?.aborted)throw Error("aborted");
  const pack=F({face,actor:642,cue:f=>owned.has(pack)?audio[({674:4,675:410,695:432})[f]]??null:null,...ichigoLayeredSuperAtlas(m,atlas,()=>owned.has(pack)),dispose(){if(owned.delete(pack)){face.close();atlas.close();}}});owned.add(pack);return pack;
 }catch{face?.close();atlas?.close();return null;}
}
