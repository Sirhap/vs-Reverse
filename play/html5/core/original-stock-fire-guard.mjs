import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-fire-guard/",import.meta.url),own=new WeakSet();
export const isOriginalFireGuard=p=>own.has(p);
export async function loadOriginalFireGuard({signal}={}){
 let image;
 const read=async(file,mime,max,pin)=>{
  const bytes=await readWinnerAssetBytes(new URL(file,base),mime,max,{signal});
  if(await winnerDigest(bytes)!==pin||signal?.aborted)throw Error("Original fire guard pin");return bytes;
 };
 try{
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",4096,"dec5c2a074f02674644c80a2f29e7da4506a965a783ec61a9510d1d4a594227d")));
  if(m.schema!=="bvn33-fire-guard/v1"||m.source!=="4aadb18ae015df5907876504f6b61c108ea8c401c1c4fb48b3ebe813ba05a2cc"||m.effects[802].frames.join()!=="0,0,1,2,2,3,3,4,4,5,5,6,6,7")throw Error("Original Type7 guard timeline");
  image=await createImageBitmap(new Blob([await read("guard.png","image/png",1000000,m.art.sha256)],{type:"image/png"}));signal?.throwIfAborted();
  if(image.width!==939||image.height!==423)throw Error("Original guard extent");
  const p=Object.freeze({read(age){
    if(!own.has(p)||!Number.isInteger(age)||age<0||age>=14)return null;
    const cell=m.cells[m.effects[802].frames[Math.max(1,age)-1]];
    return {image,cell:Object.freeze({...cell}),symbol:802,blendMode:"add"};
   },dispose(){if(own.delete(p))image.close();}});own.add(p);return p;
 }catch{image?.close();return null;}
}
