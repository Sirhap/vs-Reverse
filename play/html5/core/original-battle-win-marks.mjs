import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

// Private atlas from all 22 FFDec source frames, with full RGBA retained.
const url=new URL("../original-assets/battle-win-marks/sprite-123.png",import.meta.url);
const pin="2451fdf084c6119a536539665baa0fa0cd01a54996c7a05777d81c3275d0ac84";
const verified=new WeakMap();

export async function loadOriginalBattleWinMarks(){
  if(url.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle)return null;
  let image;
  try{
    const bytes=await readWinnerAssetBytes(url,"image/png",32768);
    if(await winnerDigest(bytes)!==pin)return null;
    image=await createImageBitmap(new Blob([bytes],{type:"image/png"}));
    if(image.width!==341||image.height!==64)throw new Error("win mark atlas bounds");
    const pack=Object.freeze({dispose(){if(verified.delete(pack))image.close();}});
    verified.set(pack,image);
    return pack;
  }catch{
    image?.close();
    return null;
  }
}

export function createOriginalBattleWinMarkPainter(ctx,pack){
  const image=verified.get(pack);
  if(!image)throw new TypeError("Original win mark atlas not verified");
  return marks=>Object.freeze(marks.map(m=>{
    const sx=(m.frame-m.start)*31,sy=m.start===10?0:32;
    ctx.drawImage(image,sx,sy,31,32,m.x,m.y,31,32);
    return Object.freeze({seat:m.seat,win:m.win,frame:m.frame,sx,sy,x:m.x,y:m.y});
  }));
}
