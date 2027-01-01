import {loadOriginalStockBishaCutIn,isOriginalStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {loadOriginalKonAudio,isVerifiedOriginalKonAudio} from "./original-kon-audio.mjs";
import {loadOriginalKonEffects,isVerifiedOriginalKonEffects} from "./original-kon-effects.mjs";
import {loadOriginalAirDashClip,isOriginalAirDashClip} from "./stock-ground-dash-fx.mjs";
import {loadOriginalStockLightMagicHit} from "./original-stock-light-magic-hit.mjs";
import {loadOriginalLaunchImpactMedia,isOriginalLaunchImpactMedia} from "./original-stock-renji-direction-media.mjs";
import {loadOriginalTentenType6,isOriginalTentenType6} from "./original-tenten-type6.mjs";
import {loadOriginalIchigoHurtVoice,isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
// Ordinary Byakuya F2 #640: exact affine source cels and native mono/stereo audio.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const pins=Object.freeze({"ground-bisha-entry":"c4c3d19053fa9e46da4606359d0680d7545eafef2f5d825d59156626b78286b1","air-bisha":"045f47cad073a1a0b3f73592943121f47cda16dae4e2df8c5cdab1aa6721e52c",air:"89c1de896f292f1b4cfcd29da76cf61bb05e47521c0f1187c5c526fab686c09e",dash:"6640513983e97754ec243db88befd796a91e0d52700fb7122199e7314871ce65",motion:"2d5c36f039c8747d800b2d2b93f32a17f30bdbb82ac0f5d450435090b1b25665",
 j1:"265b944d4a6535172a8813670523f7bc4fcd456dabe4acfaa4a1d857c9a590db",
 "ground-u":"7b9980ad774161889df75df38355d675bcb81e7d33835e14c9d58e77fec81316",
 "direction-j":"6017ca93ea1bc7d0f05b11e0fce4a9a7e8a2c15a958b853fe354cd86f334e49c",
 chain:"9cd577a92a302d60f7fa68e1966033f2d64b95ca8184e0cac9dd32f66db23c00",
 reactions:"48a575903239a4352794b566a9b7f186ec130d222f98e85d95c05935965883cc"});
