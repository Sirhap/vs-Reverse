import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-rukia-shikai-down-j/",import.meta.url),owned=new WeakSet();
export async function loadOriginalStockRukiaShikaiDownJ({signal}={}){
 const images=[];
 const read=async(file,mime,size,pin)=>{const b=await readWinnerAssetBytes(new URL(file,base),mime,size,{signal});
  if(await winnerDigest(b)!==pin||signal?.aborted)throw Error("Original down J pin");return b;};
 const picture=async(file,[w,h,pin])=>{const bytes=await read(file,"image/png",500000,pin),im=await createImageBitmap(new Blob([bytes],{type:"image/png"}));
  images.push(im);if(im.width!==w||im.height!==h)throw Error("Original down J sheet geometry");return im;};
 try{
  const raw=await read("manifest.json","application/json",10000,"48504ba42ab2d9b93415742701f6f7907a035e6971922b532396cd5f5370c167"),m=JSON.parse(new TextDecoder().decode(raw));
  if(m.actor!==952||m.child!==650||m.blend!=="lighten"||m.light.cells.length!==8)throw Error("Original #650 light effect");
  const [art,light]=await Promise.all([picture("down-j.png",m.art.sheet),picture("light.png",m.light.sheet)]);
  const cells=p=>p.cells.map(([shape,sx,sy,sw,sh,x,y])=>Object.freeze({shape,sx,sy,sw,sh,x,y,width:sw,height:sh}));
  const a=cells(m.art),b=cells(m.light),pack=Object.freeze({image:art,light,operation:"lighten",find(f){return owned.has(pack)?a[m.art.rows[f]]??null:null;},
   lightCell(f){if(!owned.has(pack))return null;const cell=b[m.light.rows[f]];return cell?Object.freeze({cell,child:m.childFrames[f]}):null;},
   dispose(){if(owned.delete(pack))images.forEach(im=>im.close());}});
  owned.add(pack);return pack;
 }catch{images.forEach(im=>im.close());return null;}
}
