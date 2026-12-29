// Ordinary Kenpachi #503. Source ClipDepth masks 23→25 are vector polygons.
// Never omit the concave victory clip from F1202–1220.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const pins=Object.freeze({guard:"2083401962f4271e9ad223145b91c2eef9ab466f7af3d8af3a3e02501269baeb","super-opening":"7d200553b0e7cabbb89af81d5b0144e64fa95718c7eacc0ada512e0e4d041616","super-hit":"49218f08239c91e72bafb278774314dd8d1b087132191e44fd47d2c4c5162572","neutral-bisha":"c74d330e62f21a9b40b3c82b9f53010c9ad91b04c47be424c9f092b8cc7754d3","upper-bisha":"4d660ae83113af976ab2335e1b2ebeadeb2ff3000fe9686c3d54572670842c9c",throw1:"e26810aca40884ec8b02ec245a2dd3eac626f7a6fc4bfff4a35ae8682fd69fe3",throw2:"19f97c8ccdc07708fe038532f03c04f3703eb597dd1df78601d6f151cc613cc5","air-u":"b887893669b911973a5044f575739e2598acb7f155f18cb2c145d31184bfeeff","air-j":"e8a8888fd473a153fb81c3b5fd12d3c3c28e97417375fc988cdecbc1244aca36",dash:"9cf8adbed59cb31014f8c13f0208971d8780d8ab344bdf5f91de93eab2942d6a",motion:"cf9c52efb52929e61ca5ee2b510722dc7702a9356964a24c0c19094fde2b86aa",
 "down-j":"472d99983a9f9b53dd09ea6cc7839a4d41fa01d63e8e7976012c944c1bddbea9","up-j":"6e3e92840eba8a70fc308006a5250de64e823ca576721b4f163347e6c70e9e49","up-j-22":"e72fef55c011b4eaf9f7a559d90fb8628a2dce63e6691d988038b8ed871e297f",u:"e89dfc02894c2bcbac665889ddda454fefdeb46f48a4b8d4a56aee192d50eeee","down-u":"ebfab87d23c1780a230e65148d2563ae5444384467fd14e43b58091cec26b234","down-u-21":"c319192112d8fe80c3c74c5fe5f33c7349b88151a5502600788cf938ba432f66","up-u":"2491e54762477e3aa764bccd57ff1027489fdd24050331dc8004b9d3810fab44",chain:"8ac1c54ee34f722515a50e38abf74641907c0033d0fbb3d9252501524a4d113d",j1:"6be30eac8c8044809450b6eb4126314c0b76bfa9a406e733571da912d94f470c",
 reactions:"29e79994486efa9f6bfc68e5c718c315744e2887af75ebeab8272a32afd289af"});
