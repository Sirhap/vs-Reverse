// Original Grimmjow fighter F2 #515 (not assist): authored additive victory overlay, nested cels, multiple voices.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const pins=Object.freeze({dash:"13fc078f1ed001a97200eae9c4b0e646e525e2f9d8c3e89c3b357c41b8ff7ebb",motion:"f90927c8205ff2933183a26189432430b410c81ab99e7b3364606f85b3e416c4",
 j1:"b853a7eef37914fdaf6e7c872563bc4a8872dfb762483c4aede504b2c93324f4",
 reactions:"0339000b77d3c3cf7aa3a8cea44cf648ea634838164320e25ec8dc15bd61f0f1"});
const own=new WeakMap();
export const loadOriginalGrimmjowDash=o=>load("dash",o),isOriginalGrimmjowDash=p=>own.get(p)==="dash";
export const loadOriginalGrimmjowMotion=o=>load("motion",o),loadOriginalGrimmjowFirstJ=o=>load("j1",o),loadOriginalGrimmjowReactions=o=>load("reactions",o);
export const isOriginalGrimmjowMotion=p=>own.get(p)==="motion",isOriginalGrimmjowFirstJ=p=>own.get(p)==="j1",isOriginalGrimmjowReactions=p=>own.get(p)==="reactions";
const transform=(ctx,[a,b,c,d,tx,ty])=>ctx.transform(a/65536,b/65536,c/65536,d/65536,tx/20,ty/20);
const point=([a,b,c,d,tx,ty],x,y)=>[(a*x+c*y)/65536+tx/20,(b*x+d*y)/65536+ty/20];
const valid=(x,y,face)=>Number.isFinite(x)&&Number.isFinite(y)&&[1,-1].includes(face);
async function load(group,{signal}={}){
 const url=new URL("../assets/stock-grimmjow-"+group+"/",import.meta.url),image=new Map(),audio=new Map(),voices=new Map();
 const bytes=async(path,type,limit,pin)=>{
   const raw=await readWinnerAssetBytes(new URL(path,url),type,limit,{signal});
   if(await winnerDigest(raw)!==pin)throw Error("Grimmjow source pin"); return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder().decode(await bytes("manifest.json","application/json",20000,pins[group])));
  if(m.schema!=="grimmjow-"+group+"/v1"||m.actor!==515||m.source!=="b8700d6077f980ba5c26f0b5b47708ebc77d5616fb75b7fadc45a54f07b78596"||m.outer.join()!=="65536,0,0,65536,20,-479")throw Error("Grimmjow identity");
  for(const [key,info] of Object.entries({actor:m.atlas,...m.faces})){
   const b=await bytes(info.path,"image/png",200000,info.sha256),im=await createImageBitmap(new Blob([b],{type:"image/png"}));
   image.set(key,im);if(im.width!==info.width||im.height!==info.height)throw Error("Grimmjow image dimensions");
  }
  for(const [key,info] of Object.entries({...m.audio,...m.voices})){
   const map=Object.hasOwn(m.voices,key)?voices:audio,f=map===voices?key:key;
   const b=await bytes(info.path,"audio/wav",info.bytes,info.sha256);
   const pcm=await new OfflineAudioContext(info.channels,1,info.hz).decodeAudioData(b.buffer);
   if(pcm.numberOfChannels!==info.channels||pcm.sampleRate!==info.hz||pcm.length!==info.count)throw Error("Grimmjow PCM dimensions");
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
   face:role=>image.get(role)??null,sound:f=>audio.get(String(f))??null,
   sounds:f=>[audio.get(String(f)),audio.get(f+"-2")].filter(Boolean),
   voice(key,{random=Math.random}={}){
    if(key==="die")return voices.get("die")??null;
    if(key==="hurt1"||key==="hurt2"||key==="fly1"||key==="fly2")return voices.get(key)??null;
    if(key==="hurt")return voices.get(random()<.5?"hurt1":"hurt2")??null;
    if(key==="hurtFly"||key==="fly")return voices.get(random()<.5?"fly1":"fly2")??null;
    return null;
   },
   bodyArea:(f,x,y,face)=>box(1,f,x,y,face),attackArea:(f,x,y,face)=>box(2,f,x,y,face),
   draw(ctx,f,x,y,face,childTick=0){
    const layers=row(f)?.[0],im=image.get("actor");
    if(!layers||!im||!valid(x,y,face)||!Number.isSafeInteger(childTick)||childTick<0)return false;
    ctx.save();
    try{ctx.translate(x,y);ctx.scale(face,1);transform(ctx,m.outer);
     for(const [depth,sym,mat,alpha,blend,phase] of layers){
      const chain=m.children[sym],[leaf,nested]=chain[((f===1||f===57||f===62||f===67)?childTick:phase)%chain.length],[sx,sy,w,h,ox,oy]=m.cells[leaf];
      ctx.save();try{
       transform(ctx,mat);transform(ctx,nested);ctx.globalAlpha*=alpha/256;if(blend)ctx.globalCompositeOperation=blend;ctx.drawImage(im,sx,sy,w,h,ox,oy,w,h);
      }finally{ctx.restore();}
     }
    }finally{ctx.restore();}
    return true;
   },
   dispose(){if(own.delete(pack)){for(const im of image.values())im.close();image.clear();audio.clear();voices.clear();}}
  });
  own.set(pack,group);return pack;
 }catch{for(const im of image.values())im.close();return null;}
}
