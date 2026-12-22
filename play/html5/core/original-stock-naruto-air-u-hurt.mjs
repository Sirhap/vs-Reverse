import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

const ROOT=new URL("../original-assets/stock-naruto-air-u-hurt/",import.meta.url);
const SOURCE="73028bffff2e9c13be50da985ee7372e060f0343903356984891b35409bb79ad";
const PIN="405e2f8dd87b83092ce20a13d74822fcccb953dc69b3dd023c71f1e61934c3c7";
const PNG="12846652b41f0059df185db09802a3063cf2c335d4e195032906367791cd18b7";
const FRAMES=Object.freeze([1033,1051,1052,1070,1079,1080,1081,1082,1083,1084,1085]);
const admitted=new WeakSet();
export const isVerifiedOriginalStockNarutoAirUHurt=pack=>admitted.has(pack);

export async function loadOriginalStockNarutoAirUHurt({signal}={}){
  if(signal?.aborted||ROOT.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||
     typeof globalThis.createImageBitmap!=="function")return null;
  let image;
  try{
    const bytes=await readWinnerAssetBytes(new URL("manifest.json",ROOT),"application/json",12288,{signal});
    if(await winnerDigest(bytes)!==PIN)return null;
    const {asset,layout,source}=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
    if(asset.path!=="stock-naruto-air-u-hurt/naruto.png"||asset.sha256!==PNG||asset.width!==101||
       asset.height!==454||source.sha256!==SOURCE||source.actorId!==737||source.outerFrame!==2||
       !Array.isArray(layout.heavyDown)||layout.heavyDown.length!==FRAMES.length)return null;
    const cells=new Map();
    for(const [i,row] of layout.heavyDown.entries()){
      if(row.frame!==FRAMES[i]||![row.x,row.y,row.height].every(Number.isFinite)||
         ![row.sx,row.sy,row.sw,row.sh].every(Number.isSafeInteger)||row.sx<0||row.sy<0||row.sw<1||
         row.sh<1||row.width!==row.sw||row.height!==row.sh*(65582/65536)||
         row.sx+row.sw>asset.width||row.sy+row.sh>asset.height)return null;
      cells.set(row.frame,Object.freeze({...row}));
    }
    const pixels=await readWinnerAssetBytes(new URL("naruto.png",ROOT),"image/png",8192,{signal});
    if(await winnerDigest(pixels)!==PNG)return null;
    image=await createImageBitmap(new Blob([pixels],{type:"image/png"}));
    if(signal?.aborted||image.width!==asset.width||image.height!==asset.height){image.close();return null;}
    let disposed=false;
    const owned=Object.freeze({image,manifest:PIN,find:frame=>disposed?undefined:cells.get(frame),
      dispose(){if(!disposed){disposed=true;admitted.delete(owned);image.close();}}});
    admitted.add(owned);
    return owned;
  }catch{image?.close();return null;}
}
