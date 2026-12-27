// Verified original #548 defence poses, not a reused alternate character.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const live=new WeakSet(),root=new URL("../assets/stock-sasuke-guard/",import.meta.url),freeze=Object.freeze;
export const isOriginalStockSasukeGuard=p=>live.has(p);
export async function loadOriginalStockSasukeGuard({signal}={}){
 let image;
 const read=async(path,type,max,sha)=>{const b=await readWinnerAssetBytes(new URL(path,root),type,max,{signal});if(await winnerDigest(b)!==sha)throw Error("Original Sasuke guard digest");return b;};
 try{
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",4096,"6612b3b315c962bb564ecb4e641c38190695a94787b8ab6198c34e7eef9b8cc1")));
  const a=m.atlas;image=await createImageBitmap(new Blob([await read(a.path,"image/png",4096,a.sha256)],{type:"image/png"}));
  if(image.width!==47||image.height!==115||signal?.aborted)throw Error("Original Sasuke guard atlas");
  const supported=f=>live.has(pack)&&Number.isInteger(f)&&f>=780&&f<=797;
  const pack=freeze({draw(ctx,f,x,y,d){
   if(!supported(f)||![x,y].every(Number.isFinite)||![1,-1].includes(d))return false;
   const c=m.cells[m.frames[f-780]];ctx.save();try{ctx.translate(x,y);ctx.scale(d,1);ctx.drawImage(image,...c.crop,c.x,c.y,c.width,c.height);}finally{ctx.restore();}return true;
  },body:(f)=>supported(f)?freeze({x:(-11-216)/20,y:(-454+65582/65536*-638)/20,width:1319*21529/65536/20,height:810*89026*65582/65536**2/20}):null,
  dispose(){if(live.delete(pack))image.close();}});
  live.add(pack);return pack;
 }catch{image?.close();return null;}
}
