// F2 #642 上必杀. Ground I lends exactly the same signed bsface1 and three authored PCM;
// its #107/#340 detached bullets are never used by this upper (sbsatm is local).
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {ichigoLayeredSuperAtlas} from "./ichigo-layered-super-atlas.mjs";
import {isOriginalIchigoGroundBisha} from "./original-stock-ichigo-ground-bisha.mjs";
const root=new URL("../assets/stock-ichigo-upper-bisha/",import.meta.url),pin="af456ad31592dbf9627ef339f55093193eda74c5cb836c830a8456c5390e7162";
const owned=new WeakMap(),F=Object.freeze;
export const isOriginalIchigoUpperBisha=p=>owned.has(p)&&isOriginalIchigoGroundBisha(owned.get(p));
export async function loadOriginalIchigoUpperBisha(ground,{signal}={}){
 if(!isOriginalIchigoGroundBisha(ground))return null;
 let atlas;try{
  const bytes=await readWinnerAssetBytes(new URL("manifest.json",root),"application/json",10000,{signal});if(await winnerDigest(bytes)!==pin)throw Error("upper I trace");
  const m=JSON.parse(new TextDecoder().decode(bytes)),a=m.atlas,raw=await readWinnerAssetBytes(new URL(a.path,root),"image/png",a.size,{signal});if(await winnerDigest(raw)!==a.sha256)throw Error("upper I atlas");
  atlas=await createImageBitmap(new Blob([raw],{type:"image/png"}));
  if(signal?.aborted||atlas.width!==a.width||atlas.height!==a.height||Object.keys(m.rows).length!==44||m.actor!==642)throw Error("upper I dimensions");
  const pack=F({actor:642,face:ground.face,cue(f){return isOriginalIchigoUpperBisha(pack)?ground.sound(({619:8,635:329,636:341})[f]):null;},
   ...ichigoLayeredSuperAtlas(m,atlas,()=>isOriginalIchigoUpperBisha(pack)),dispose(){if(owned.delete(pack))atlas.close();}});
  owned.set(pack,ground);return pack;
 }catch{atlas?.close();return null;}
}
