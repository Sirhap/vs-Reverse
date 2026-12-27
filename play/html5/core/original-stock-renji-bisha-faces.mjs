// Native #696 BitmapData: ordinary/down burst use #4, upward #3, super #2.
// This lease is art only, not proof that the corresponding move may begin.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const url=new URL("../assets/stock-renji-bisha-faces/",import.meta.url),pin="a78636dd66c3c50a2a42b7a87176d8c05f9694f8167e7b546e0bac3d0cfb7789";
const owned=new WeakSet(),link=Object.freeze({bsface1:4,bsface2:3,bsface3:2});
export const isOriginalRenjiBishaFace=p=>owned.has(p);
export async function loadOriginalRenjiBishaFace({name,signal}={}){
 if(!Object.hasOwn(link,name)||url.origin!==globalThis.location?.origin||signal?.aborted)return null;let image;
 async function bytes(path,mime,size,digest){const b=await readWinnerAssetBytes(new URL(path,url),mime,size,{signal});if(b.length!==size||await winnerDigest(b)!==digest)throw Error("Original Renji cut-in identity");return b;}
 try{
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",751,pin))),f=m.faces[name];
  if(m.actor!==696||f.id!==link[name])return null;
  image=await createImageBitmap(new Blob([await bytes(name+".png","image/png",f.bytes,f.sha256)],{type:"image/png"}));
  if(image.width!==169||image.height!==120||signal?.aborted)throw Error("Original Renji face size");
  const pack=Object.freeze({name,face:image,symbol:f.id,dispose(){if(owned.delete(pack))image.close();}});owned.add(pack);return pack;
 }catch{image?.close();return null;}
}
