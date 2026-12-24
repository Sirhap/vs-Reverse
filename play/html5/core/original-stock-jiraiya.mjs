// Ordinary Jiraiya #371. Source ClipDepth masks 23→25 are vector polygons.
// Never paint the original giant full sheet without its authored crop.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const pins=Object.freeze({dash:"763f58b6fb220d6160e193aeace5f995df03f1233fc76ddb809b6f89247691d3",motion:"3edf537ff447694ef1aa090486a6a0e2104957d6ffb2d02c2dbd37c6672badf2",
 j1:"eaa31d31fcae6b59d2ad19a827bcab7c8a2a44fe7f673389e5c0f55b1d310a32",
 reactions:"220b968437f3285af9d2d2c268b55042004184a70c83a779e33996f84206ceea"});
const own=new WeakMap();
export const loadOriginalJiraiyaDash=o=>load("dash",o);
export const loadOriginalJiraiyaMotion=o=>load("motion",o),loadOriginalJiraiyaFirstJ=o=>load("j1",o),loadOriginalJiraiyaReactions=o=>load("reactions",o);
export const isOriginalJiraiyaMotion=p=>own.get(p)==="motion",isOriginalJiraiyaDash=p=>own.get(p)==="dash",isOriginalJiraiyaFirstJ=p=>own.get(p)==="j1",isOriginalJiraiyaReactions=p=>own.get(p)==="reactions";
const transform=(ctx,[a,b,c,d,tx,ty])=>ctx.transform(a/65536,b/65536,c/65536,d/65536,tx/20,ty/20);
const point=([a,b,c,d,tx,ty],x,y)=>[(a*x+c*y)/65536+tx/20,(b*x+d*y)/65536+ty/20];
const valid=(x,y,face)=>Number.isFinite(x)&&Number.isFinite(y)&&[1,-1].includes(face);
async function load(group,{signal}={}){
 const url=new URL("../assets/stock-jiraiya-"+group+"/",import.meta.url),image=new Map(),audio=new Map(),voices=new Map();
 const bytes=async(path,type,limit,pin)=>{
   const raw=await readWinnerAssetBytes(new URL(path,url),type,limit,{signal});
   if(await winnerDigest(raw)!==pin)throw Error("Jiraiya source pin"); return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder().decode(await bytes("manifest.json","application/json",20000,pins[group])));
  if(m.schema!=="jiraiya-"+group+"/v1"||m.actor!==371||m.source!=="143b5c8d337e29fd94bfdb2155fdb15aa8332b26a70659f97b962f101ae925f1"||m.outer.join()!=="47114,0,0,49323,-13,-338")throw Error("Jiraiya identity");
  for(const [key,info] of Object.entries({actor:m.atlas,...m.faces})){
   const b=await bytes(info.path,"image/png",200000,info.sha256),im=await createImageBitmap(new Blob([b],{type:"image/png"}));
   image.set(key,im);if(im.width!==info.width||im.height!==info.height)throw Error("Jiraiya image dimensions");
  }
  for(const [key,info] of Object.entries({...m.audio,...m.voices})){
   const map=Object.hasOwn(m.voices,key)?voices:audio,f=map===voices?key:+key;
   const b=await bytes(info.path,"audio/wav",info.bytes,info.sha256);
   const pcm=await new OfflineAudioContext(1,1,info.hz).decodeAudioData(b.buffer);
   if(pcm.numberOfChannels!==1||pcm.sampleRate!==info.hz||pcm.length!==info.count)throw Error("Jiraiya PCM dimensions");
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
  const masks=new Map(Object.entries(m.masks).map(([id,points])=>{
   const path=new Path2D();points.forEach(([mx,my],i)=>i===0?path.moveTo(mx/20,my/20):path.lineTo(mx/20,my/20));path.closePath();
   return [+id,path];
  }));
  const pack=Object.freeze({
   face:role=>image.get(role)??null,sound:f=>audio.get(f)??null,voice:key=>["hurt","hurt1","hurtFly","fly","die"].includes(key)?voices.get("hurt")??null:null,
   bodyArea:(f,x,y,face)=>box(1,f,x,y,face),attackArea:(f,x,y,face)=>box(2,f,x,y,face),
   draw(ctx,f,x,y,face,childTick=0){
    const layers=row(f)?.[0],im=image.get("actor");
    if(!layers||!im||!valid(x,y,face)||!Number.isSafeInteger(childTick)||childTick<0)return false;
    ctx.save();
    try{ctx.translate(x,y);ctx.scale(face,1);transform(ctx,m.outer);
     for(const [depth,sym,mat,alpha] of layers){
      const chain=m.children[sym],[leaf,nested]=chain[childTick%chain.length],[sx,sy,w,h,ox,oy]=m.cells[leaf];
      ctx.save();try{
       // Clip uses the depth mask's affine transform, not the bitmap
       // placement or its bounding rectangle. Solid vector mask opacity
       // does not multiply the masked actor's own alpha.
       for(const [start,end,id,maskMatrix] of row(f)[3]){
        if(depth<=start||depth>end)continue;
        const initial=ctx.getTransform();transform(ctx,maskMatrix);
        ctx.clip(masks.get(id),"evenodd");ctx.setTransform(initial);
       }
       transform(ctx,mat);transform(ctx,nested);ctx.globalAlpha*=alpha/256;ctx.drawImage(im,sx,sy,w,h,ox,oy,w,h);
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
