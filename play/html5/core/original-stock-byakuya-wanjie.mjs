// Bankai outer F3 #1054. Authored alpha and blur baked for the defeat sequence.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const pins=Object.freeze({"reactions":"7929b87267430c05fb51d51d8c68e0429a39c20ec5685903e66f282368c5f78f","dash":"6e398f2255af0384b779aeaaf1fed0426f7ef5ed6bbb0d70b21be03f1da6e26f","j1":"04a08abcae7d8b435f787965fd77a112988ea8cd47d9b1f89a802b1f8998eedd","motion":"e171f94933d5d2638f01f7b611168dec7f15f1073a30716662396062351d1393"});
const own=new WeakMap();
export const loadOriginalByakuyaWanjieDash=o=>load("dash",o),isOriginalByakuyaWanjieDash=p=>own.get(p)==="dash";
export const loadOriginalByakuyaWanjieMotion=o=>load("motion",o),loadOriginalByakuyaWanjieFirstJ=o=>load("j1",o),loadOriginalByakuyaWanjieReactions=o=>load("reactions",o);
export const isOriginalByakuyaWanjieMotion=p=>own.get(p)==="motion",isOriginalByakuyaWanjieFirstJ=p=>own.get(p)==="j1",isOriginalByakuyaWanjieReactions=p=>own.get(p)==="reactions";
const transform=(ctx,[a,b,c,d,tx,ty])=>ctx.transform(a/65536,b/65536,c/65536,d/65536,tx/20,ty/20);
const point=([a,b,c,d,tx,ty],x,y)=>[(a*x+c*y)/65536+tx/20,(b*x+d*y)/65536+ty/20];
const valid=(x,y,face)=>Number.isFinite(x)&&Number.isFinite(y)&&[1,-1].includes(face);
async function load(group,{signal}={}){
 const url=new URL("../assets/stock-byakuya-wanjie-"+group+"/",import.meta.url),image=new Map(),audio=new Map();
 const bytes=async(path,type,limit,pin)=>{
   const raw=await readWinnerAssetBytes(new URL(path,url),type,limit,{signal});
   if(await winnerDigest(raw)!==pin)throw Error("ByakuyaWanjie source pin"); return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder().decode(await bytes("manifest.json","application/json",64000,pins[group])));
  if(m.schema!=="byakuya-wanjie-"+group+"/v1"||m.actor!==1054||m.source!=="ec4a15a10168a533094d4e9911af78d983d2c7f3c4a5f5c63f9b80932f80e043"||m.outer.join()!=="65536,0,0,65536,-122,-533")throw Error("ByakuyaWanjie identity");
  for(const [key,info] of Object.entries({actor:m.atlas,...m.faces})){
   const b=await bytes(info.path,"image/png",400000,info.sha256),im=await createImageBitmap(new Blob([b],{type:"image/png"}));
   image.set(key,im);if(im.width!==info.width||im.height!==info.height)throw Error("ByakuyaWanjie image dimensions");
  }
  for(const [key,info] of Object.entries(m.audio)){
   const map=audio,f=+key;
   const b=await bytes(info.path,"audio/wav",info.bytes,info.sha256);
   const pcm=await new OfflineAudioContext(info.channels,1,info.hz).decodeAudioData(b.buffer);
   if(pcm.numberOfChannels!==info.channels||pcm.sampleRate!==info.hz||pcm.length!==info.count)throw Error("ByakuyaWanjie PCM dimensions");
   map.set(f,pcm);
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
   face:role=>image.get(role)??null,sound:f=>audio.get(f)??null,voice:()=>null,
   bodyArea:(f,x,y,face)=>box(1,f,x,y,face),attackArea:(f,x,y,face)=>box(2,f,x,y,face),
   draw(ctx,f,x,y,face,childTick=0,petalTick=childTick){
    const layers=row(f)?.[0],im=image.get("actor");
    if(!layers||!im||!valid(x,y,face)||!Number.isSafeInteger(childTick)||childTick<0||!Number.isSafeInteger(petalTick)||petalTick<0)return false;
    ctx.save();
    try{ctx.translate(x,y);ctx.scale(face,1);transform(ctx,m.outer);
     for(const [sym,mat,alpha] of layers){
      const chain=m.children[sym],[leaf,nested]=chain[(sym===657?petalTick:childTick)%chain.length],[sx,sy,w,h,ox,oy]=m.cells[leaf];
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
