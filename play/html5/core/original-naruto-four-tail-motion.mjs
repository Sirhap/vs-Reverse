// naruto.swf F4 #1858. Standing advances the nested 18-frame sprite, not the root.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const owners=new WeakSet(),root=new URL("../assets/naruto-four-tail-motion/",import.meta.url);
export const isOriginalNarutoFourTailMotion=p=>owners.has(p);
const matrix=(ctx,a,b,c,d,tx,ty)=>ctx.transform(a/65536,b/65536,c/65536,d/65536,tx/20,ty/20);
export async function loadOriginalNarutoFourTailMotion({signal}={}){
 let image;
 try{
  signal?.throwIfAborted();if(root.origin!==globalThis.location?.origin)return null;
  const read=async(path,type,limit,pin)=>{const data=await readWinnerAssetBytes(new URL(path,root),type,limit,{signal});if(await winnerDigest(data)!==pin)throw Error("Four-tail motion member");return data;};
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",3721,"ccbf49175f5e2d0130d5ad487865c5b72eb171c9ad9203420d03e20cadd5e0ed")));
  image=await createImageBitmap(new Blob([await read("motion.png","image/png",21120,m.atlas.sha256)]));
  if(image.width!==512||image.height!==195)throw Error("Four-tail motion atlas");signal?.throwIfAborted();
  const valid=(frame,x,y,d)=>owners.has(pack)&&Number.isInteger(frame)&&Object.hasOwn(m.rows,frame)&&Number.isFinite(x)&&Number.isFinite(y)&&(d===1||d===-1);
  const pack=Object.freeze({
   bodyArea(frame,x,y,d){if(!valid(frame,x,y,d))return null;const w=1319*m.body[0]/(20*65536),h=810*m.body[3]/(20*65536),l=(m.outer[4]+m.body[4])/20,t=(m.outer[5]+m.body[5])/20;return {x:d===1?x+l:x-l-w,y:y+t,width:w,height:h};},
   draw(ctx,frame,x,y,d,tick=0){if(!valid(frame,x,y,d)||!Number.isInteger(tick)||tick<0)return false;
    const [,id,...at]=m.rows[frame];let leaf=id;ctx.save();try{ctx.translate(x,y);ctx.scale(d,1);matrix(ctx,...m.outer);matrix(ctx,...at);
     if(id===1316){const [k,...child]=m.child[tick%18];leaf=k;matrix(ctx,...child);}
     const [sx,sy,w,h,ox,oy]=m.cells[leaf];ctx.drawImage(image,sx,sy,w,h,ox,oy,w,h);
    }finally{ctx.restore();}return true;
   },dispose(){if(owners.delete(pack))image.close();}
  });owners.add(pack);return pack;
 }catch{image?.close();return null;}
}
