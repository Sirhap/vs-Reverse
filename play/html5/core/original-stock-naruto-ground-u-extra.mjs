import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

const ROOT=new URL("../original-assets/stock-naruto-ground-u-extra/",import.meta.url);
const SOURCE="73028bffff2e9c13be50da985ee7372e060f0343903356984891b35409bb79ad";
const PIN="ca293734099287e58a97f725857950f7f6448a3d7167485a2335ba8d3fe0662f";
const PNG="4d999b9ef05d82f99268a6442a38104a0e4e13c6204c0c257cc4338723c81fcc";
const KEY=(f,c)=>f*16+c;
const ROWS=11;
const admitted=new WeakSet();
export const isVerifiedOriginalStockNarutoGroundUExtra=pack=>admitted.has(pack);

export async function loadOriginalStockNarutoGroundUExtra({signal}={}){
  if(signal?.aborted||ROOT.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||
     typeof globalThis.createImageBitmap!=="function")return null;
  let image;
  try{
    const bytes=await readWinnerAssetBytes(new URL("manifest.json",ROOT),"application/json",12288,{signal});
    if(await winnerDigest(bytes)!==PIN)return null;
    const {asset,layout,source}=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
    if(asset.path!=="stock-naruto-ground-u-extra/naruto.png"||asset.sha256!==PNG||asset.width!==101||
       asset.height!==433||source.sha256!==SOURCE||source.actorId!==737||source.outerFrame!==2||
       source.flyChildId!==592||source.flyChildFrames!==10||
       !Array.isArray(layout.flyExtra)||layout.flyExtra.length!==ROWS)return null;
    const cells=new Map();
    for(const [i,row] of layout.flyExtra.entries()){
      if(row.frame!==(i<10?1046:1061)||row.child!==(i<10?i+1:0)||![row.x,row.y,row.height].every(Number.isFinite)||
         ![row.sx,row.sy,row.sw,row.sh].every(Number.isSafeInteger)||row.sx<0||row.sy<0||row.sw<1||
         row.sh<1||row.width!==row.sw||row.height!==row.sh*(65582/65536)||
         row.sx+row.sw>asset.width||row.sy+row.sh>asset.height)return null;
      cells.set(KEY(row.frame,row.child),Object.freeze({...row}));
    }
    const pixels=await readWinnerAssetBytes(new URL("naruto.png",ROOT),"image/png",8192,{signal});
    if(await winnerDigest(pixels)!==PNG)return null;
    image=await createImageBitmap(new Blob([pixels],{type:"image/png"}));
    if(signal?.aborted||image.width!==asset.width||image.height!==asset.height){image.close();return null;}
    let disposed=false;
    const owned=Object.freeze({image,manifest:PIN,find(frame,childFrame=0){
      if(disposed||!Number.isSafeInteger(frame)||!Number.isSafeInteger(childFrame)||
         (frame===1046?childFrame<1||childFrame>10:frame!==1061||childFrame!==0))return undefined;
      return cells.get(KEY(frame,childFrame));
    },
      dispose(){if(!disposed){disposed=true;admitted.delete(owned);image.close();}}});
    admitted.add(owned);
    return owned;
  }catch{image?.close();return null;}
}
