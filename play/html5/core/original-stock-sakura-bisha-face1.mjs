// Authorized Sakura.swf #2 DefineBitsLossless2 / SymbolClass bsface1 (樱1).
// The embedded bitmap is 169x120; the AS3 default constructor is 168x119.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const owners=new WeakSet();
const originalFaceSha256="4e6bdba1a4fc60192aabf7fc14ab2a05e760fb3a0e9f4bb634e709f24deabee1";
export const isOriginalSakuraBishaFace1=p=>owners.has(p);
export async function loadOriginalSakuraBishaFace1({signal}={}){
 let face;
 try{
  const data=await readWinnerAssetBytes(new URL("../assets/stock-sakura-bisha-face1/face.png",import.meta.url),"image/png",7690,{signal});
  if(data.length!==7690||await winnerDigest(data)!==originalFaceSha256||signal?.aborted)return null;
  face=await createImageBitmap(new Blob([data],{type:"image/png"}));
  if(face.width!==169||face.height!==120||signal?.aborted){face.close();return null;}
  const p=Object.freeze({get face(){return owners.has(p)?face:null;},dispose(){if(owners.delete(p))face.close();}});owners.add(p);return p;
 }catch{face?.close();return null;}
}
