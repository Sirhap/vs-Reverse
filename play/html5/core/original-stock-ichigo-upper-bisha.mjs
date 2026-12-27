// F2 #642 上必杀. Ground I lends exactly the same signed bsface1 and three authored PCM;
// its #107/#340 detached bullets are never used by this upper (sbsatm is local).
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {isOriginalIchigoGroundBisha} from "./original-stock-ichigo-ground-bisha.mjs";
const root=new URL("../assets/stock-ichigo-upper-bisha/",import.meta.url),pin="af456ad31592dbf9627ef339f55093193eda74c5cb836c830a8456c5390e7162";
const owned=new WeakMap(),F=Object.freeze,aff=(c,[a,b,d,e,x,y])=>c.transform(a/65536,b/65536,d/65536,e/65536,x/20,y/20);
export const isOriginalIchigoUpperBisha=p=>owned.has(p)&&isOriginalIchigoGroundBisha(owned.get(p));
function bounds(mat,outer){if(!mat)return null;const [a,b,c,d,x,y]=mat,X=(outer[4]+x)/20,Y=(outer[5]+y)/20,
 xx=[0,1319/20*a/65536,810/20*c/65536,1319/20*a/65536+810/20*c/65536],yy=[0,1319/20*b/65536,810/20*d/65536,1319/20*b/65536+810/20*d/65536];
 return F({x:X+Math.min(...xx),y:Y+Math.min(...yy),width:Math.max(...xx)-Math.min(...xx),height:Math.max(...yy)-Math.min(...yy)});
}
export async function loadOriginalIchigoUpperBisha(ground,{signal}={}){
 if(!isOriginalIchigoGroundBisha(ground))return null;
 let atlas;try{
  const bytes=await readWinnerAssetBytes(new URL("manifest.json",root),"application/json",10000,{signal});if(await winnerDigest(bytes)!==pin)throw Error("upper I trace");
  const m=JSON.parse(new TextDecoder().decode(bytes)),a=m.atlas,raw=await readWinnerAssetBytes(new URL(a.path,root),"image/png",a.size,{signal});if(await winnerDigest(raw)!==a.sha256)throw Error("upper I atlas");
  atlas=await createImageBitmap(new Blob([raw],{type:"image/png"}));
  if(signal?.aborted||atlas.width!==a.width||atlas.height!==a.height||Object.keys(m.rows).length!==44||m.actor!==642)throw Error("upper I dimensions");
  const draw=(ctx,id)=>{const [sx,sy,w,h,x,y]=m.cells[id];ctx.drawImage(atlas,sx,sy,w,h,x,y,w,h);};
  const pack=F({actor:642,face:ground.face,cue(f){return isOriginalIchigoUpperBisha(pack)?ground.sound(({619:8,635:329,636:341})[f]):null;},
   body:f=>isOriginalIchigoUpperBisha(pack)?bounds(m.bodies[f],m.outer):null,hit:f=>isOriginalIchigoUpperBisha(pack)?bounds(m.hit[f],m.outer):null,
   draw(ctx,{x,y,facing,frame,overlayChild=1}){
    if(!isOriginalIchigoUpperBisha(pack)||![x,y].every(Number.isFinite)||![1,-1].includes(facing)||![1,2].includes(overlayChild)||!Number.isInteger(frame)||!m.rows[frame])return false;
    ctx.save();try{ctx.translate(x,y);ctx.scale(facing,1);aff(ctx,m.outer);
     const [id,mat]=m.rows[frame];ctx.save();try{aff(ctx,mat);draw(ctx,id);}finally{ctx.restore();}
     const clip=m.flash[frame];if(clip&&clip[1]){aff(ctx,clip[0]);ctx.globalAlpha*=clip[1]/256;
      for(const [shape,matrix,child,alpha] of m.overlay[overlayChild]){
       ctx.save();try{aff(ctx,matrix);if(child)aff(ctx,child);ctx.globalAlpha*=alpha/256;draw(ctx,shape);}finally{ctx.restore();}
      }
     }return true;
    }finally{ctx.restore();}
   },dispose(){if(owned.delete(pack))atlas.close();}});
  owned.set(pack,ground);return pack;
 }catch{atlas?.close();return null;}
}
