// Ordinary Obito F2 #449: exact affine source cels and native mono/stereo audio.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const pins=Object.freeze({
 "dash": "615deffdb889161ed2ef7ed236b924d3a17c90b255554d65518dbc9a9a35c3c6",
 "motion": "a1a9f859d6c51e823974d4e5420ac2b8b7c1c70a3131bd913274d2d082f494e8",
 "j1": "55193dc79dcabd68cf274d3a3f02d60cc739567f6832b8353961a06b9fd72432",
 "reactions": "fbd9f70a74d03c089e6540cb5ec67b5f498cc3073d1d60c20d05f1d797c50342"
});
const own=new WeakMap();
export const loadOriginalObitoDash=o=>load("dash",o);
export const loadOriginalObitoMotion=o=>load("motion",o),loadOriginalObitoFirstJ=o=>load("j1",o),loadOriginalObitoReactions=o=>load("reactions",o);
export const isOriginalObitoMotion=p=>own.get(p)==="motion",isOriginalObitoDash=p=>own.get(p)==="dash",isOriginalObitoFirstJ=p=>own.get(p)==="j1",isOriginalObitoReactions=p=>own.get(p)==="reactions";
const transform=(ctx,[a,b,c,d,tx,ty])=>ctx.transform(a/65536,b/65536,c/65536,d/65536,tx/20,ty/20);
const point=([a,b,c,d,tx,ty],x,y)=>[(a*x+c*y)/65536+tx/20,(b*x+d*y)/65536+ty/20];
const valid=(x,y,face)=>Number.isFinite(x)&&Number.isFinite(y)&&[1,-1].includes(face);
async function load(group,{signal}={}){
 const url=new URL("../assets/stock-obito-"+group+"/",import.meta.url),image=new Map(),audio=new Map(),voices=new Map();
 const bytes=async(path,type,limit,pin)=>{
   const raw=await readWinnerAssetBytes(new URL(path,url),type,limit,{signal});
   if(await winnerDigest(raw)!==pin)throw Error("Obito source pin"); return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder().decode(await bytes("manifest.json","application/json",20000,pins[group])));
  if(m.schema!=="obito-"+group+"/v1"||m.actor!==449||m.source!=="02992a2e2d47dd3e7032c0b03ada091c08f5c603340fd3bb104a0148aec2ad10"||m.outer.join()!=="52022,0,0,52060,-2,-369")throw Error("Obito identity");
  if(m.shadow||Object.keys(m.voices).length)throw Error("Obito source has no shadow or registered hurt voice");
  for(const [key,info] of Object.entries({actor:m.atlas,...m.faces})){
   const b=await bytes(info.path,"image/png",100000,info.sha256),im=await createImageBitmap(new Blob([b],{type:"image/png"}));
   image.set(key,im);if(im.width!==info.width||im.height!==info.height)throw Error("Obito image dimensions");
  }
  for(const [key,info] of Object.entries({...m.audio,...m.voices})){
   const map=Object.hasOwn(m.voices,key)?voices:audio,f=map===voices?key:+key;
   const b=await bytes(info.path,"audio/wav",info.bytes,info.sha256);
   const pcm=await new OfflineAudioContext(info.channels,1,info.hz).decodeAudioData(b.buffer);
   if(pcm.numberOfChannels!==info.channels||pcm.sampleRate!==info.hz||pcm.length!==info.count)throw Error("Obito PCM dimensions");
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
   face:role=>image.get(role)??null,sound:f=>audio.get(f)??null,voice:key=>null,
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
