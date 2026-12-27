// Ordinary Renji F2 #696: exact affine source cels and native mono/stereo audio.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const pins=Object.freeze({dash:"ad9f6dda28ec37f76866db149e7c90daaf42682016de1578c4da6cc8c6210b71",motion:"425b7b4a0ef1df9c52d7732c3a0270ed56a9777f94a96dab95e50376fb11df50",
 j1:"55fdaf1774a2aaba1b2dd549523f26ccbcbd2b651d8639b4639d86652a967a34",
 air:"76651dfcab056f9c028d6047200cf4af93b9980de87c2cad27373cd31482145b",
 "down-u":"9c793b5a4ee3f1791faea325119f6154470791e5f4278a0425f8ad388f0263c2",
 "ground-u":"0a037d792d171ab7c02fc4d43da49c92e43dc9950db76e6f2047c7287c9f62ef",
 "direction-j":"831a3213271ddc87a1d7c423fa861e9e253a6bf2cbe71d81e5f3847de888bf9f",
 "super-bisha":"c9268d300fcaa648e2dded7eae33a9440c9c5b4c6e09b722d8b3d736751bf774",
 "upper-bisha":"035f3ce6077838db416db977305d16290be561d1ca168438c5b53bd84d0a9821",
 "ground-bisha":"dd001aef355731086135f3fd2f3e695ab20c7bf9a3bbc68e14980aa4f2afd4c8",
 j23:"3c5d03813c125d4437bcf0a21a49a1424ab61a0d2b194ea1409b2e8edd2dabaa",
 reactions:"e90a927ee4249156a2dd54d5f2f21b7590772cdfef00d1011f89e122c6045f16"});
