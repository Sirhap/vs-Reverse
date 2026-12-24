// Original Naruto #737 F1228–1248 defeat from the uploaded ZIP; no Ichigo art.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {loadOriginalWalkPack,findOriginalWalkCell,isVerifiedOriginalWalkPack} from "./original-walk-pack.mjs";
const root=new URL("../assets/stock-continue-naruto/",import.meta.url);
const PIN="8d4263456251748647e6af6f3f44c73a61e727959128e8f61cce98cc04346b3c",WALK="cb318d6a5e6a3cdeb35fbcd7155a797bd81e795afcddb9413f0610cd19c984ed";
const owned=new WeakSet();
export const isOriginalContinueNaruto=actor=>owned.has(actor);
export async function loadOriginalContinueNaruto({walkPack,signal}={}){
 let image,walk=walkPack;
 try{
  if(walkPack===undefined)walk=await loadOriginalWalkPack({expectedManifestSha256:WALK,signal});
  if(!isVerifiedOriginalWalkPack(walk))throw Error("no signed Naruto idle");
  const data=await readWinnerAssetBytes(new URL("manifest.json",root),"application/json",16384,{signal});
  if(await winnerDigest(data)!==PIN)throw Error("loser source identity");
  const m=JSON.parse(new TextDecoder().decode(data));
  if(m.schema!=="bvn33-continue-naruto/v1"||m.actor!==737||m.start!==1228||m.stop!==1248||m.frames.length!==21)throw Error("wrong original Naruto defeat");
  const png=await readWinnerAssetBytes(new URL("lose.png",root),"image/png",m.image.bytes,{signal});
  if(await winnerDigest(png)!==m.image.sha256)throw Error("loser image mismatch");
  image=await createImageBitmap(new Blob([png],{type:"image/png"}));
  if(image.width!==m.image.width||image.height!==m.image.height||signal?.aborted)throw Error("loser source geometry");
  const actor=Object.freeze({draw(ctx,{idle,age}){
   if(!owned.has(actor)||!Number.isSafeInteger(age)||age<0||typeof idle!=="boolean")return false;
   if(idle){const f=(age+1)%12+1,c=findOriginalWalkCell(walk,"naruto","stand",f);if(!c)return false;ctx.drawImage(walk.images.naruto,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);}
   else{const c=m.frames[Math.min(age,m.stop-m.start)];ctx.drawImage(image,...c.src,c.x,c.y,c.src[2],c.height);}
   return true;
  },dispose(){if(owned.delete(actor)){image.close();if(walkPack===undefined)walk.dispose?.();}}});
  owned.add(actor);return actor;
 }catch{image?.close();if(walkPack===undefined)walk?.dispose?.();return null;}
}
