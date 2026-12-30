// Didala F2 #524: straight-RGB authored white transformation variants, nested placement clocks and native PCM.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const pins=Object.freeze({dash:"e08ee1cc0d3fc40772332587c4589eea0b33ca095ef80e52bb23b01e9e78ccbf",motion:"cd90cb6eba41d11d377f0fd2b7421e8333472ab0cc1b56c906b36bc2f0d50ebe",
 throw1:"b7b15ce38eec8c77c0bd204b32aa103160d59097bf4de9b450f2030dad1cb942",
 throw2:"36c368b2398e0e066cfc3a9cff27309c9f2529735df87b6816d10ac7776bfb68",
 "air-u":"ec8027684643f3bbb08fe6de0cd079df21bb68ca66d5df09986a6529c5120964",
 "air-j":"950e63d5ba9a873582be8c6e685c909844dacbe39e7033cad5ab92adb846f515",
 "ground-u":"43a75810a6e3f6f14523e909c7eaa83caaa27593040574d058fb874cb3d58b02",
 "direction-j":"1f2191feb5550ffda17712043e5406746c7ec2ed833d392b6b036eece4e8b11b",
 chain:"925f2f81d0d48e3289ac52cf9a08c9ee0504515da4027195596f46b15c03e186",
 j1:"675c3c8bdba5b7c2791c8b3ec71f8c572f2ce36951c94ceb537141dc4044c107",
 reactions:"3bc608255dc17adb021845e56abc94c59d0a9ddb875c3c0c36e7384c726dfea8",
 bisha:"54d2a400b8ffa0b26bf1274a7bbbe0eaa242714f68a3e5d1ba43fe7c4ed95608",
 "bisha-up":"fe811f6de6a6715cd27761960ae4bc21211906961c233865d9025ef7eefd38b3",
 "bisha-super":"a1bb01186b083f2ae4b196d6a076fe4ee7412383514a3049f7711277732d8890"});