const own=new WeakMap();
export const loadOriginalByakuyaDash=o=>load("dash",o),isOriginalByakuyaDash=p=>own.get(p)==="dash";
export const loadOriginalByakuyaMotion=o=>load("motion",o),loadOriginalByakuyaFirstJ=o=>load("j1",o),loadOriginalByakuyaReactions=o=>load("reactions",o);
export const loadOriginalByakuyaChain=o=>load("chain",o),isOriginalByakuyaChain=p=>own.get(p)==="chain";
export const loadOriginalByakuyaGroundBishaEntry=o=>load("ground-bisha-entry",o),isOriginalByakuyaGroundBishaEntry=p=>own.get(p)==="ground-bisha-entry";
export const loadOriginalByakuyaAirBisha=o=>load("air-bisha",o),isOriginalByakuyaAirBisha=p=>own.get(p)==="air-bisha";
export const loadOriginalByakuyaAir=o=>load("air",o),isOriginalByakuyaAir=p=>own.get(p)==="air";
export const loadOriginalByakuyaGroundU=o=>load("ground-u",o),isOriginalByakuyaGroundU=p=>own.get(p)==="ground-u";
export const loadOriginalByakuyaDirectionJ=o=>load("direction-j",o),isOriginalByakuyaDirectionJ=p=>own.get(p)==="direction-j";
export const isOriginalByakuyaMotion=p=>own.get(p)==="motion",isOriginalByakuyaFirstJ=p=>own.get(p)==="j1",isOriginalByakuyaReactions=p=>own.get(p)==="reactions";
const transform=(ctx,[a,b,c,d,tx,ty])=>ctx.transform(a/65536,b/65536,c/65536,d/65536,tx/20,ty/20);
const point=([a,b,c,d,tx,ty],x,y)=>[(a*x+c*y)/65536+tx/20,(b*x+d*y)/65536+ty/20];
const valid=(x,y,face)=>Number.isFinite(x)&&Number.isFinite(y)&&[1,-1].includes(face);
async function load(group,{signal}={}){
 const url=new URL("../assets/stock-byakuya-"+group+"/",import.meta.url),image=new Map(),audio=new Map();
 const bytes=async(path,type,limit,pin)=>{
   const raw=await readWinnerAssetBytes(new URL(path,url),type,limit,{signal});
   if(await winnerDigest(raw)!==pin)throw Error("Byakuya source pin"); return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder().decode(await bytes("manifest.json","application/json",20000,pins[group])));
  if(m.schema!=="byakuya-"+group+"/v1"||m.actor!==640||m.source!=="ec4a15a10168a533094d4e9911af78d983d2c7f3c4a5f5c63f9b80932f80e043"||m.outer.join()!=="65536,0,0,65536,-30,-505")throw Error("Byakuya identity");
  if(group==="chain"&&(Object.keys(m.rows).join()!==[...Array.from({length:18},(_,i)=>148+i),...Array.from({length:21},(_,i)=>168+i)].join()||JSON.stringify(m.attackLabels)!=='{"153":"k2atm","154":"k2atm","171":"k3atm","172":"k3atm"}'))throw Error("Byakuya ordinary chain timeline");
  for(const [key,info] of Object.entries({actor:m.atlas,...m.faces})){
   const b=await bytes(info.path,"image/png",100000,info.sha256),im=await createImageBitmap(new Blob([b],{type:"image/png"}));
   image.set(key,im);if(im.width!==info.width||im.height!==info.height)throw Error("Byakuya image dimensions");
  }
  for(const [key,info] of Object.entries(m.audio)){
   const map=audio,f=+key;
   const b=await bytes(info.path,"audio/wav",info.bytes,info.sha256);
   const pcm=await new OfflineAudioContext(info.channels,1,info.hz).decodeAudioData(b.buffer);
   if(pcm.numberOfChannels!==info.channels||pcm.sampleRate!==info.hz||pcm.length!==info.count)throw Error("Byakuya PCM dimensions");
   if(info.levels){
    const offset=(info.inPoint44??0)*info.hz/44100;
    if(!Number.isInteger(offset)||offset<0||offset>=pcm.length)throw Error("Byakuya StartSound in-point");
    const stereo=new AudioBuffer({length:pcm.length-offset,sampleRate:info.hz,numberOfChannels:2});
    info.levels.forEach((level,c)=>{const out=stereo.getChannelData(c),raw=pcm.getChannelData(0);for(let i=0;i<out.length;i++)out[i]=raw[i+offset]*level/32768;});
    map.set(f,stereo);
   }else map.set(f,pcm);
  }
  if(signal?.aborted)throw Error("cancelled");
  const row=f=>Number.isInteger(f)&&Object.hasOwn(m.rows,f)?m.rows[f]:null;
  function bounds(mark,x,y,face,outer){
   if(!image.size||!mark||!valid(x,y,face))return null;
   const corners=[[0,0],[1319/20,0],[0,810/20],[1319/20,810/20]].map(p=>{const xy=point(mark,...p);return outer?point(outer,...xy):xy;});
   const xx=corners.map(p=>x+face*p[0]),yy=corners.map(p=>y+p[1]);
   return {x:Math.min(...xx),y:Math.min(...yy),width:Math.max(...xx)-Math.min(...xx),height:Math.max(...yy)-Math.min(...yy)};
  }
  const box=(i,f,x,y,face)=>bounds(row(f)?.[i],x,y,face,m.outer);
  const airChild=(sym,f)=>image.size&&Number.isInteger(sym)&&Number.isInteger(f)?m.detached?.[sym]?.[f]??null:null;
  const pack=Object.freeze({
   ...((group==="air"||group==="air-bisha")?{
    // Native mounted Sprite63 and Sprite104 share the instance name but not
    // their geometry or timelines. Leave actor art and detached child art separate.
    mount(f){const v=Number.isInteger(f)&&image.size&&m.mounts[f];return v?Object.freeze({symbol:v[0],matrix:Object.freeze([...v[1]])}):null;},
    childLabel:(sym,f)=>airChild(sym,f)?.[1]?.[0]??null,
    childArea:(sym,f,x,y,face)=>bounds(airChild(sym,f)?.[1]?.[1],x,y,face,null),
    drawChildLocal(ctx,sym,f,x,y,face){
     const art=airChild(sym,f)?.[0],im=image.get("actor");if(!im||!art?.length||!valid(x,y,face))return false;
     ctx.save();try{ctx.translate(x,y);ctx.scale(face,1);
      for(const [leaf,mat] of art){const [sx,sy,w,h,ox,oy]=m.cells[leaf];ctx.save();try{transform(ctx,mat);ctx.drawImage(im,sx,sy,w,h,ox,oy,w,h);}finally{ctx.restore();}}
     }finally{ctx.restore();}return true;
    }
   }:{}),
   face:role=>image.get(role)??null,sound:f=>audio.get(f)??null,voice:()=>null,
   // #417 uses a native 44.1k time offset of 153, i.e. 76.5 samples
   // in its 22.05k buffer. Preserve time in the consumer rather than rounding.
   ...(group==="air-bisha"?{soundSegment(f){const b=audio.get(f),i=m.audio[f];if(!b||!i?.inPoint44)return null;
     const offset=i.inPoint44/44100;return Object.freeze({offset,duration:b.duration-offset});}}:{}),
   bodyArea:(f,x,y,face)=>box(1,f,x,y,face),attackArea:(f,x,y,face)=>box(2,f,x,y,face),
   attackLabel:f=>image.size?m.attackLabels?.[f]??null:null,
   draw(ctx,f,x,y,face,childTick=0){
    const layers=row(f)?.[0],im=image.get("actor");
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
   dispose(){if(own.delete(pack)){for(const im of image.values())im.close();image.clear();audio.clear();}}
  });
  own.set(pack,group);return pack;
 }catch{for(const im of image.values())im.close();return null;}
}

