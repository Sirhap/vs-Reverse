import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-rukia-shikai-up-u/",import.meta.url),owned=new WeakSet();
export async function loadOriginalStockRukiaShikaiUpU({signal}={}){
 let art;
 const read=async(file,mime,size,pin)=>{const b=await readWinnerAssetBytes(new URL(file,base),mime,size,{signal});
  if(await winnerDigest(b)!==pin||signal?.aborted)throw Error("Original up U pin");return b;};
 try{
  const raw=await read("manifest.json","application/json",12000,"cd700d7bd0bf857c05d1fe4df791adb1d7e8da6971245877c0d13b22c53876c0"),m=JSON.parse(new TextDecoder().decode(raw));
  if(m.actor!==952||m.audio.id!==729||m.audio.samples!==4642||m.cells.length!==22)throw Error("Original transformed up U media");
  const [w,h,pin]=m.sheet,[png,wav]=await Promise.all([read("up-u.png","image/png",500000,pin),read("cue-729.wav","audio/wav",m.audio.bytes,m.audio.sha256)]);
  art=await createImageBitmap(new Blob([png],{type:"image/png"}));const cue=await new OfflineAudioContext(1,1,11025).decodeAudioData(wav.buffer);
  if(art.width!==w||art.height!==h||cue.length!==4642||cue.sampleRate!==11025||cue.numberOfChannels!==1||signal?.aborted)throw Error("Original up U media dimensions");
  const c=m.cells.map(([shape,sx,sy,sw,sh,x,y])=>Object.freeze({shape,sx,sy,sw,sh,x,y,width:sw,height:sh}));
  const pack=Object.freeze({image:art,sound:cue,find(f){return owned.has(pack)?c[m.rows[f]]??null:null;},dispose(){if(owned.delete(pack))art.close();}});
  owned.add(pack);return pack;
 }catch{art?.close();return null;}
}
