// Ordinary Orihime F2 #503: exact affine source cels and native mono/stereo audio.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const pins=Object.freeze({
 "dash": "19e867e8620a59150a715e172e6c500e554989d81a7a6f1527cb10a21822bc44",
 "motion": "3a43f69f020870cf0b3ac21914cd227da705ec99aa26d8d2c487c2ada3a4fb20",
 "j1": "72a6676620d7ae73fa03f8e088d69b28719f67de2a1cd76413ffd9aa0396b029",
 "reactions": "ac2c5dda7de56b8ffb8e802c5f06b5e32fe41272731d1d090dc0569a1f0a4ce3"
});
const own=new WeakMap();
export const loadOriginalOrihimeDash=o=>load("dash",o);
export const loadOriginalOrihimeMotion=o=>load("motion",o),loadOriginalOrihimeFirstJ=o=>load("j1",o),loadOriginalOrihimeReactions=o=>load("reactions",o);
export const isOriginalOrihimeMotion=p=>own.get(p)==="motion",isOriginalOrihimeDash=p=>own.get(p)==="dash",isOriginalOrihimeFirstJ=p=>own.get(p)==="j1",isOriginalOrihimeReactions=p=>own.get(p)==="reactions";
const transform=(ctx,[a,b,c,d,tx,ty])=>ctx.transform(a/65536,b/65536,c/65536,d/65536,tx/20,ty/20);
const point=([a,b,c,d,tx,ty],x,y)=>[(a*x+c*y)/65536+tx/20,(b*x+d*y)/65536+ty/20];
const valid=(x,y,face)=>Number.isFinite(x)&&Number.isFinite(y)&&[1,-1].includes(face);
async function load(group,{signal}={}){
 const url=new URL("../assets/stock-orihime-"+group+"/",import.meta.url),image=new Map(),audio=new Map(),voices=new Map();
 const bytes=async(path,type,limit,pin)=>{
   const raw=await readWinnerAssetBytes(new URL(path,url),type,limit,{signal});
   if(await winnerDigest(raw)!==pin)throw Error("Orihime source pin"); return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder().decode(await bytes("manifest.json","application/json",20000,pins[group])));
  if(m.schema!=="orihime-"+group+"/v1"||m.actor!==503||m.source!=="27db356b8519575b82edc97dab59073e8bb81e347a825d24f7730546fedd834e"||m.outer.join()!=="65536,0,0,65582,-13,-478")throw Error("Orihime identity");
  if(group==="dash"&&m.shadow?.offset.join()!=="255,0,255")throw Error("Orihime original shadow offset");
  for(const [key,info] of Object.entries({actor:m.atlas,...m.faces,...(group==="dash"?{shadow:m.shadow}:{})})){
   const b=await bytes(info.path,"image/png",100000,info.sha256),im=await createImageBitmap(new Blob([b],{type:"image/png"}));
   image.set(key,im);if(im.width!==info.width||im.height!==info.height)throw Error("Orihime image dimensions");
  }
  for(const [key,info] of Object.entries({...m.audio,...m.voices})){
   const map=Object.hasOwn(m.voices,key)?voices:audio,f=map===voices?key:+key;
   const b=await bytes(info.path,"audio/wav",info.bytes,info.sha256);
   const pcm=await new OfflineAudioContext(info.channels,1,info.hz).decodeAudioData(b.buffer);
   if(pcm.numberOfChannels!==info.channels||pcm.sampleRate!==info.hz||pcm.length!==info.count)throw Error("Orihime PCM dimensions");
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
   face:role=>image.get(role)??null,sound:f=>audio.get(f)??null,voice:key=>voices.get(({hurt1:"hurt",hurt2:"fly",hurtFly:"fly"})[key]??key)??null,
   bodyArea:(f,x,y,face)=>box(1,f,x,y,face),attackArea:(f,x,y,face)=>box(2,f,x,y,face),
   draw(ctx,f,x,y,face,childTick=0,shadow=false){
    const layers=row(f)?.[0],im=image.get(shadow?"shadow":"actor");
    if(!layers||!im||!valid(x,y,face)||!Number.isSafeInteger(childTick)||childTick<0)return false;
    ctx.save();
    try{ctx.translate(x,y);ctx.scale(face,1);transform(ctx,m.outer);
     for(const [sym,mat,alpha] of layers){
      const chain=m.children[sym],[leaf,nested]=chain[childTick%chain.length],[sx,sy,w,h,ox,oy]=m.cells[leaf];
      ctx.save();try{transform(ctx,mat);transform(ctx,nested);ctx.globalAlpha*=alpha/256;ctx.drawImage(im,sx,sy,w,h,ox,oy,w,h);}finally{ctx.restore();}
     }
    }finally{ctx.restore();}
    return true;
   },
   dispose(){if(own.delete(pack)){for(const im of image.values())im.close();image.clear();audio.clear();voices.clear();}}
  });
  own.set(pack,group);return pack;
 }catch{for(const im of image.values())im.close();return null;}
}