export async function loadByakuyaTrainingExtras(signal){
 const [byakuyaAir,byakuyaGroundU,byakuyaMagic,byakuyaDirectionJ,byakuyaLaunch,byakuyaChain,byakuyaImpact,byakuyaVoice,byakuyaAirDashClip,byakuyaAirBisha,byakuyaCutIn,byakuyaBishaAudio,byakuyaBishaFx]=await Promise.all([loadOriginalByakuyaAir({signal}),loadOriginalByakuyaGroundU({signal}),loadOriginalStockLightMagicHit(),loadOriginalByakuyaDirectionJ({signal}),loadOriginalLaunchImpactMedia({signal}),loadOriginalByakuyaChain({signal}),loadOriginalTentenType6({signal}),loadOriginalIchigoHurtVoice({signal}),loadOriginalAirDashClip({signal}),loadOriginalByakuyaAirBisha({signal}),loadOriginalStockBishaCutIn({signal}),loadOriginalKonAudio(),loadOriginalKonEffects()]);
 const fields={byakuyaAir,byakuyaGroundU,byakuyaMagic,byakuyaDirectionJ,byakuyaLaunch,byakuyaChain,byakuyaImpact,byakuyaVoice,byakuyaAirDashClip,byakuyaAirBisha,byakuyaCutIn,byakuyaBishaAudio,byakuyaBishaFx},ready=isOriginalByakuyaAirBisha(byakuyaAirBisha)&&isOriginalStockBishaCutIn(byakuyaCutIn)&&isVerifiedOriginalKonAudio(byakuyaBishaAudio)&&isVerifiedOriginalKonEffects(byakuyaBishaFx)&&isOriginalAirDashClip(byakuyaAirDashClip)&&isOriginalByakuyaAir(byakuyaAir)&&isOriginalByakuyaGroundU(byakuyaGroundU)&&!!byakuyaMagic&&isOriginalByakuyaDirectionJ(byakuyaDirectionJ)&&isOriginalLaunchImpactMedia(byakuyaLaunch)&&isOriginalByakuyaChain(byakuyaChain)&&isOriginalTentenType6(byakuyaImpact)&&isOriginalIchigoHurtVoice(byakuyaVoice);
 return {ready,fields:ready?fields:{},dispose(){for(const p of Object.values(fields))p?.dispose();}};
}
