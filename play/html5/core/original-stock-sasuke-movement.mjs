// #548 from outer F2 only. No battle-admission authority.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-sasuke-movement/",import.meta.url);
export const SASUKE_MOVEMENT_PIN="b9fc7dc845d7aa03a6d81c753d22b80fe5e7c6d3e832f2e03bb551b2d9e77a4e";
export async function loadOriginalSasukeMovement(){
 let image=null;
 try{
  const raw=await readWinnerAssetBytes(new URL("manifest.json",base),"application/json",32000);
  if(await winnerDigest(raw)!==SASUKE_MOVEMENT_PIN)throw Error("Sasuke motion pin");
  const m=JSON.parse(new TextDecoder().decode(raw)),a=m.atlas;
  if(m.schema!=="bvn33-stock-sasuke-movement/v1"||m.actor!==548||m.rows.length!==92||a.path!=="movement.png")throw Error("Sasuke motion table");
  const png=await readWinnerAssetBytes(new URL(a.path,base),"image/png",160000);
  if(await winnerDigest(png)!==a.sha256)throw Error("Sasuke motion pixels");
  image=await createImageBitmap(new Blob([png],{type:"image/png"}));
  if(image.width!==a.width||image.height!==a.height)throw Error("atlas size");
  const rows=new Map(m.rows.map(r=>[r.frame+":"+r.child,Object.freeze(r)]));
  const [, , , outerD,outerX,outerY]=m.outer,[bodyA,,,bodyD,bodyX,bodyY]=m.body.matrix;
  const body={x:(outerX+bodyX)/20,y:(outerY+outerD*bodyY/65536)/20,
    width:bodyA*1319/65536/20,height:outerD*bodyD*810/65536**2/20};
  const row=(frame,child=0)=>image?rows.get(frame+":"+child)??null:null;
  return Object.freeze({row,bodyArea(frame,x,y,facing){
    if(!image||!(frame===1||Number.isInteger(frame)&&(frame>=10&&frame<=22||frame>=52&&frame<=77))||
       !Number.isFinite(x)||!Number.isFinite(y)||![1,-1].includes(facing))return null;
    return {x:x+(facing===1?body.x:-body.x-body.width),y:y+body.y,width:body.width,height:body.height};
  },draw(ctx,frame,child,x,y,facing){
    const r=row(frame,child);if(!r||!Number.isFinite(x)||!Number.isFinite(y)||![1,-1].includes(facing))return false;
    ctx.save();ctx.translate(x,y);ctx.scale(facing,1);ctx.drawImage(image,r.sx,r.sy,r.sw,r.sh,r.x,r.y,r.width,r.height);ctx.restore();return true;
  },dispose(){image?.close();image=null;}});
 }catch{image?.close();return null;}
}
