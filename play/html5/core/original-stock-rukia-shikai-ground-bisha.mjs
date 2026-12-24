import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-rukia-shikai-ground-bisha/",import.meta.url),owned=new WeakSet();
export async function loadOriginalStockRukiaShikaiGroundBisha({signal}={}){
 let art;
 const read=async(file,mime,size,pin)=>{const b=await readWinnerAssetBytes(new URL(file,base),mime,size,{signal});if(await winnerDigest(b)!==pin||signal?.aborted)throw Error("Original transformed bisha pin");return b;};
 try{
  const raw=await read("manifest.json","application/json",12000,"6e219208303c4248bb30f3994efc2a3c89f399e6a81169e2701c49fe08931630"),m=JSON.parse(new TextDecoder().decode(raw));
  if(m.actor!==952||m.face!==3||m.cells.length!==15||m.absentBody.join("/")!=="596/644")throw Error("Original transformed bisha media");
  const [w,h,pin]=m.sheet,png=await read("ground-bisha.png","image/png",1000000,pin);art=await createImageBitmap(new Blob([png],{type:"image/png"}));
  if(art.width!==w||art.height!==h||signal?.aborted)throw Error("Original transformed bisha art");
  const c=m.cells.map(([shape,sx,sy,sw,sh,x,y])=>Object.freeze({shape,sx,sy,sw,sh,x,y,width:sw,height:sh}));
  const pack=Object.freeze({image:art,find(f){return owned.has(pack)?c[m.rows[f]]??null:null;},dispose(){if(owned.delete(pack))art.close();}});
  owned.add(pack);return pack;
 }catch{art?.close();return null;}
}
