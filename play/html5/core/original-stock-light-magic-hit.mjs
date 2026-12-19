import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../original-assets/stock-light-magic-hit-effects/",import.meta.url);
const PIN="92f5d13bbc86217759da9d096572d70d7cc12a206749e87168bd81f091374055";
export async function loadOriginalStockLightMagicHit(){
  if(base.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle)return null;
  let image;
  try {
    const raw=await readWinnerAssetBytes(new URL("manifest.json",base),"application/json",36000);
    if(await winnerDigest(raw)!==PIN)return null;
    const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw));
    const v=m.lightMagicContact,a=v.art;
    if(v.symbolId!==690||a.width!==59||a.height!==185||a.cells.length!==5)return null;
    const bytes=await readWinnerAssetBytes(new URL("light-magic-hit.png",base),"image/png",400000);
    if(await winnerDigest(bytes)!==a.sha256)return null;
    image=await createImageBitmap(new Blob([bytes],{type:"image/png"}));
    if(image.width!==a.width||image.height!==a.height){image.close();return null;}
    return Object.freeze({image,manifest:PIN,frames:Object.freeze(v.cachedCells.slice(0,10).map(i=>Object.freeze({...a.cells[i]}))),
      dispose(){image.close();}});
  }catch{image?.close();return null;}
}
