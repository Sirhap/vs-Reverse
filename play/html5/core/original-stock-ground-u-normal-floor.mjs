// Original type-0 contact-floor XG_hitfloor #543 (art only).
// The type-1 low floor cue continues to use the independently signed KO pack.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

const base=new URL("../original-assets/stock-ground-u-normal-floor/",import.meta.url);
const pin="d14749b32052fe275ca40ac1fcdaec89e257a2bc27b87a8628c1aa8edd691eee";
const source="4aadb18ae015df5907876504f6b61c108ea8c401c1c4fb48b3ebe813ba05a2cc";
const expected=[0,0,1,1,2,2,2,3,3,3,4,4];
const frames=[1,3,5,8,11],shapes=[534,536,538,540,542];
const origin=Object.freeze({x:-91.73662643432617,y:-73.53624725341797});
const verified=new WeakSet();

export const isVerifiedOriginalStockGroundUNormalFloor=pack=>verified.has(pack);

export async function loadOriginalStockGroundUNormalFloor({signal}={}){
  if(base.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||
     typeof globalThis.createImageBitmap!=="function")return null;
  let image;
  try{
    const fetch=(name,mime,max)=>readWinnerAssetBytes(new URL(name,base),mime,max,{signal});
    const raw=await fetch("manifest.json","application/json",8192);
    if(await winnerDigest(raw)!==pin)return null;
    const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw));
    if(m.schema!=="bvn33-stock-ground-u-normal-floor/v1"||m.sourceSha256!==source||
       m.symbol!==543||m.className!=="XG_hitfloor"||m.blendMode!=="normal"||
       m.path!=="floor.png"||m.width!==930||m.height!==88||m.byteLength!==14911||
       m.sourceFrameCount!==13||m.removeAtAnimateCallback!==12||
       !Array.isArray(m.frameCells)||m.frameCells.length!==expected.length||
       !expected.every((n,i)=>m.frameCells[i]===n)||!Array.isArray(m.cells)||m.cells.length!==frames.length||
       !m.cells.every((c,i)=>c.sourceFrame===frames[i]&&c.shape===shapes[i]&&
         c.sx===1+i*186&&c.sy===1&&c.sw===184&&c.sh===86&&c.x===origin.x&&c.y===origin.y))return null;
    const bytes=await fetch(m.path,"image/png",m.byteLength);
    if(bytes.length!==m.byteLength||await winnerDigest(bytes)!==m.sha256)return null;
    image=await createImageBitmap(new Blob([bytes],{type:"image/png"}));
    if(image.width!==930||image.height!==88)throw new Error("Incorrect original floor atlas dimensions");
    for(const c of m.cells)Object.freeze(c);
    Object.freeze(m.cells);Object.freeze(m.frameCells);
    const pack=Object.freeze({image,manifest:Object.freeze(m),dispose(){if(verified.delete(pack))image.close();}});
    verified.add(pack);
    return pack;
  }catch{
    image?.close();
    return null;
  }
}

/** Entry and the first animate both paint F1; remove before painting F12.
 * The caller owns the source 30Hz effect clock and original world anchor. */
export function readOriginalStockGroundUNormalFloorFrame(pack,age){
  if(!verified.has(pack)||!Number.isSafeInteger(age)||age<0||age>=pack.manifest.removeAtAnimateCallback)return null;
  const frame=Math.max(1,age),m=pack.manifest;
  return Object.freeze({image:pack.image,cell:m.cells[m.frameCells[frame-1]],frame,
    symbol:m.symbol,blendMode:"normal",smoothing:false});
}
