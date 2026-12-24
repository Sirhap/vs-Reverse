import {loadOriginalStockRukiaShikaiThrows} from "./original-stock-rukia-shikai-throws.mjs";
import {loadOriginalStockRukiaShikaiGuard} from "./original-stock-rukia-shikai-guard.mjs";
import {loadOriginalStockRukiaShikaiDash} from "./original-stock-rukia-shikai-dash.mjs";
import {loadOriginalStockRukiaShikaiSuperBisha} from "./original-stock-rukia-shikai-super-bisha.mjs";
import {loadOriginalStockRukiaShikaiUpperBisha} from "./original-stock-rukia-shikai-upper-bisha.mjs";
import {loadOriginalStockRukiaShikaiGroundBisha} from "./original-stock-rukia-shikai-ground-bisha.mjs";
import {loadOriginalStockRukiaShikaiUpJ} from "./original-stock-rukia-shikai-up-j.mjs";
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {loadOriginalStockRukiaShikaiDownJ} from "./original-stock-rukia-shikai-down-j.mjs";
import {loadOriginalStockRukiaShikaiUpU} from "./original-stock-rukia-shikai-up-u.mjs";
import {loadOriginalStockRukiaShikaiDownU} from "./original-stock-rukia-shikai-down-u.mjs";
import {loadOriginalStockRukiaShikaiGroundU} from "./original-stock-rukia-shikai-ground-u.mjs";
import {loadOriginalStockRukiaJ3Audio} from "./original-stock-rukia-j3-audio.mjs";
const base=new URL("../assets/",import.meta.url),owned=new WeakSet();
const chainPin="dfc5ffe2353eff11560486947d524dce9d5e7c1dd6c602551be08c13736f3cb8",icePin="000292d6f5c14691d0582f2c15a15125e45fd18ac31bf9ce1dc55094a993482f";
export const isOriginalStockRukiaShikaiChain=p=>owned.has(p);
export async function loadOriginalStockRukiaShikaiChain({signal}={}){
 const images=[];let groundU,downU,upU,downJ,upJ,bisha,upperBisha,superBisha,dash,guard,throws;
 const read=(name,mime,size,hash)=>readWinnerAssetBytes(new URL(name,base),mime,size,{signal}).then(async b=>{if(await winnerDigest(b)!==hash)throw Error("Shikai chain pin");return b;});
 const meta=async(dir,hash)=>JSON.parse(new TextDecoder().decode(await read(dir+"/manifest.json","application/json",15000,hash)));
 async function image(dir,name,width,height,hash){const bmp=await createImageBitmap(new Blob([await read(dir+"/"+name,"image/png",1000000,hash)],{type:"image/png"}));images.push(bmp);if(bmp.width!==width||bmp.height!==height)throw Error("Shikai chain atlas");return bmp;}
 try{
  const dir="stock-rukia-shikai-chain",iceDir="stock-rukia-ice",[m,fx,sounds]=await Promise.all([meta(dir,chainPin),meta(iceDir,icePin),loadOriginalStockRukiaJ3Audio()]);
  if(m.actor!==952||m.outer!==3||m.cells.length!==17||!sounds||fx.assets["765"].symbol!==765||fx.assets["48"].symbol!==48||fx.audio.soundId!==13)throw Error("Wrong form or ICE source");
  const [art,impact,loop,wav]=await Promise.all([image(dir,"chain.png",...m.sheet),...["765","48"].map(k=>{const p=fx.assets[k];return image(iceDir,p.file,p.width,p.height,p.sha256);}),read(iceDir+"/"+fx.audio.file,"audio/wav",fx.audio.byteLength,fx.audio.sha256)]);
  groundU=await loadOriginalStockRukiaShikaiGroundU({signal});downU=await loadOriginalStockRukiaShikaiDownU({signal});upU=await loadOriginalStockRukiaShikaiUpU({signal});downJ=await loadOriginalStockRukiaShikaiDownJ({signal});upJ=await loadOriginalStockRukiaShikaiUpJ({signal});bisha=await loadOriginalStockRukiaShikaiGroundBisha({signal});upperBisha=await loadOriginalStockRukiaShikaiUpperBisha({signal});superBisha=await loadOriginalStockRukiaShikaiSuperBisha({signal});dash=await loadOriginalStockRukiaShikaiDash({signal});guard=await loadOriginalStockRukiaShikaiGuard({signal});throws=await loadOriginalStockRukiaShikaiThrows({signal});if(!groundU||!downU||!upU||!downJ||!upJ||!bisha||!upperBisha||!superBisha||!dash||!guard||!throws)throw Error("Signed #952 neutral U absent");
  const cue=await new OfflineAudioContext(1,1,fx.audio.rate).decodeAudioData(wav.buffer);
  if(cue.length!==32128||cue.sampleRate!==22050||cue.numberOfChannels!==1||signal?.aborted)throw Error("ICE sound");
  const cells=m.cells.map(([shape,sx,sy,sw,sh,x,y])=>Object.freeze({shape,sx,sy,sw,sh,x,y,width:sw,height:sh}));
  const pack=Object.freeze({image:art,groundU,downU,upU,downJ,upJ,bisha,upperBisha,superBisha,dash,guard,throws,find(actor,frame){return owned.has(pack)&&actor===952?cells[m.rows[frame]]??null:null;},
   cue(frame,id){return owned.has(pack)&&(frame===182&&id===72||frame===213&&id===143||frame===253&&[142,143].includes(id));},
   audio:Object.freeze({...sounds,13:cue}),
   effect(symbol,index){if(!owned.has(pack)||!Number.isInteger(index))return null;const p=fx.assets[symbol],c=p?.cache[index];return c==null?null:{image:symbol===765?impact:loop,cell:p.cells[c]};},
   dispose(){if(owned.delete(pack)){groundU.dispose();downU.dispose();upU.dispose();downJ.dispose();upJ.dispose();bisha.dispose();upperBisha.dispose();superBisha.dispose();dash.dispose();guard.dispose();throws.dispose();images.forEach(im=>im.close());}}});
  owned.add(pack);return pack;
 }catch{groundU?.dispose();downU?.dispose();upU?.dispose();downJ?.dispose();upJ?.dispose();bisha?.dispose();upperBisha?.dispose();superBisha?.dispose();dash?.dispose();guard?.dispose();throws?.dispose();images.forEach(im=>im.close());return null;}
}
