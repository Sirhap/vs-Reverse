import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-rukia-shikai-guard/",import.meta.url),owned=new WeakSet();
export async function loadOriginalStockRukiaShikaiGuard({signal}={}){
 let art;
 const read=async(file,mime,size,pin)=>{const b=await readWinnerAssetBytes(new URL(file,base),mime,size,{signal});if(await winnerDigest(b)!==pin||signal?.aborted)throw Error("Original transformed guard pin");return b;};
 try{
  const raw=await read("manifest.json","application/json",12000,"6dc1a84d55b6797adc7a3d5d19dfd7934b3fa9776a1ab5da4c2a8836ec3bfd9b"),m=JSON.parse(new TextDecoder().decode(raw));
  if(m.actor!==952||m.start!==926||m.hold!==929||m.recovery!==932||m.cells.length!==2)throw Error("Original transformed guard media");
  const [w,h,pin]=m.sheet,png=await read("guard.png","image/png",1000000,pin);art=await createImageBitmap(new Blob([png],{type:"image/png"}));
  if(art.width!==w||art.height!==h||signal?.aborted)throw Error("Original transformed guard art");
  const c=m.cells.map(([shape,sx,sy,sw,sh,x,y])=>Object.freeze({shape,sx,sy,sw,sh,x,y,width:sw,height:sh}));
  const pack=Object.freeze({image:art,find(f){return owned.has(pack)?c[m.rows[f]]??null:null;},dispose(){if(owned.delete(pack))art.close();}});
  owned.add(pack);return pack;
 }catch{art?.close();return null;}
}
