import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-rukia-shikai-super-bisha/",import.meta.url),owned=new WeakSet();
export async function loadOriginalStockRukiaShikaiSuperBisha({signal}={}){
 let art;
 const read=async(file,mime,size,pin)=>{const b=await readWinnerAssetBytes(new URL(file,base),mime,size,{signal});
  if(await winnerDigest(b)!==pin||signal?.aborted)throw Error("Original super bisha pin");return b;};
 try{
  const raw=await read("manifest.json","application/json",12000,"ae4db39f6297e31dc27c2e7641f7b9fdd0d88e598e107418a1a1b6c35a2d5ec5"),m=JSON.parse(new TextDecoder().decode(raw));
  if(m.actor!==952||m.audio.id!==851||m.audio.samples!==5954||m.cells.length!==39)throw Error("Original transformed super bisha media");
  const [w,h,pin]=m.sheet,[png,wav]=await Promise.all([read("super-bisha.png","image/png",500000,pin),read("cue-851.wav","audio/wav",m.audio.bytes,m.audio.sha256)]);
  art=await createImageBitmap(new Blob([png],{type:"image/png"}));const cue=await new OfflineAudioContext(1,1,11025).decodeAudioData(wav.buffer);
  if(art.width!==w||art.height!==h||cue.length!==5954||cue.sampleRate!==11025||cue.numberOfChannels!==1||signal?.aborted)throw Error("Original super bisha media dimensions");
  const c=m.cells.map(([shape,sx,sy,sw,sh,x,y])=>Object.freeze({shape,sx,sy,sw,sh,x,y,width:sw,height:sh}));
  const pack=Object.freeze({image:art,sound:cue,find(f){return owned.has(pack)?c[m.rows[f]]??null:null;},dispose(){if(owned.delete(pack))art.close();}});
  owned.add(pack);return pack;
 }catch{art?.close();return null;}
}
