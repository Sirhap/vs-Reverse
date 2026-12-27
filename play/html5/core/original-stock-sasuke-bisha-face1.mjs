// #4 symbol class bsface1 for ordinary Sasuke W+I and S+I, not neutral I or transformation.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const owners=new WeakSet();
export const isOriginalSasukeBishaFace1=p=>owners.has(p);
export async function loadOriginalSasukeBishaFace1({signal}={}){
 let face;
 try{
  const data=await readWinnerAssetBytes(new URL("../assets/stock-sasuke-bisha-face1/face.png",import.meta.url),"image/png",65536,{signal});
  if(await winnerDigest(data)!=="26b81cb348a713ec2f7131f2443a756e6acf6e30121eeba88d507dbca0fd3860")return null;
  face=await createImageBitmap(new Blob([data],{type:"image/png"}));
  if(face.width!==169||face.height!==120||signal?.aborted){face.close();return null;}
  const p=Object.freeze({get face(){return owners.has(p)?face:null;},dispose(){if(owners.delete(p))face.close();}});owners.add(p);return p;
 }catch{face?.close();return null;}
}
