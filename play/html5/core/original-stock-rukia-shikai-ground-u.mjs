import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/",import.meta.url),owned=new WeakSet();
export async function loadOriginalStockRukiaShikaiGroundU({signal}={}){
 const images=[];
 const read=async(path,mime,size,hash)=>{
  const b=await readWinnerAssetBytes(new URL(path,base),mime,size,{signal});
  if(await winnerDigest(b)!==hash||signal?.aborted)throw Error("Original fire skill digest");return b;
 };
 const meta=async(dir,pin)=>JSON.parse(new TextDecoder().decode(await read(dir+"/manifest.json","application/json",15000,pin)));
 async function image(dir,file,[w,h,hash]){
  const b=await read(dir+"/"+file,"image/png",1000000,hash),im=await createImageBitmap(new Blob([b],{type:"image/png"}));
  images.push(im);if(im.width!==w||im.height!==h)throw Error("Original fire image dimensions");return im;
 }
 async function sound(dir,{file,bytes,sha256,rate,samples}){
  const b=await read(dir+"/"+file,"audio/wav",bytes,sha256);
  const cue=await new OfflineAudioContext(1,1,rate).decodeAudioData(b.buffer);
  if(cue.length!==samples||cue.sampleRate!==rate||cue.numberOfChannels!==1)throw Error("Original fire sound frames");
  return cue;
 }
 try{
  const dir="stock-rukia-shikai-ground-u",fxDir="stock-rukia-fire";
  const [m,fx]=await Promise.all([meta(dir,"85a9cbef07dd883c6b196c9d76f9f0ded318e864ed1ca99c1116e777eee682ee"),meta(fxDir,"52dac72c9b482714578f1de56911bc6a3385e75941b57abcb50dc9a87bb618d5")]);
  if(m.actorSymbol!==952||m.bulletSymbol!==586||fx.assets[825]?.symbol!==825||fx.assets[73]?.symbol!==73||fx.audio.soundId!==15)throw Error("Original source fire skill");
  const [actor,bullet,impact,attached,s1,s2,hit]=await Promise.all([image(dir,"actor.png",m.actor.sheet),image(dir,"bullet.png",m.bullet.sheet),
   ...[825,73].map(id=>{const p=fx.assets[id];return image(fxDir,p.file,[p.width,p.height,p.sha256]);}),
   ...m.audio.map(s=>sound(dir,{...s,rate:11025})),sound(fxDir,{file:fx.audio.file,bytes:fx.audio.byteLength,sha256:fx.audio.sha256,rate:fx.audio.rate,samples:fx.audio.pcmFrames})]);
  const cells=arr=>arr.map(([shape,sx,sy,sw,sh,x,y])=>Object.freeze({shape,sx,sy,sw,sh,x,y,width:sw,height:sh}));
  const art=cells(m.actor.cells),shots=cells(m.bullet.cells),pack=Object.freeze({actor,bullet,
   actorCell(frame){return owned.has(pack)?art[m.actor.rows[frame]]??null:null;},
   bulletCell(frame){return owned.has(pack)?shots[m.bullet.rows[frame]]??null:null;},
   effect(symbol,index){const p=fx.assets[symbol],i=p?.cache[index];return owned.has(pack)&&i!=null?{image:symbol===825?impact:attached,cell:p.cells[i]}:null;},
   audio:Object.freeze({558:s1,563:s2,15:hit}),
   cue(frame,id){return owned.has(pack)&&(frame===400&&id===558||frame===406&&id===563);},
   dispose(){if(owned.delete(pack))images.forEach(im=>im.close());}});
  if(signal?.aborted)throw Error("Aborted");owned.add(pack);return pack;
 }catch{images.forEach(im=>im.close());return null;}
}
