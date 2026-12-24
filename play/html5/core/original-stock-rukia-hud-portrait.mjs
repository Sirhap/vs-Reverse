import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

const ROOT=new URL("../assets/stock-rukia-hud-portrait/",import.meta.url);
const profiles=Object.freeze({
  rukia:Object.freeze({manifest:"manifest.json",pin:"b28021eadbfc70a5e92363d1b21f59db0d2c23c47bb2aaa73a5971a06ab8b47d",schema:"bvn33-rukia-gigai-fight-portrait/v1",symbol:499,startFrame:1,
    member:"assets/face/rukia_m.png",file:"portrait-rukia.png",bytes:2498,png:"5111093e2553cc32d62affcc66b831eb07f1a6d482010b7be47342b355896c62"}),
  rukia_shijie:Object.freeze({manifest:"manifest-shijie.json",pin:"6779eb854ec4c7fc4f374d3ca464a6a24b8b9a577239cc639416340af04e96ad",schema:"bvn33-rukia-shijie-fight-portrait/v1",symbol:952,startFrame:2,
    member:"assets/face/rukia_sj_m.png",file:"portrait-rukia-shijie.png",bytes:2691,png:"f808f37738c14b4a6ca537f577afc9e9d4cab1e0ad17f2290d73dccb5a5d56fc"}),
});
const admitted=new WeakSet();
export const isVerifiedOriginalStockRukiaHudPortrait=(pack,id)=>admitted.has(pack)&&(id===undefined||pack.fighterId===id);

export async function loadOriginalStockRukiaHudPortrait(id="rukia"){
  const p=profiles[id];
  if(!p||ROOT.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||
     typeof globalThis.createImageBitmap!=="function")return null;
  let image;
  try{
    const bytes=await readWinnerAssetBytes(new URL(p.manifest,ROOT),"application/json",4096);
    if(await winnerDigest(bytes)!==p.pin)return null;
    const {schema,source,asset,hud}=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
    if(schema!==p.schema||source.fighterId!==id||
       source.actorId!==p.symbol||source.startFrame!==p.startFrame||source.comicType!==0||
       id==="rukia_shijie"&&source.outerFrame!==3||
       asset.member!==p.member||asset.file!==p.file||
       asset.width!==102||asset.height!==64||asset.origin.x!==0||asset.origin.y!==0||
       asset.byteLength!==p.bytes||asset.sha256!==p.png||hud.maskSymbol!==113)return null;
    const pixels=await readWinnerAssetBytes(new URL(p.file,ROOT),"image/png",4096);
    if(pixels.length!==asset.byteLength||await winnerDigest(pixels)!==p.png)return null;
    image=await createImageBitmap(new Blob([pixels],{type:"image/png"}));
    if(image.width!==102||image.height!==64){image.close();return null;}
    const owned=Object.freeze({image,manifest:p.pin,fighterId:id,actorSymbol:p.symbol,startFrame:p.startFrame,dispose(){if(admitted.delete(owned))image.close();}});
    admitted.add(owned);
    return owned;
  }catch{image?.close();return null;}
}
