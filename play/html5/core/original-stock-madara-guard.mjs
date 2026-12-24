// Ordinary #906 F917–934. Source base actor + shield + flame are separate
// layers; both authored energy layers use SWF screen blend, and flame leaves
// carry the original sRGB ColorMatrixFilter baked before world compositing.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const own=new WeakSet(),pin="20d0f58253d443fcc7f4aaba65d1b088de41526d0f2e6fdff4004e7fbe67ad53";
const source="7f0d543386657aa5a36939b13f06b7e80fc213998994a5d74f641fc1b14dad4d";
const transform=(ctx,[a,b,c,d,x,y])=>ctx.transform(a/65536,b/65536,c/65536,d/65536,x/20,y/20);
const point=([a,b,c,d,x,y],u,v)=>[(a*u+c*v)/65536+x/20,(b*u+d*v)/65536+y/20];
const valid=(x,y,facing)=>Number.isFinite(x)&&Number.isFinite(y)&&[1,-1].includes(facing);
export const isOriginalMadaraGuard=p=>own.has(p);
export async function loadOriginalMadaraGuard({signal}={}){
 const base=new URL("../assets/stock-madara-guard/",import.meta.url);let im;
 const read=async(path,mime,limit,digest)=>{
  const data=await readWinnerAssetBytes(new URL(path,base),mime,limit,{signal});
  if(await winnerDigest(data)!==digest)throw Error("Madara guard source pin");return data;
 };
 try{
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",16000,pin)));
  if(m.actor!==906||m.schema!=="madara-guard/v1"||m.source!==source||m.outer.join()!=="52429,0,0,51922,-13,-344")throw Error("Madara guard identity");
  const b=await read(m.atlas.path,"image/png",900000,m.atlas.sha256);im=await createImageBitmap(new Blob([b],{type:"image/png"}));
  if(signal?.aborted||im.width!==m.atlas.width||im.height!==m.atlas.height)throw Error("Madara guard atlas");
  const row=f=>Number.isInteger(f)&&Object.hasOwn(m.rows,f)?m.rows[f]:null;
  const pack=Object.freeze({
   bodyArea(f,x,y,facing){
    if(!own.has(pack)||!row(f)||!valid(x,y,facing))return null;
    const ps=[[0,0],[1319/20,0],[0,810/20],[1319/20,810/20]].map(p=>point(m.outer,...point(m.body,...p)));
    const xx=ps.map(p=>x+facing*p[0]),yy=ps.map(p=>y+p[1]);
    return {x:Math.min(...xx),y:Math.min(...yy),width:Math.max(...xx)-Math.min(...xx),height:Math.max(...yy)-Math.min(...yy)};
   },
   draw(ctx,f,x,y,facing,childTick=0){
    const layers=row(f);
    if(!own.has(pack)||!layers||!valid(x,y,facing)||!Number.isSafeInteger(childTick)||childTick<0)return false;
    ctx.save();try{
     ctx.translate(x,y);ctx.scale(facing,1);transform(ctx,m.outer);
     for(const [sym,mat,blend] of layers){
      const nested=m.children[sym],leaf=nested[childTick%nested.length],[sx,sy,w,h,ox,oy]=m.cells[leaf];
      ctx.save();try{
       transform(ctx,mat);ctx.globalCompositeOperation=blend;ctx.drawImage(im,sx,sy,w,h,ox,oy,w,h);
      }finally{ctx.restore();}
     }
    }finally{ctx.restore();}return true;
   },
   dispose(){if(own.delete(pack))im.close();}
  });own.add(pack);return pack;
 }catch{im?.close();return null;}
}
