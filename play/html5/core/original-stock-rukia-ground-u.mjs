import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

const ROOT=new URL("../original-assets/stock-rukia-ground-u/",import.meta.url);
const SOURCE="2989b595111317dbbb08d9e7c587f9950f6d6a87be6988ca0ea6158fd39fcd0a";
const PIN="a688d5656104dfa9038bb19d3a28acea27bab4809a6fa8c9bd64ad828f309929";
const PNG="f568c2de113ea8f9427e3b6a459390672ff6796324cdecc57a8f6f7881306262";
const admitted=new WeakSet();
export const isVerifiedOriginalStockRukiaGroundU=pack=>admitted.has(pack);

export async function loadOriginalStockRukiaGroundU(){
  if(ROOT.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||
     typeof globalThis.createImageBitmap!=="function")return null;
  let image;
  try{
    const bytes=await readWinnerAssetBytes(new URL("manifest.json",ROOT),"application/json",32768);
    if(await winnerDigest(bytes)!==PIN)return null;
    const {asset,layout,source}=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
    if(asset.path!=="stock-rukia-ground-u/rukia.png"||asset.sha256!==PNG||asset.width!==308||asset.height!==785||
       source.sha256!==SOURCE||source.actorId!==499||source.outerFrame!==2||
       source.paintStart!==337||source.paintEnd!==367||source.idleCallbackFrame!==368||
       !Array.isArray(layout.groundSkill)||layout.groundSkill.length!==31)return null;
    const frames=new Map();
    for(const [i,row] of layout.groundSkill.entries()){
      if(row.frame!==337+i||row.child!==0||![row.x,row.y,row.width,row.height].every(Number.isFinite)||
         row.width!==row.sw||row.height!==row.sh||row.sw<1||row.sh<1||
         ![row.sx,row.sy,row.sw,row.sh].every(Number.isSafeInteger)||
         row.sx<0||row.sy<0||row.sx+row.sw>asset.width||row.sy+row.sh>asset.height)return null;
      frames.set(row.frame,Object.freeze({...row}));
    }
    const pixels=await readWinnerAssetBytes(new URL("rukia.png",ROOT),"image/png",131072);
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
