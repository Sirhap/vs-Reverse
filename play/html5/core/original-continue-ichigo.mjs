import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {loadOriginalWalkPack,findOriginalWalkCell,isVerifiedOriginalWalkPack} from "./original-walk-pack.mjs";
const root=new URL("../assets/stock-continue-ichigo/",import.meta.url);
const PIN="55f66b3300d58bb74e5a9d699d03d5e7d12203cd5dae6a86b6b46e6afdfdde02";
const WALK="cb318d6a5e6a3cdeb35fbcd7155a797bd81e795afcddb9413f0610cd19c984ed";
const owned=new WeakSet();
export const isOriginalContinueIchigo=actor=>owned.has(actor);
export async function loadOriginalContinueIchigo({walkPack,signal}={}){
  let image,walk=walkPack;
  try{
    if(walkPack===undefined)walk=await loadOriginalWalkPack({expectedManifestSha256:WALK,signal});
    if(!isVerifiedOriginalWalkPack(walk))throw Error("no signed idle");
    const data=await readWinnerAssetBytes(new URL("manifest.json",root),"application/json",16384,{signal});
    if(await winnerDigest(data)!==PIN)throw Error("loser identity");
    const m=JSON.parse(new TextDecoder().decode(data));const png=await readWinnerAssetBytes(new URL("lose.png",root),"image/png",m.image.bytes,{signal});
    if(await winnerDigest(png)!==m.image.sha256)throw Error("loser image");
    image=await createImageBitmap(new Blob([png],{type:"image/png"}));
    if(image.width!==m.image.width||image.height!==m.image.height||signal?.aborted)throw Error("loser geometry");
    const actor=Object.freeze({draw(ctx,{idle,age}){
      if(!owned.has(actor)||!Number.isSafeInteger(age)||age<0||typeof idle!=="boolean")return false;
      if(idle){
        // FighterMC.goFrame renders the nested movie immediately: first child pose is F2.
        const f=(age+1)%12+1,c=findOriginalWalkCell(walk,"ichigo","stand",f);
        if(!c)return false;ctx.drawImage(walk.images.ichigo,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);
      }else{
        const c=m.frames[Math.min(age,m.stop-m.start)];ctx.drawImage(image,...c.src,c.x,c.y,c.src[2],c.src[3]);
      }return true;
    },dispose(){if(owned.delete(actor)){image.close();if(walkPack===undefined)walk.dispose?.();}}});owned.add(actor);return actor;
  }catch{image?.close();if(walkPack===undefined)walk?.dispose?.();return null;}
}
