// #499's own ground shunpo, not its S+J art or the shared ground-dash effect.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-rukia-dash/",import.meta.url),owners=new WeakSet();
export const isOriginalStockRukiaDash=p=>owners.has(p);
export async function loadOriginalStockRukiaDash({signal}={}){
  if(signal?.aborted||base.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.createImageBitmap)return null;
  const images=[];
  try{
    const read=async(file,mime,max,sha)=>{
      const data=await readWinnerAssetBytes(new URL(file,base),mime,max,{signal});
      if(await winnerDigest(data)!==sha)throw Error("Unexpected source shunpo media");return data;
    };
    const bytes=await read("manifest.json","application/json",3000,"c9a8663b4dc8cc4fe6687aff61c7412c321cf40287a7f4f768520092c0cb3f8a");
    const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
    if(m.schema!=="bvn33-gigai-dash/v1"||m.actor!==499||m.outerFrame!==2||m.first!==28||m.last!==42||
       m.idleCallback!==43||m.frames.length!==15||m.cells.length!==4)throw Error("Unrecognized shunpo timeline");
    for(const name of ["rukia.png","shadow.png"]){
      const bitmap=await createImageBitmap(new Blob([await read(name,"image/png",25000,m.files[name])],{type:"image/png"}));
      images.push(bitmap);if(bitmap.width!==62||bitmap.height!==193)throw Error("Unexpected shunpo sheet");
    }
    if(signal?.aborted)throw Error("Aborted");
    const cells=m.cells.map(({sx,sy,sw,sh,x,y})=>Object.freeze({sx,sy,sw,sh,x,y,width:sw,height:sh}));
    const pack=Object.freeze({image:images[0],shadowImage:images[1],
      find:f=>owners.has(pack)&&Number.isInteger(f)&&f>=28&&f<=42?cells[m.frames[f-28]]:null,
      dispose(){if(owners.delete(pack))images.forEach(im=>im.close());}});
    owners.add(pack);return pack;
  }catch{images.forEach(im=>im.close());return null;}
}
