// Signed detached #401, its anchor is independent of the caster after issuance.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const owners=new WeakSet(),base=new URL("../assets/stock-sasuke-super-huo/",import.meta.url),F=Object.freeze;
export const isOriginalSasukeSuperHuo=p=>owners.has(p);
export async function loadOriginalSasukeSuperHuo({signal}={}){
 let image;
 const read=async(path,mime,max,sha)=>{const b=await readWinnerAssetBytes(new URL(path,base),mime,max,{signal});if(await winnerDigest(b)!==sha)throw Error("Sasuke huo digest");return b;};
 try{
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",8192,"33f13dbb260ab99fa4af92ae3e4c722dfc98c8c3e5ea2882a2362cd91837d329")));
  const q=m.atlas,png=await read(q.path,"image/png",250000,q.sha256);image=await createImageBitmap(new Blob([png],{type:"image/png"}));
  if(image.width!==197||image.height!==1590||signal?.aborted)throw Error("Sasuke huo dimensions");
  const valid=(f,x,y,d)=>owners.has(pack)&&Number.isInteger(f)&&f>=1&&f<=35&&[x,y].every(Number.isFinite)&&[1,-1].includes(d);
  const pack=F({
   draw(ctx,f,x,y,d){if(!valid(f,x,y,d)||!m.frames[f-1])return false;const c=m.cells[m.frames[f-1]],[a,b,cx,e,tx,ty]=m.matrix;
    ctx.save();try{ctx.translate(x,y);ctx.scale(d,1);ctx.transform(a/65536,b/65536,cx/65536,e/65536,tx/20,ty/20);ctx.drawImage(image,...c.crop,c.x,c.y,c.width,c.height);}finally{ctx.restore();}return true;},
   area(f,x,y,d){if(!valid(f,x,y,d)||f<3||f>8)return null;const [a,,,e,tx,ty]=m.marker,w=a*1319/65536/20;return F({x:x+(d===1?tx/20:-tx/20-w),y:y+ty/20,width:w,height:e*810/65536/20});},
   dispose(){if(owners.delete(pack))image.close();}});owners.add(pack);return pack;
 }catch{image?.close();return null;}
}