const own=new WeakMap();
export const loadOriginalRenjiDash=o=>load("dash",o);
export const loadOriginalRenjiMotion=o=>load("motion",o),loadOriginalRenjiFirstJ=o=>load("j1",o),loadOriginalRenjiReactions=o=>load("reactions",o);
export const isOriginalRenjiMotion=p=>own.get(p)==="motion",isOriginalRenjiDash=p=>own.get(p)==="dash",isOriginalRenjiFirstJ=p=>own.get(p)==="j1",isOriginalRenjiReactions=p=>own.get(p)==="reactions";
export const loadOriginalRenjiJ23=o=>load("j23",o),isOriginalRenjiJ23=p=>own.get(p)==="j23";
export const loadOriginalRenjiDirectionJ=o=>load("direction-j",o),isOriginalRenjiDirectionJ=p=>own.get(p)==="direction-j";
export const loadOriginalRenjiGroundU=o=>load("ground-u",o),isOriginalRenjiGroundU=p=>own.get(p)==="ground-u";
export const loadOriginalRenjiDownU=o=>load("down-u",o),isOriginalRenjiDownU=p=>own.get(p)==="down-u";
export const loadOriginalRenjiAir=o=>load("air",o),isOriginalRenjiAir=p=>own.get(p)==="air";
export const loadOriginalRenjiGroundBisha=o=>load("ground-bisha",o),isOriginalRenjiGroundBisha=p=>own.get(p)==="ground-bisha";
export const loadOriginalRenjiUpperBisha=o=>load("upper-bisha",o),isOriginalRenjiUpperBisha=p=>own.get(p)==="upper-bisha";
export const loadOriginalRenjiSuperBisha=o=>load("super-bisha",o),isOriginalRenjiSuperBisha=p=>own.get(p)==="super-bisha";
const identity=[65536,0,0,65536,0,0];
const transform=(ctx,[a,b,c,d,tx,ty])=>ctx.transform(a/65536,b/65536,c/65536,d/65536,tx/20,ty/20);
const point=([a,b,c,d,tx,ty],x,y)=>[(a*x+c*y)/65536+tx/20,(b*x+d*y)/65536+ty/20];
const valid=(x,y,face)=>Number.isFinite(x)&&Number.isFinite(y)&&[1,-1].includes(face);
async function load(group,{signal,firstJ,j23,groundU,groundBisha}={}){
 if(group==="upper-bisha"&&!isOriginalRenjiGroundBisha(groundBisha))return null;
 if(group==="air"&&!isOriginalRenjiGroundU(groundU))return null;
 if(group==="j23"&&!isOriginalRenjiFirstJ(firstJ))return null;
 if(["direction-j","ground-u","down-u"].includes(group)&&!isOriginalRenjiJ23(j23))return null;
 const url=new URL("../assets/stock-renji-"+group+"/",import.meta.url),image=new Map(),audio=new Map(),voices=new Map();
 const bytes=async(path,type,limit,pin)=>{
   const raw=await readWinnerAssetBytes(new URL(path,url),type,limit,{signal});
   if(await winnerDigest(raw)!==pin)throw Error("Renji source pin"); return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder().decode(await bytes("manifest.json","application/json",group==="ground-bisha"?33680:group==="super-bisha"?24315:20000,pins[group])));
  if(m.schema!=="renji-"+group+"/v1"||m.actor!==696||m.source!=="910797ef738ab44ddd515015183ff3ecfc76d03f638520a7ec4944958ec5b1fd"||m.outer.join()!=="65536,0,0,65582,-10,-469")throw Error("Renji identity");
  if(group==="dash"&&m.shadow?.offset.join()!=="0,0,255")throw Error("Renji original shadow offset");
  for(const [key,info] of Object.entries({actor:m.atlas,...m.faces,...(group==="dash"?{shadow:m.shadow}:{})})){
   const b=await bytes(info.path,"image/png",group==="super-bisha"?240508:100000,info.sha256),im=await createImageBitmap(new Blob([b],{type:"image/png"}));
   image.set(key,im);if(im.width!==info.width||im.height!==info.height)throw Error("Renji image dimensions");
  }
  for(const [key,info] of Object.entries({...m.audio,...m.voices})){
   const map=Object.hasOwn(m.voices,key)?voices:audio,f=map===voices?key:+key;
   const b=await bytes(info.path,"audio/wav",info.bytes,info.sha256);
   const pcm=await new OfflineAudioContext(info.channels,1,info.hz).decodeAudioData(b.buffer);
   if(pcm.numberOfChannels!==info.channels||pcm.sampleRate!==info.hz||pcm.length!==info.count)throw Error("Renji PCM dimensions");
   if(info.levels){
    const stereo=new AudioBuffer({length:pcm.length,sampleRate:info.hz,numberOfChannels:2});
    info.levels.forEach((level,c)=>{const out=stereo.getChannelData(c),raw=pcm.getChannelData(0);for(let i=0;i<out.length;i++)out[i]=raw[i]*level/32768;});
    map.set(f,stereo);
   }else map.set(f,pcm);
  }
  if(group==="j23"){
    if(m.reuse?.[154]?.j1!==135||m.reuse?.[154]?.soundId!==57||m.reuse?.[182]?.own!==176||m.reuse?.[182]?.soundId!==73||!firstJ.sound(135)||!audio.has(176))throw Error("Wrong original Renji repeated sound");
    audio.set(154,firstJ.sound(135));audio.set(182,audio.get(176));
  }
  if(group==="direction-j"){
    if(m.reuse?.[208]?.j23!==175||m.reuse?.[208]?.soundId!==112||!j23.sound(175))throw Error("Wrong original Renji direction J repeat");
    audio.set(208,j23.sound(175));
  }
  if(group==="ground-u"){
    if(m.reuse?.[297]?.j23!==175||m.reuse?.[297]?.soundId!==112||m.reuse?.[299]?.j23!==176||m.reuse?.[299]?.soundId!==73)throw Error("Wrong original Renji U repeats");
    audio.set(297,j23.sound(175));audio.set(299,j23.sound(176));
    const full=j23.sound(154),events=[383,391,397,405];
    if(full.numberOfChannels!==1||full.sampleRate!==44100||full.length!==8064||
      !events.every(f=>m.reuse[f]?.j23===154&&m.reuse[f]?.soundId===57&&m.reuse[f]?.inPoint===5286))throw Error("Renji U original in-point");
    const clipped=new AudioBuffer({length:2778,sampleRate:44100,numberOfChannels:1});
    clipped.copyToChannel(full.getChannelData(0).subarray(5286),0);for(const f of events)audio.set(f,clipped);
  }
  if(group==="air"){
    if(m.reuse?.[87]?.groundU!==383||m.reuse[87].inPoint!==5286||m.reuse?.[107]?.j23!==176||!groundU.sound(383)||!groundU.sound(299))throw Error("Wrong original Renji air cues");
    audio.set(87,groundU.sound(383));audio.set(107,groundU.sound(299));
  }
  if(group==="upper-bisha"){
   const a=m.attacker;
   if(a.symbol!==359||a.instance!=="dao"||a.spawnFrame!==637||a.removeBeforeFrame!==40||a.attachment.join()!=="65536,0,0,65536,2699,-416"||m.children[358]?.length!==30||m.reuse?.[613]?.groundBisha!==481||m.reuse?.[613]?.soundId!==331||!groundBisha.sound(481))throw Error("Wrong original Renji upper I");
   audio.set(613,groundBisha.sound(481));
  }
  if(group==="down-u"){
    const a=m.attacker;
    if(a.symbol!==283||a.instance!=="zz1"||a.spawnFrame!==336||a.removeBeforeFrame!==36||a.attachment.join()!=="65536,0,0,65536,2375,446"||
      m.reuse?.[336]?.j23!==176||m.reuse?.[336]?.soundId!==73||!j23.sound(176))throw Error("Wrong original Renji detached U");
    audio.set(336,j23.sound(176));
  }
  if(signal?.aborted)throw Error("cancelled");
  const row=f=>Number.isInteger(f)&&Object.hasOwn(m.rows,f)?m.rows[f]:null;
  const detachedRow=f=>Number.isInteger(f)&&m.attacker&&Object.hasOwn(m.attacker.rows,f)?m.attacker.rows[f]:null;
  function box(mark,outer,x,y,face){
   if(!image.size||!mark||!valid(x,y,face))return null;
   const corners=[[0,0],[1319/20,0],[0,810/20],[1319/20,810/20]].map(p=>point(outer,...point(mark,...p)));
   const xx=corners.map(p=>x+face*p[0]),yy=corners.map(p=>y+p[1]);
   return {x:Math.min(...xx),y:Math.min(...yy),width:Math.max(...xx)-Math.min(...xx),height:Math.max(...yy)-Math.min(...yy)};
  }
  function drawLayers(ctx,layers,outer,x,y,face,childTick,shadow,bladeTicks=null,tint=null){
    const art=image.get(shadow?"shadow":"actor"),im=art&&tint?tint(art):art;
    if(!layers||!im||!valid(x,y,face)||!Number.isSafeInteger(childTick)||childTick<0)return false;
    ctx.save();
    try{ctx.translate(x,y);ctx.scale(face,1);transform(ctx,outer);
     for(const [sym,mat,alpha,depth] of layers){
      const tick=depth==null?childTick:bladeTicks[depth];
      const chain=m.children[sym],[leaf,nested]=chain[tick%chain.length],[sx,sy,w,h,ox,oy]=m.cells[leaf];
      ctx.save();try{transform(ctx,mat);transform(ctx,nested);ctx.globalAlpha*=alpha/256;ctx.drawImage(im,sx,sy,w,h,ox,oy,w,h);}finally{ctx.restore();}
     }
    }finally{ctx.restore();}
    return true;
  }
  const pack=Object.freeze({
   face:role=>image.get(role)??null,sound:f=>audio.get(f)??null,voice:key=>["hurt","hurt1","hurtFly","fly","die"].includes(key)?voices.get("hurt")??null:null,
   bodyArea:(f,x,y,face)=>box(row(f)?.[1],m.outer,x,y,face),attackArea:(f,x,y,face)=>box(row(f)?.[2],m.outer,x,y,face),
   draw:(ctx,f,x,y,face,childTick=0,shadow=false,{tint}={})=>drawLayers(ctx,row(f)?.[0],m.outer,x,y,face,childTick,shadow,null,tint),
   ...(group==="upper-bisha"?{
    detachedAttackArea:(f,x,y,face)=>box(detachedRow(f)?.[2],identity,x,y,face),
    bladeDepths:f=>Object.freeze((detachedRow(f)?.[0]??[]).map(r=>r[3])),
    drawDetached(ctx,f,x,y,face,bladeTicks){const layers=detachedRow(f)?.[0];if(!layers||!bladeTicks||layers.some(r=>!Number.isInteger(bladeTicks[r[3]])||bladeTicks[r[3]]<0))return false;return drawLayers(ctx,layers,identity,x,y,face,0,false,bladeTicks);},
   }:{}),
   ...(group==="down-u"?{
    detachedSpawnOffsetY:(m.outer[5]+m.attacker.attachment[5])/20,
    detachedAttackArea:(f,x,y,face)=>box(detachedRow(f)?.[2],identity,x,y,face),
    drawDetached:(ctx,f,x,y,face)=>drawLayers(ctx,detachedRow(f)?.[0],identity,x,y,face,0,false),
   }:{}),
   dispose(){if(own.delete(pack)){for(const im of image.values())im.close();image.clear();audio.clear();voices.clear();}}
  });
  own.set(pack,group);return pack;
 }catch{for(const im of image.values())im.close();return null;}
}
