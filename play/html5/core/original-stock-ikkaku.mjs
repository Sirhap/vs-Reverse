// Ordinary Ikkaku F2 #437: exact affine source cels and native mono/stereo audio.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const pins=Object.freeze({"super-bisha":"4aa9ee1cda5b17d718e5e8c663db54f06dd2789e6c1130b34592826173f28ff3","upper-bisha":"f0a912e2219849d38214a7e5df72a4ea86b4f63928b641b3bdd2200483d12dee","ground-bisha":"a417acca9da83f16859beb25e3476e210844e2bcb9f738613f4263c6c365291d",dash:"c7b2ffb8eb81cc42e926271290d82d142891bf485d79ea7e4846dbb7e4677217",motion:"76c900f870f7cdb4fd62889818851b97d2c2202127d0077a5cc49683512b444d",
 throws:"c393f5656c5473e272e6079d194e2e283f858abc729395d6da3531f43fc6feb0",
 air:"db1e8c3b6af9a06e87c571dcc65c8f7b2d7b6dcf662a72fe3e629719d7403f6b",
 "direction-u":"e92fe327fb5956adacc95894023d1bed11dc79613abbcef58338f01050838701",
 "direction-j":"6bebf9d970603d4829304d417f95e1c49123657b86902716db4a032e97c36bee",
 chain:"e95d3f0fb0c1874794ee46871ec0908839e4b5c22f480dd5061c67f480700b1a",
 j1:"01f5e76b215d05c411a76a3989e9d4bd40acf68df74171de8a52d70148745102",
 reactions:"593a10435a8325d92734429c3853beac7eac47d89d7cc68ca0c0ffacaf88ed4b"});
const own=new WeakMap();
export const loadOriginalIkkakuSuperBisha=o=>load("super-bisha",o),isOriginalIkkakuSuperBisha=p=>own.get(p)==="super-bisha";
export const loadOriginalIkkakuUpperBisha=o=>load("upper-bisha",o),isOriginalIkkakuUpperBisha=p=>own.get(p)==="upper-bisha";
export const loadOriginalIkkakuGroundBisha=o=>load("ground-bisha",o),isOriginalIkkakuGroundBisha=p=>own.get(p)==="ground-bisha";
export const loadOriginalIkkakuThrows=o=>load("throws",o),isOriginalIkkakuThrows=p=>own.get(p)==="throws";
export const loadOriginalIkkakuAir=o=>load("air",o),isOriginalIkkakuAir=p=>own.get(p)==="air";
export const loadOriginalIkkakuDirectionU=o=>load("direction-u",o),isOriginalIkkakuDirectionU=p=>own.get(p)==="direction-u";
export const loadOriginalIkkakuDirectionJ=o=>load("direction-j",o),isOriginalIkkakuDirectionJ=p=>own.get(p)==="direction-j";
export const loadOriginalIkkakuChain=o=>load("chain",o),isOriginalIkkakuChain=p=>own.get(p)==="chain";
export const loadOriginalIkkakuDash=o=>load("dash",o);
export const loadOriginalIkkakuMotion=o=>load("motion",o),loadOriginalIkkakuFirstJ=o=>load("j1",o),loadOriginalIkkakuReactions=o=>load("reactions",o);
export const isOriginalIkkakuMotion=p=>own.get(p)==="motion",isOriginalIkkakuDash=p=>own.get(p)==="dash",isOriginalIkkakuFirstJ=p=>own.get(p)==="j1",isOriginalIkkakuReactions=p=>own.get(p)==="reactions";
const transform=(ctx,[a,b,c,d,tx,ty])=>ctx.transform(a/65536,b/65536,c/65536,d/65536,tx/20,ty/20);
const point=([a,b,c,d,tx,ty],x,y)=>[(a*x+c*y)/65536+tx/20,(b*x+d*y)/65536+ty/20];
const valid=(x,y,face)=>Number.isFinite(x)&&Number.isFinite(y)&&[1,-1].includes(face);
async function load(group,{signal}={}){
 const url=new URL("../assets/stock-ikkaku-"+group+"/",import.meta.url),image=new Map(),audio=new Map(),voices=new Map();
 const bytes=async(path,type,limit,pin)=>{
   const raw=await readWinnerAssetBytes(new URL(path,url),type,limit,{signal});
   if(await winnerDigest(raw)!==pin)throw Error("Ikkaku source pin"); return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder().decode(await bytes("manifest.json","application/json",group==="super-bisha"?25000:20000,pins[group])));
  if(m.schema!=="ikkaku-"+group+"/v1"||m.actor!==437||m.source!=="6ee8f0759f84e078ba7dec2f41b9765a18d4c3ce989b478f81c759a7a1fa3ad2"||m.outer.join()!=="65536,0,0,65582,-13,-478")throw Error("Ikkaku identity");
  if(group==="dash"&&m.shadow?.offset.join()!=="255,0,-255")throw Error("Ikkaku original shadow offset");
  for(const [key,info] of Object.entries({actor:m.atlas,...m.faces,...(group==="dash"?{shadow:m.shadow}:{})})){
   const b=await bytes(info.path,"image/png",key==="actor"?(group==="super-bisha"?350000:group==="ground-bisha"?120000:100000):100000,info.sha256),im=await createImageBitmap(new Blob([b],{type:"image/png"}));
   image.set(key,im);if(im.width!==info.width||im.height!==info.height)throw Error("Ikkaku image dimensions");
  }
  for(const [key,info] of Object.entries({...m.audio,...m.voices})){
   const map=Object.hasOwn(m.voices,key)?voices:audio;
   const b=await bytes(info.path,"audio/wav",info.bytes,info.sha256);
   const pcm=await new OfflineAudioContext(info.channels,1,info.hz).decodeAudioData(b.buffer);
   if(pcm.numberOfChannels!==info.channels||pcm.sampleRate!==info.hz||pcm.length!==info.count)throw Error("Ikkaku PCM dimensions");
   map.set(key,pcm);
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
   silentCue:f=>Object.hasOwn(m.silentCues??{},f)?Object.freeze({...m.silentCues[f]}):null,
   face:role=>image.get(role)??null,sound:(f,index=0)=>audio.get(index===0?String(f):f+":"+index)??null,voice:key=>["hurt","hurt1","hurtFly","fly","die"].includes(key)?voices.get("hurt")??null:null,
   bodyArea:(f,x,y,face)=>box(1,f,x,y,face),attackArea:(f,x,y,face)=>box(2,f,x,y,face),
   draw(ctx,f,x,y,face,childTick=0,shadow=false){
    const layers=row(f)?.[0],im=image.get(shadow?"shadow":"actor");
    if(!layers||!im||!valid(x,y,face)||!Number.isSafeInteger(childTick)||childTick<0)return false;
    ctx.save();
    try{ctx.translate(x,y);ctx.scale(face,1);transform(ctx,m.outer);
     for(const [sym,mat,alpha,blend] of layers){
      const chain=m.children[sym],[leaf,nested]=chain[childTick%chain.length],[sx,sy,w,h,ox,oy]=m.cells[leaf];
      ctx.save();try{transform(ctx,mat);transform(ctx,nested);ctx.globalAlpha*=alpha/256;if(blend)ctx.globalCompositeOperation=blend;ctx.drawImage(im,sx,sy,w,h,ox,oy,w,h);}finally{ctx.restore();}
     }
    }finally{ctx.restore();}
    return true;
   },
   dispose(){if(own.delete(pack)){for(const im of image.values())im.close();image.clear();audio.clear();voices.clear();}}
  });
  own.set(pack,group);return pack;
 }catch{for(const im of image.values())im.close();return null;}
}