const own=new WeakMap();
const groundGroups=Object.freeze(["down-j","up-j","up-j-22","u","down-u","down-u-21","up-u"]);
export const loadOriginalKenpachiGround=(g,o)=>groundGroups.includes(g)?load(g,o):null,isOriginalKenpachiGround=(p,g)=>groundGroups.includes(g)&&own.get(p)===g;
export const loadOriginalKenpachiGuard=options=>load("guard",options),isOriginalKenpachiGuard=p=>own.get(p)==="guard";
const superGroups=["super-opening","super-hit"];
export const loadOriginalKenpachiSuper=(group,options)=>superGroups.includes(group)?load(group,options):null,isOriginalKenpachiSuper=(p,group)=>superGroups.includes(group)&&own.get(p)===group;
const bishaGroups=["neutral-bisha","upper-bisha"];
export const loadOriginalKenpachiBisha=(g,o)=>bishaGroups.includes(g)?load(g,o):null,isOriginalKenpachiBisha=(p,g)=>bishaGroups.includes(g)&&own.get(p)===g;
export const loadOriginalKenpachiThrow=(n,o)=>[1,2].includes(n)?load("throw"+n,o):null,isOriginalKenpachiThrow=(p,n)=>[1,2].includes(n)&&own.get(p)==="throw"+n;
export const loadOriginalKenpachiAirU=o=>load("air-u",o),isOriginalKenpachiAirU=p=>own.get(p)==="air-u";
export const loadOriginalKenpachiAirJ=o=>load("air-j",o),isOriginalKenpachiAirJ=p=>own.get(p)==="air-j";
export const loadOriginalKenpachiChain=o=>load("chain",o),isOriginalKenpachiChain=p=>own.get(p)==="chain";
export const loadOriginalKenpachiDash=o=>load("dash",o),isOriginalKenpachiDash=p=>own.get(p)==="dash";
export const loadOriginalKenpachiMotion=o=>load("motion",o),loadOriginalKenpachiFirstJ=o=>load("j1",o),loadOriginalKenpachiReactions=o=>load("reactions",o);
export const isOriginalKenpachiMotion=p=>own.get(p)==="motion",isOriginalKenpachiFirstJ=p=>own.get(p)==="j1",isOriginalKenpachiReactions=p=>own.get(p)==="reactions";
const transform=(ctx,[a,b,c,d,tx,ty])=>ctx.transform(a/65536,b/65536,c/65536,d/65536,tx/20,ty/20);
const point=([a,b,c,d,tx,ty],x,y)=>[(a*x+c*y)/65536+tx/20,(b*x+d*y)/65536+ty/20];
const valid=(x,y,face)=>Number.isFinite(x)&&Number.isFinite(y)&&[1,-1].includes(face);
async function load(group,{signal}={}){
 const url=new URL("../assets/stock-kenpachi-"+group+"/",import.meta.url),image=new Map(),audio=new Map(),voices=new Map();
 const bytes=async(path,type,limit,pin)=>{
   const raw=await readWinnerAssetBytes(new URL(path,url),type,limit,{signal});
   if(await winnerDigest(raw)!==pin)throw Error("Kenpachi source pin"); return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder().decode(await bytes("manifest.json","application/json",group==="super-hit"?40000:20000,pins[group])));
  if(m.schema!=="kenpachi-"+group+"/v1"||m.actor!==503||m.source!=="3cc7d6c3c9f40ade354bf09f2b574fbd6c7a7ee5803d860c2e8d59d68c2eaa4f"||m.outer.join()!=="65536,0,0,65582,-13,-478")throw Error("Kenpachi identity");
  for(const [key,info] of Object.entries({actor:m.atlas,...m.faces})){
   const b=await bytes(info.path,"image/png",["upper-bisha","super-hit"].includes(group)&&key==="actor"?600000:200000,info.sha256),im=await createImageBitmap(new Blob([b],{type:"image/png"}));
   image.set(key,im);if(im.width!==info.width||im.height!==info.height)throw Error("Kenpachi image dimensions");
  }
  for(const [key,info] of Object.entries({...m.audio,...m.voices})){
   const map=Object.hasOwn(m.voices,key)?voices:audio,f=map===voices?key:+key;
   const b=await bytes(info.path,"audio/wav",info.bytes,info.sha256);
   const pcm=await new OfflineAudioContext(info.channels,1,info.hz).decodeAudioData(b.buffer);
   if(pcm.numberOfChannels!==info.channels||pcm.sampleRate!==info.hz||pcm.length!==info.count)throw Error("Kenpachi PCM dimensions");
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
   face:role=>image.get(role)??null,sound:f=>audio.get(f)??null,
   soundSegment:f=>{const b=audio.get(f),i=m.audio[f];if(!b||!i?.inPoint44)return null;const offset=i.inPoint44/44100;return Object.freeze({offset,duration:b.duration-offset});},
   attackLabel:f=>row(f)?.[4]??null,soundCues:f=>Object.freeze([...(m.cues?.[f]??(audio.has(f)?[f]:[]))]),voice:key=>["hurt","hurt1","hurtFly","fly","die"].includes(key)?voices.get("hurt")??null:null,
   bodyArea:(f,x,y,face)=>box(1,f,x,y,face),attackArea:(f,x,y,face)=>box(2,f,x,y,face),
   draw(ctx,f,x,y,face,childTick=0){
    const layers=row(f)?.[0],im=image.get("actor");
    if(!layers||!im||!valid(x,y,face)||!Number.isSafeInteger(childTick)||childTick<0)return false;
    ctx.save();
    try{ctx.translate(x,y);ctx.scale(face,1);transform(ctx,m.outer);
     for(const [depth,sym,mat,alpha,blend] of layers){
      const chain=m.children[sym],[leaf,nested]=chain[m.childStops?.[sym]?Math.min(childTick,m.childStops[sym]-1):childTick%chain.length],[sx,sy,w,h,ox,oy]=m.cells[leaf];
      ctx.save();try{
       // Clip uses the depth mask's affine transform, not the bitmap
       // placement or its bounding rectangle. Solid vector mask opacity
       // does not multiply the masked actor's own alpha.
       for(const [start,end,id,maskMatrix] of row(f)[3]){
        if(depth<=start||depth>end)continue;
        const initial=ctx.getTransform();transform(ctx,maskMatrix);
        ctx.clip(masks.get(id),"evenodd");ctx.setTransform(initial);
       }
       transform(ctx,mat);transform(ctx,nested);ctx.globalAlpha*=alpha/256;if(blend==="hard-light"||blend==="screen"||blend==="lighten")ctx.globalCompositeOperation=blend;ctx.drawImage(im,sx,sy,w,h,ox,oy,w,h);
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
