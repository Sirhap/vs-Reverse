import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-rukia-shikai-up-j/",import.meta.url),owned=new WeakSet();
export async function loadOriginalStockRukiaShikaiUpJ({signal}={}){
 let art;
 const read=async(file,mime,size,pin)=>{const b=await readWinnerAssetBytes(new URL(file,base),mime,size,{signal});
  if(await winnerDigest(b)!==pin||signal?.aborted)throw Error("Original up J pin");return b;};
 try{
  const raw=await read("manifest.json","application/json",12000,"cec45163d0b981e0484e17f44e2e5a5f8b477863430550e31f1bf3dcd294220b"),m=JSON.parse(new TextDecoder().decode(raw));
  if(m.actor!==952||m.audio.id!==670||m.audio.samples!==4005||m.cells.length!==17)throw Error("Original transformed up J media");
  const [w,h,pin]=m.sheet,[png,wav]=await Promise.all([read("up-j.png","image/png",500000,pin),read("cue-670.wav","audio/wav",m.audio.bytes,m.audio.sha256)]);
  art=await createImageBitmap(new Blob([png],{type:"image/png"}));const cue=await new OfflineAudioContext(1,1,11025).decodeAudioData(wav.buffer);
  if(art.width!==w||art.height!==h||cue.length!==4005||cue.sampleRate!==11025||cue.numberOfChannels!==1||signal?.aborted)throw Error("Original up J media dimensions");
  const c=m.cells.map(([shape,sx,sy,sw,sh,x,y])=>Object.freeze({shape,sx,sy,sw,sh,x,y,width:sw,height:sh}));
  const pack=Object.freeze({image:art,sound:cue,hidden:f=>owned.has(pack)&&f>=358&&f<=360,find(f){return owned.has(pack)?c[m.rows[f]]??null:null;},dispose(){if(owned.delete(pack))art.close();}});
  owned.add(pack);return pack;
 }catch{art?.close();return null;}
}
