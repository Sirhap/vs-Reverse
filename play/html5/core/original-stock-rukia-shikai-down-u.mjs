import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-rukia-shikai-down-u/",import.meta.url),owned=new WeakSet();
export async function loadOriginalStockRukiaShikaiDownU({signal}={}){
 const images=[];
 const read=async(file,mime,size,pin)=>{const b=await readWinnerAssetBytes(new URL(file,base),mime,size,{signal});
  if(await winnerDigest(b)!==pin||signal?.aborted)throw Error("Source down U asset pin");return b;};
 const image=async(file,p)=>{const [w,h,pin]=p.sheet,b=await read(file,"image/png",500000,pin),im=await createImageBitmap(new Blob([b],{type:"image/png"}));
  images.push(im);if(im.width!==w||im.height!==h)throw Error("Source down U art geometry");return im;};
 try{
  const raw=await read("manifest.json","application/json",10000,"18afa8a84bc58ff0cea7cd23ca8108951c4ece6d589f388872ae3c57141ba92c"),m=JSON.parse(new TextDecoder().decode(raw));
  if(m.actor!==952||m.audio.id!==633||m.audio.frames!==10469)throw Error("Source transformed down U");
  const [art,shadow,wav]=await Promise.all([image("down-u.png",m.art),image("shadow.png",m.shadow),read("cue-633.wav","audio/wav",m.audio.bytes,m.audio.sha256)]);
  const cue=await new OfflineAudioContext(1,1,11025).decodeAudioData(wav.buffer);
  if(cue.length!==10469||cue.sampleRate!==11025||cue.numberOfChannels!==1||signal?.aborted)throw Error("Source 633 PCM");
  const cells=p=>p.cells.map(([shape,sx,sy,sw,sh,x,y])=>Object.freeze({shape,sx,sy,sw,sh,x,y,width:sw,height:sh}));
  const a=cells(m.art),s=cells(m.shadow),pack=Object.freeze({art,shadow,sound:cue,
   actorCell(f){return owned.has(pack)?a[m.art.rows[f]]??null:null;},
   shadowCell(f){return owned.has(pack)?s[m.shadow.rows[f]]??null:null;},
   dispose(){if(owned.delete(pack))images.forEach(im=>im.close());}});
  owned.add(pack);return pack;
 }catch{images.forEach(im=>im.close());return null;}
}
