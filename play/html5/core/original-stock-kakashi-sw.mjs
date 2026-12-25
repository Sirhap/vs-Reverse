// KakashiSw F2 #551. Preserve signed source affine registration, envelope gains and source screen-blend opening.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const pins=Object.freeze({"dash":"1ff0877850eee8bb82bf06b4b37a56ca4275d5f074e99c82868b5f3583e54ae1","motion":"e52ac0ed931f5ea7cba6d86da9acc64157170ab72cdc601da333347ac64e15e1","reactions":"4438664d4471b33e6dee70124b7eb566e2fda31bf4d667e085140f7472ee275c","j1":"c06d1f5bdadb3cc211839a98348ee4360899fbe32e23184f9991453683912bf1"});
const own=new WeakMap();
export const loadOriginalKakashiSwDash=o=>load("dash",o),isOriginalKakashiSwDash=p=>own.get(p)==="dash";
export const loadOriginalKakashiSwMotion=o=>load("motion",o),loadOriginalKakashiSwFirstJ=o=>load("j1",o),loadOriginalKakashiSwReactions=o=>load("reactions",o);
export const isOriginalKakashiSwMotion=p=>own.get(p)==="motion",isOriginalKakashiSwFirstJ=p=>own.get(p)==="j1",isOriginalKakashiSwReactions=p=>own.get(p)==="reactions";
const transform=(ctx,[a,b,c,d,tx,ty])=>ctx.transform(a/65536,b/65536,c/65536,d/65536,tx/20,ty/20);
const point=([a,b,c,d,tx,ty],x,y)=>[(a*x+c*y)/65536+tx/20,(b*x+d*y)/65536+ty/20];
const valid=(x,y,face)=>Number.isFinite(x)&&Number.isFinite(y)&&[1,-1].includes(face);
async function load(group,{signal}={}){
 const url=new URL("../assets/stock-kakashi-sw-"+group+"/",import.meta.url),image=new Map(),audio=new Map(),voices=new Map();
 const bytes=async(path,type,limit,pin)=>{
   const raw=await readWinnerAssetBytes(new URL(path,url),type,limit,{signal});
   if(await winnerDigest(raw)!==pin)throw Error("KakashiSw source pin"); return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder().decode(await bytes("manifest.json","application/json",20000,pins[group])));
  if(m.schema!=="kakashi-sw-"+group+"/v1"||m.actor!==551||m.source!=="5bacc721a35a99fb99109698f4d442e711c76085a6aa81d50bc761e9ab4a9584"||m.outer.join()!=="65470,0,0,65562,0,-339")throw Error("KakashiSw identity");
  for(const [key,info] of Object.entries({actor:m.atlas,...m.faces})){
   const b=await bytes(info.path,"image/png",150000,info.sha256),im=await createImageBitmap(new Blob([b],{type:"image/png"}));
   image.set(key,im);if(im.width!==info.width||im.height!==info.height)throw Error("KakashiSw image dimensions");
  }
  if(["dash","motion","j1"].includes(group)){
   const actor=image.get("actor"),c=new OffscreenCanvas(actor.width,actor.height).getContext("2d",{willReadFrequently:true});
   c.drawImage(actor,0,0);const px=c.getImageData(0,0,actor.width,actor.height),v=px.data;
   for(let i=0;i<v.length;i+=4)for(let rgb=0;rgb<3;rgb++)v[i+rgb]=Math.max(0,v[i+rgb]-200);
   c.putImageData(px,0,0);image.set("shadow",await createImageBitmap(c.canvas));
  }
  for(const [key,info] of Object.entries({...m.audio,...m.voices})){
   const map=Object.hasOwn(m.voices,key)?voices:audio,f=map===voices?key:+key;
   const b=await bytes(info.path,"audio/wav",info.bytes,info.sha256);
   const pcm=await new OfflineAudioContext(info.channels,1,info.hz).decodeAudioData(b.buffer);
   if(pcm.numberOfChannels!==info.channels||pcm.sampleRate!==info.hz||pcm.length!==info.count)throw Error("KakashiSw PCM dimensions");
   if(info.levels){
    const stereo=new AudioBuffer({length:pcm.length,sampleRate:info.hz,numberOfChannels:2});
    info.levels.forEach((level,c)=>{const out=stereo.getChannelData(c),raw=pcm.getChannelData(0);for(let i=0;i<out.length;i++)out[i]=raw[i]*level/32768;});
    map.set(f,stereo);
   }else map.set(f,pcm);
  }
  if(signal?.aborted)throw Error("cancelled");
  const row=f=>Number.isInteger(f)&&Object.hasOwn(m.rows,f)?m.rows[f]:null;
  function box(idx,f,x,y,face){
   const mark=row(f)?.[idx];if(!image.size||!mark||!valid(x,y,face))return null;
   const corners=[[0,0],[1319/20,0],[0,810/20],[1319/20,810/20]].map(p=>point(m.outer,...point(mark,...p)));
   const xx=corners.map(p=>x+face*p[0]),yy=corners.map(p=>y+p[1]);
   return {x:Math.min(...xx),y:Math.min(...yy),width:Math.max(...xx)-Math.min(...xx),height:Math.max(...yy)-Math.min(...yy)};
  }
  const pack=Object.freeze({
   face:role=>image.get(role)??null,sound:f=>audio.get(f)??null,voice:key=>voices.get(key)??null,
   bodyArea:(f,x,y,face)=>box(1,f,x,y,face),attackArea:(f,x,y,face)=>box(2,f,x,y,face),
   draw(ctx,f,x,y,face,childTick=0,shadow=false){
    const layers=row(f)?.[0],im=image.get(shadow?"shadow":"actor");

    if(shadow&&group==="motion"&&(f<10||f>25))return false;
    if(!layers||!im||!valid(x,y,face)||!Number.isSafeInteger(childTick)||childTick<0)return false;
    ctx.save();
    try{ctx.translate(x,y);ctx.scale(face,1);transform(ctx,m.outer);
     for(const [sym,mat,alpha,blend] of layers){
      const chain=m.children[sym],[leaf,nested]=chain[(sym===455?f-1292+1:childTick)%chain.length],[sx,sy,w,h,ox,oy]=m.cells[leaf];
      ctx.save();try{transform(ctx,mat);transform(ctx,nested);ctx.globalAlpha*=alpha/256;ctx.globalCompositeOperation=blend;ctx.drawImage(im,sx,sy,w,h,ox,oy,w,h);}finally{ctx.restore();}
     }
    }finally{ctx.restore();}
    return true;
   },
   dispose(){if(own.delete(pack)){for(const im of image.values())im.close();image.clear();audio.clear();voices.clear();}}
  });
  own.set(pack,group);return pack;
 }catch{for(const im of image.values())im.close();return null;}
}
