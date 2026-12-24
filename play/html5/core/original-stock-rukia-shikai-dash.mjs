import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-rukia-shikai-dash/",import.meta.url),owned=new WeakSet();
export async function loadOriginalStockRukiaShikaiDash({signal}={}){
 const images=[];
 const read=async(file,mime,max,pin)=>{const b=await readWinnerAssetBytes(new URL(file,base),mime,max,{signal});if(await winnerDigest(b)!==pin||signal?.aborted)throw Error("Original transformed dash pin");return b;};
 async function picture(file,p){const [w,h,pin]=p.sheet,b=await read(file,"image/png",70000,pin),im=await createImageBitmap(new Blob([b],{type:"image/png"}));images.push(im);if(im.width!==w||im.height!==h)throw Error("Original transformed dash geometry");return im;}
 try{
  const raw=await read("manifest.json","application/json",8000,"0c6351e66b6584e286b95fec46f7dec0a4999d83d2c7dfbf1f13523c01b8ea18"),m=JSON.parse(new TextDecoder().decode(raw));
  if(m.actor!==952||m.start!==33||m.launch!==34||m.brake!==45||m.idle!==48)throw Error("Original transformed dash timeline");
  const [art,shadow]=await Promise.all([picture("dash.png",m.art),picture("shadow.png",m.shadow)]);
  const cells=p=>p.cells.map(([shape,sx,sy,sw,sh,x,y])=>Object.freeze({shape,sx,sy,sw,sh,x,y,width:sw,height:sh})),a=cells(m.art),b=cells(m.shadow);
  const pack=Object.freeze({image:art,shadow,find(f){return owned.has(pack)?a[m.art.rows[f]]??null:null;},shadowCell(f){return owned.has(pack)?b[m.shadow.rows[f]]??null:null;},dispose(){if(owned.delete(pack))images.forEach(im=>im.close());}});
  owned.add(pack);return pack;
 }catch{images.forEach(im=>im.close());return null;}
}
