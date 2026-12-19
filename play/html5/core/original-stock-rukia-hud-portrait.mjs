import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

const ROOT=new URL("../original-assets/stock-rukia-hud-portrait/",import.meta.url);
const PIN="b28021eadbfc70a5e92363d1b21f59db0d2c23c47bb2aaa73a5971a06ab8b47d";
const PNG="5111093e2553cc32d62affcc66b831eb07f1a6d482010b7be47342b355896c62";
const admitted=new WeakSet();
export const isVerifiedOriginalStockRukiaHudPortrait=pack=>admitted.has(pack);

export async function loadOriginalStockRukiaHudPortrait(){
  if(ROOT.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||
     typeof globalThis.createImageBitmap!=="function")return null;
  let image;
  try{
    const bytes=await readWinnerAssetBytes(new URL("manifest.json",ROOT),"application/json",4096);
    if(await winnerDigest(bytes)!==PIN)return null;
    const {schema,source,asset,hud}=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
    if(schema!=="bvn33-rukia-gigai-fight-portrait/v1"||source.fighterId!=="rukia"||
       source.actorId!==499||source.startFrame!==1||source.comicType!==0||
       asset.member!=="assets/face/rukia_m.png"||asset.file!=="portrait-rukia.png"||
       asset.width!==102||asset.height!==64||asset.origin.x!==0||asset.origin.y!==0||
       asset.byteLength!==2498||asset.sha256!==PNG||hud.maskSymbol!==113)return null;
    const pixels=await readWinnerAssetBytes(new URL("portrait-rukia.png",ROOT),"image/png",4096);
    if(pixels.length!==asset.byteLength||await winnerDigest(pixels)!==PNG)return null;
    image=await createImageBitmap(new Blob([pixels],{type:"image/png"}));
    if(image.width!==102||image.height!==64){image.close();return null;}
    const owned=Object.freeze({image,manifest:PIN,dispose(){if(admitted.delete(owned))image.close();}});
    admitted.add(owned);
    return owned;
  }catch{image?.close();return null;}
}
