import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-rukia-shikai-throws/",import.meta.url),owned=new WeakSet();
export async function loadOriginalStockRukiaShikaiThrows({signal}={}){
 let art;
 const read=async(file,mime,size,pin)=>{const b=await readWinnerAssetBytes(new URL(file,base),mime,size,{signal});if(await winnerDigest(b)!==pin||signal?.aborted)throw Error("Original transformed throws pin");return b;};
 try{
  const raw=await read("manifest.json","application/json",12000,"4008feadf6646e37d95ffd6d6db5138e3e2ec942328ba01811b1b0c2014c7c9e"),m=JSON.parse(new TextDecoder().decode(raw));
  if(m.actor!==952||m.cells.length!==16||m.hits.length!==5)throw Error("Original transformed throws media");
  const [w,h,pin]=m.sheet,png=await read("throws.png","image/png",1000000,pin);art=await createImageBitmap(new Blob([png],{type:"image/png"}));
  if(art.width!==w||art.height!==h||signal?.aborted)throw Error("Original transformed throws art");
  const c=m.cells.map(([shape,sx,sy,sw,sh,x,y])=>Object.freeze({shape,sx,sy,sw,sh,x,y,width:sw,height:sh}));
  const pack=Object.freeze({image:art,find(f){return owned.has(pack)?c[m.rows[f]]??null:null;},dispose(){if(owned.delete(pack))art.close();}});
  owned.add(pack);return pack;
 }catch{art?.close();return null;}
}
