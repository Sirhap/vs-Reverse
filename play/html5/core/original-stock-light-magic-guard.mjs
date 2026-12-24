// Original effect.swf XG_mffy #678 light magic guard. The existing common
// snd_def #14 belongs to the actor's verified guard pack, not a duplicate.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const root=new URL("../assets/stock-light-magic-guard/",import.meta.url),f=Object.freeze,owned=new WeakSet();
const pin="b19d7f846386eb581b0b8badaa98ff6c31241596a89f2ddf796dbee0f9da6124";
const source="4aadb18ae015df5907876504f6b61c108ea8c401c1c4fb48b3ebe813ba05a2cc";
const artPin="fd7922c0878235f6ebcff9bc3f56ab2291c6e46dc58b4c89ef43c0277000d81e";
export const isOriginalStockLightMagicGuard=p=>owned.has(p);
export async function loadOriginalStockLightMagicGuard({signal}={}){
 let image=null;
 try{
  const manifest=await readWinnerAssetBytes(new URL("manifest.json",root),"application/json",2524,{signal});
  if(await winnerDigest(manifest)!==pin)return null;
  const d=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(manifest)),a=d.art;
  if(d.schema!=="bvn33-stock-light-magic-guard/v1"||d.sourceSha256!==source||d.symbol!==678||d.sound!==14||d.sourceFrames!==11||d.removeBefore!==11||a.file!=="magic.png"||a.sha256!==artPin||a.byteLength!==34249||a.width!==90||a.height!==594||a.cells.length!==7||a.cells.some((c,i)=>c.sourceFrame!==[1,2,3,4,5,7,9][i]||c.shapeId!==[665,667,669,671,673,675,677][i]))return null;
  const png=await readWinnerAssetBytes(new URL(a.file,root),"image/png",a.byteLength,{signal});
  if(png.length!==a.byteLength||await winnerDigest(png)!==artPin||signal?.aborted)return null;
  image=await createImageBitmap(new Blob([png],{type:"image/png"}));
  if(image.width!==90||image.height!==594||signal?.aborted)throw Error("original light magic atlas");
  const cells=f(a.cells.map(c=>f({...c}))),frames=f([0,1,2,3,4,4,5,5,6,6].map(i=>cells[i]));
  const pack=f({image,read(age){if(!owned.has(pack)||!Number.isInteger(age)||age<0||age>10)return null;const cell=frames[Math.max(1,age)-1];return f({image,cell});},dispose(){if(owned.delete(pack))image.close();}});
  owned.add(pack);return pack;
 }catch{image?.close();return null;}
}
