// #642 native second throw media; #507/#29 are the same authenticated
// shared Type6 impact, not another fighter's action.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {loadOriginalTentenType6,isOriginalTentenType6} from "./original-tenten-type6.mjs";
const root=new URL("../assets/stock-ichigo-throw2/",import.meta.url),owned=new WeakSet();
export const isOriginalStockIchigoThrow2=p=>owned.has(p);
export async function loadOriginalStockIchigoThrow2({signal}={}){
 if(signal?.aborted||root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.createImageBitmap||!globalThis.OfflineAudioContext)return null;
 let image,impact;
 async function bytes(path,mime,pin){
  const b=await readWinnerAssetBytes(new URL(path,root),mime,400000,{signal});
  if(await winnerDigest(b)!==pin)throw Error("throw2 signature");return b;
 }
 try{
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json","f48d36782b698e18fe6e9a54d1f2a3c52e3c08696e20ab06ecf022934055d139")));
  if(m.actor!==642||m.frames.length!==19||m.cells.length!==8||m.sharedSound!==319||m.cue.id!==146)throw Error("throw2 source");
  const data=await bytes(m.art.file,"image/png",m.art.sha256);
  image=await createImageBitmap(new Blob([data],{type:"image/png"}));
  if(image.width!==m.art.width||image.height!==m.art.height)throw Error("throw2 image");
  const pcm=await bytes(m.cue.file,"audio/wav",m.cue.sha256),voice=await new OfflineAudioContext(1,1,22050).decodeAudioData(pcm.buffer);
  if(voice.numberOfChannels!==1||voice.length!==20008||voice.sampleRate!==22050)throw Error("throw2 PCM");
  impact=await loadOriginalTentenType6({signal});if(!isOriginalTentenType6(impact)||signal?.aborted)throw Error("original Type6");
  const pack=Object.freeze({image,find:f=>owned.has(pack)?m.cells[m.frames[f-447]]??null:null,
    readImpact:age=>owned.has(pack)?impact.readImpact(age):null,audio:Object.freeze({146:voice,29:impact.voice,101:impact.floor.audio[1]}),
    dispose(){if(owned.delete(pack)){image.close();impact.dispose();}}});
  owned.add(pack);return pack;
 }catch{image?.close();impact?.dispose();return null;}
}
