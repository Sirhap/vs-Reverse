// F2/#642 original grounded 必杀 source, not an alternate game entry.
// The actor never draws the #107/#340 marker itself; released missiles have their own origin.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const root=new URL("../assets/stock-ichigo-ground-bisha/",import.meta.url);
const pin="0817382f192e2691a8af5a5ffaa4df45edc0112c1cfac5ffbad03109af86532e",owned=new WeakSet();
const F=Object.freeze,okPoint=(x,y,f)=>Number.isFinite(x)&&Number.isFinite(y)&&(f===1||f===-1);
const affine=(ctx,[a,b,c,d,x,y])=>ctx.transform(a/65536,b/65536,c/65536,d/65536,x/20,y/20);
export const isOriginalIchigoGroundBisha=p=>owned.has(p);
export async function loadOriginalIchigoGroundBisha({signal}={}){
 let image,face;
 async function checked(path,type,limit,hash){
  const b=await readWinnerAssetBytes(new URL(path,root),type,limit,{signal});if(await winnerDigest(b)!==hash)throw Error("ground 必杀 content");return b;
 }
 try{
  const raw=await checked("manifest.json","application/json",20000,pin),m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw)),a=m.atlas;
  if(m.actor!==642||m.schema!=="ichigo-ground-bisha/v1"||Object.keys(m.rows).length!==114||Object.keys(m.cells).length!==40)throw Error("ground 必杀 identity");
  image=await createImageBitmap(new Blob([await checked(a.path,"image/png",100000,a.sha256)],{type:"image/png"}));
  if(image.width!==a.width||image.height!==a.height)throw Error("ground 必杀 atlas");
  face=await createImageBitmap(new Blob([await checked(m.face.path,"image/png",60000,m.face.sha256)],{type:"image/png"}));
  if(m.face.symbol!==14||face.width!==169||face.height!==120)throw Error("original bsface1");
  const audio={};for(const [id,c] of Object.entries(m.audio)){
   const b=await checked(c.path,"audio/wav",c.bytes,c.sha256),decoded=await new OfflineAudioContext(1,1,c.rate).decodeAudioData(b.buffer);
   if(decoded.numberOfChannels!==1||decoded.length!==c.count||decoded.sampleRate!==c.rate)throw Error("ground 必杀 PCM");
   audio[id]=decoded;
  }
  if(signal?.aborted)throw Error("aborted");
  const cell=(ctx,layer)=>{
   if(!layer)return false;const [id,mat]=layer,[sx,sy,w,h,dx,dy]=m.cells[id];affine(ctx,mat);ctx.drawImage(image,sx,sy,w,h,dx,dy,w,h);return true;
  };
  const pack=F({face,sound(id){return owned.has(pack)?audio[id]??null:null;},
   cue(frame){return owned.has(pack)&&Number.isInteger(frame)?audio[m.cues[frame]]??null:null;},
   marker(frame){const v=m.markers[frame];return owned.has(pack)&&Number.isInteger(frame)&&v?F({id:v[0],matrix:F([...v[1]]),name:v[2]}):null;},
   shotBody(issuedAt){
    const v=pack.marker(issuedAt);if(!v)return null;
    // Bullet.setHitVO: child main bounds in owner coordinates, minus detached translation.
    // Both source markers are axis-aligned; #642 F530 has negative scaleY.
    const [a,, ,d]=v.matrix,[ca,,,cd,tx,ty]=m.children[v.id].main;
    const x=tx/20*a/65536,y=ty/20*d/65536,dx=1319/20*ca/65536*a/65536,dy=810/20*cd/65536*d/65536;
    return F({x:Math.min(x,x+dx),y:Math.min(y,y+dy),width:Math.abs(dx),height:Math.abs(dy)});
   },
   drawActor(ctx,{x,y,facing,frame}){
    if(!owned.has(pack)||!okPoint(x,y,facing)||!Number.isInteger(frame)||!m.rows[frame])return false;
    ctx.save();try{ctx.translate(x,y);ctx.scale(facing,1);affine(ctx,m.outer);return cell(ctx,m.rows[frame]);}finally{ctx.restore();}
   },
   drawMissile(ctx,{x,y,facing,issuedAt,frame}){
    const marker=pack.marker(issuedAt);if(!marker||!okPoint(x,y,facing)||!Number.isInteger(frame))return false;
    const row=m.children[marker.id].layers[frame];if(!row)return false;
    ctx.save();try{ctx.translate(x,y);ctx.scale(facing,1);affine(ctx,[...marker.matrix.slice(0,4),0,0]);return cell(ctx,row);}finally{ctx.restore();}
   },
   dispose(){if(owned.delete(pack)){image.close();face.close();}}
  });owned.add(pack);return pack;
 }catch{image?.close();face?.close();return null;}
}
