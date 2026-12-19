import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

const ROOT=new URL("../original-assets/stock-rukia-air-u/",import.meta.url);
const SOURCE="2989b595111317dbbb08d9e7c587f9950f6d6a87be6988ca0ea6158fd39fcd0a";
const PIN="64102b021fb3b8e01e46ce9a0f0288c465543982b785f640c849c8d75ae276bc";
const PNG="1c5f588a4d9e78ddd5e817dcd4df3cbf425f596069c523e6bc46e4527d7921ca";
const admitted=new WeakSet();
export const isVerifiedOriginalStockRukiaAirU=pack=>admitted.has(pack);

export async function loadOriginalStockRukiaAirU(){
  if(ROOT.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||
     typeof globalThis.createImageBitmap!=="function")return null;
  let image;
  try{
    const bytes=await readWinnerAssetBytes(new URL("manifest.json",ROOT),"application/json",16384);
    if(await winnerDigest(bytes)!==PIN)return null;
    const {asset,layout,source}=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
    if(asset.path!=="stock-rukia-air-u/rukia.png"||asset.sha256!==PNG||asset.width!==179||asset.height!==2385||
       source.sha256!==SOURCE||source.actorId!==499||source.outerFrame!==2||
       source.paintStart!==111||source.paintEnd!==132||source.idleCallbackFrame!==133||
       !Array.isArray(layout.airSkill)||layout.airSkill.length!==22)return null;
    const frames=new Map();
    for(const [i,row] of layout.airSkill.entries()){
      if(row.frame!==111+i||row.child!==0||row.x!==-36.6||row.y!==-51.7||
         row.sw!==177||row.sh!==148||row.width!==177||row.height!==148||
         !Number.isSafeInteger(row.sx)||!Number.isSafeInteger(row.sy)||
         row.sx<0||row.sy<0||row.sx+row.sw>asset.width||row.sy+row.sh>asset.height)return null;
      frames.set(row.frame,Object.freeze({...row}));
    }
    const pixels=await readWinnerAssetBytes(new URL("rukia.png",ROOT),"image/png",32768);
    if(await winnerDigest(pixels)!==PNG)return null;
    image=await createImageBitmap(new Blob([pixels],{type:"image/png"}));
    if(image.width!==asset.width||image.height!==asset.height){image.close();return null;}
    let disposed=false;
    const owned=Object.freeze({image,manifest:PIN,find:frame=>disposed?undefined:frames.get(frame),
      dispose(){if(!disposed){disposed=true;admitted.delete(owned);image.close();}}});
    admitted.add(owned);
    return owned;
  }catch{image?.close();return null;}
}