const own=new WeakMap();
export const loadOriginalDidalaThrow1=o=>load("throw1",o),isOriginalDidalaThrow1=p=>own.get(p)==="throw1";
export const loadOriginalDidalaThrow2=o=>load("throw2",o),isOriginalDidalaThrow2=p=>own.get(p)==="throw2";
export const loadOriginalDidalaAirU=o=>load("air-u",o),isOriginalDidalaAirU=p=>own.get(p)==="air-u";
export const loadOriginalDidalaAirJ=o=>load("air-j",o),isOriginalDidalaAirJ=p=>own.get(p)==="air-j";
export const loadOriginalDidalaDash=o=>load("dash",o),loadOriginalDidalaChain=o=>load("chain",o),loadOriginalDidalaDirectionJ=o=>load("direction-j",o),loadOriginalDidalaGroundU=o=>load("ground-u",o);
export const loadOriginalDidalaMotion=o=>load("motion",o),loadOriginalDidalaFirstJ=o=>load("j1",o),loadOriginalDidalaReactions=o=>load("reactions",o);
export const isOriginalDidalaMotion=p=>own.get(p)==="motion",isOriginalDidalaDash=p=>own.get(p)==="dash",isOriginalDidalaFirstJ=p=>own.get(p)==="j1",isOriginalDidalaReactions=p=>own.get(p)==="reactions",isOriginalDidalaChain=p=>own.get(p)==="chain",isOriginalDidalaDirectionJ=p=>own.get(p)==="direction-j",isOriginalDidalaGroundU=p=>own.get(p)==="ground-u";
export const loadOriginalDidalaBisha=o=>load("bisha",o),isOriginalDidalaBisha=p=>own.get(p)==="bisha";
export const loadOriginalDidalaBishaUp=o=>load("bisha-up",o),isOriginalDidalaBishaUp=p=>own.get(p)==="bisha-up";
export const loadOriginalDidalaBishaSuper=o=>load("bisha-super",o),isOriginalDidalaBishaSuper=p=>own.get(p)==="bisha-super";
const transform=(ctx,[a,b,c,d,tx,ty])=>ctx.transform(a/65536,b/65536,c/65536,d/65536,tx/20,ty/20);
const point=([a,b,c,d,tx,ty],x,y)=>[(a*x+c*y)/65536+tx/20,(b*x+d*y)/65536+ty/20];
const valid=(x,y,face)=>Number.isFinite(x)&&Number.isFinite(y)&&[1,-1].includes(face);
async function load(group,{signal}={}){
 const url=new URL("../assets/stock-didala-"+group+"/",import.meta.url),image=new Map(),audio=new Map(),voices=new Map();
 const bytes=async(path,type,limit,pin)=>{
   const raw=await readWinnerAssetBytes(new URL(path,url),type,limit,{signal});
   if(await winnerDigest(raw)!==pin)throw Error("Didala source pin"); return raw;
 };
 try{
  const bisha=group==="bisha"||group==="bisha-up"||group==="bisha-super";
  const m=JSON.parse(new TextDecoder().decode(await bytes("manifest.json","application/json",bisha?200000:20000,pins[group])));
  if(m.schema!=="didala-"+group+"/v1"||m.actor!==524||m.source!=="3af9755efc048c4d68229105d9faf77080d98df4e7abd94d87d1e3c796ef78c7"||m.outer.join()!=="65536,0,0,65582,-13,-478")throw Error("Didala identity");
  for(const [key,info] of Object.entries({actor:m.atlas,...m.faces})){
   const b=await bytes(info.path,"image/png",bisha?5000000:100000,info.sha256),im=await createImageBitmap(new Blob([b],{type:"image/png"}));
   image.set(key,im);if(im.width!==info.width||im.height!==info.height)throw Error("Didala image dimensions");
  }
  for(const [key,info] of Object.entries({...m.audio,...m.voices})){
   const map=Object.hasOwn(m.voices,key)?voices:audio,f=map===voices?key:+key;
   const b=await bytes(info.path,"audio/wav",info.bytes,info.sha256);
   const pcm=await new OfflineAudioContext(info.channels,1,info.hz).decodeAudioData(b.buffer);
   if(pcm.numberOfChannels!==info.channels||pcm.sampleRate!==info.hz||pcm.length!==info.count)throw Error("Didala PCM dimensions");
   if(info.levels){
    const stereo=new AudioBuffer({length:pcm.length,sampleRate:info.hz,numberOfChannels:2});
    info.levels.forEach((level,c)=>{const out=stereo.getChannelData(c),raw=pcm.getChannelData(0);for(let i=0;i<out.length;i++)out[i]=raw[i]*level/32768;});
    map.set(f,stereo);
   }else if(info.outPoint44){
    const end=info.outPoint44*info.hz/44100;
    if(!Number.isInteger(end)||end<=0||end>pcm.length)throw Error("Didala StartSound OutPoint");
    const clip=new AudioBuffer({length:end,sampleRate:info.hz,numberOfChannels:pcm.numberOfChannels});
    for(let ch=0;ch<pcm.numberOfChannels;ch++)clip.copyToChannel(pcm.getChannelData(ch).subarray(0,end),ch);
    map.set(f,clip);
   }else if(info.inPoint44){
    const skip=info.inPoint44*info.hz/44100;if(!Number.isInteger(skip)||skip<0||skip>=pcm.length)throw Error("Didala StartSound InPoint");
    const tail=new AudioBuffer({length:pcm.length-skip,sampleRate:info.hz,numberOfChannels:pcm.numberOfChannels});for(let ch=0;ch<pcm.numberOfChannels;ch++)tail.copyToChannel(pcm.getChannelData(ch).subarray(skip),ch);map.set(f,tail);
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
   face:role=>image.get(role)??null,sound:m.cues?
    (f,channel=0)=>audio.get(m.cues[f]?.[channel])??null:f=>audio.get(f)??null,
   ...(m.cues?{soundCues:f=>Object.freeze(Object.hasOwn(m.cues,f)?[...m.cues[f]]:[])}:{}),
   voice:key=>["hurt","hurt1","hurtFly","fly","die"].includes(key)?voices.get("hurt")??null:null,
   bodyArea:(f,x,y,face)=>box(1,f,x,y,face),attackArea:(f,x,y,face)=>box(2,f,x,y,face),
   attackLabel:f=>image.size?row(f)?.[3]??null:null,
   draw(ctx,f,x,y,face,childTick=0){
    const layers=row(f)?.[0],im=image.get("actor");
    if(!layers||!im||!valid(x,y,face)||!Number.isSafeInteger(childTick)||childTick<0)return false;
    ctx.save();
    try{ctx.translate(x,y);ctx.scale(face,1);transform(ctx,m.outer);
     for(const [sym,mat,alpha,phase,blend] of layers){
      const chain=m.children[sym],item=chain[(f===1||f>=45&&f<50||f>=65&&f<70?childTick:phase)%chain.length];
      if(!item)continue;
      const [leaf,nested]=item,[sx,sy,w,h,ox,oy]=m.cells[leaf];
      ctx.save();try{if(blend)ctx.globalCompositeOperation=blend;transform(ctx,mat);transform(ctx,nested);ctx.globalAlpha*=alpha/256;ctx.drawImage(im,sx,sy,w,h,ox,oy,w,h);}finally{ctx.restore();}
     }
    }finally{ctx.restore();}
    return true;
   },
   ...(group==="ground-u"||group==="air-u"?{
    shotSeed(symbol,x,y,face){const shot=m.shots[symbol];if(!image.size||!shot||!valid(x,y,face))return null;return Object.freeze({symbol,x:x+face*shot.spawn[0]+shot.spawn[2],y:y+shot.spawn[1]+shot.spawn[3],bounds:Object.freeze([...shot.bounds])});},
    drawShot(ctx,symbol,frame,x,y,face){const rows=m.shots[symbol]?.rows,im=image.get("actor"),layers=rows?.[frame];if(!im||!layers||!valid(x,y,face))return false;ctx.save();try{ctx.translate(x,y);ctx.scale(face,1);for(const [leaf,mat] of layers){const [sx,sy,w,h,ox,oy]=m.cells[leaf];ctx.save();try{transform(ctx,mat);ctx.drawImage(im,sx,sy,w,h,ox,oy,w,h);}finally{ctx.restore();}}}finally{ctx.restore();}return true;}
   }:{}),
   dispose(){if(own.delete(pack)){for(const im of image.values())im.close();image.clear();audio.clear();voices.clear();}}
  });
  own.set(pack,group);return pack;
 }catch{for(const im of image.values())im.close();return null;}
}
