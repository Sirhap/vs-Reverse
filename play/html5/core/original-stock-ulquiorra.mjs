// Ulquiorra F2 #373. Preserve signed source affine registration, envelope gains and absence of dedicated hurt voices.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const pins=Object.freeze({"air-u":"ae036f17a6e0fe6ff594e10a49a2b0b35728012574b17ab623859049195cef35","air-j":"b14369e4f422e1ac8032c79f46069ccc1ace4ccf713565bcf4c115b2ae3071a6","wankai":"296873c1bc74f3c17d40376eafae30c319f5bffd560e558f0f70cba3b99437f0","guiren-opening":"18b6628cc39088181dfd1f5b9908fb420d218c381cf1031bb208592829172809","guiren-motion":"7d95df6161a7c3e8b23d166fd05a3eaff8a7dd0f10ae3ffbe3e355ddbc3875a6","guiren-reactions":"af37b4ba040bc8cfbc83ace14f72879dd6e004c53402e6ee3c5ccd5e9b46ecbd","guiren-j1":"789a578c0ed4d4394ec858ec72b4ca33e2c708de113ed7b0994c5eb4836bd386","super-bisha":"9a44e355f562d84ae99a1854eea377b8a0726fc6ff35ea8c3a725e82d89e003c","air-bisha":"9c0242de1548a8586d19b06aff5b2e8d3b832280630230396544041c1dedfcec","upper-bisha":"97de16bc16cb24f7513a3f92ba6b9a30e69ef166afbb0a8bea9f9597402fe060","throw1":"f3f3c2abc01062411597c74504aa606cc93f800efabdb68e92bf43fedbbfebce","throw2":"e12020b192dc5da69342f20ae01bb98d3e5af71ea18f0baa590663824a3445ef","neutral-bisha":"2dbe73dab96ba437ddef18bf73514b9dad7557ce224420be80a99fe8b37a0331","down-j":"6d83e752c965e0629e7eec34f44f6064e49c3a7b2764215bb780bdaa9008e932","up-j":"e613dc2420b53c49da9f9d5e28882a1b6c9508c60a344be75f65cb236db73344","u":"9868b2fac6f337feb2835a72e69e4b8b62379b64945f63b52c1cf0bb68a3d610","down-u":"ccd74e4137571822f138aab0f716d7b8187195c5bb3b6be782545a63877ce2d7","up-u":"b37dc8e314f0659f1c3964cdeb367266c7f28c20b3134c631968a33dad9e02a4","chain":"9e960de76f2e3afb4b6030b36abbcb4cc7c2a53bb870c2369f65996c3c890f5b","motion":"7ccf62aaa2e13b6bd506063674002f05120c2ab90ff41b0670ea3d629baa80e4","dash":"7ba7b8c799327e75d7c717346f4a10cf30c033fec030265e94ac338dc45ea55b","reactions":"cdc2144d87e5a7280cfd565d7f433c735245bc06ad025f80caf1e62583607071","j1":"a755584d8023855bc6cefacdcd60e1df9ab967605127684185c04e057f8b0511"});
const own=new WeakMap();
const WANKAI_GROUPS=Object.freeze(["wankai","guiren-opening","guiren-motion","guiren-j1","guiren-reactions"]);
export const loadOriginalUlquiorraWanKai=(group,o)=>WANKAI_GROUPS.includes(group)?load(group,o):null,isOriginalUlquiorraWanKai=(p,g)=>WANKAI_GROUPS.includes(g)&&own.get(p)===g;
export const ULQUIORRA_GROUND_GROUPS=Object.freeze(["down-j","up-j","u","down-u","up-u"]);
export const loadOriginalUlquiorraGround=(group,o)=>ULQUIORRA_GROUND_GROUPS.includes(group)?load(group,o):null,isOriginalUlquiorraGround=(p,g)=>ULQUIORRA_GROUND_GROUPS.includes(g)&&own.get(p)===g;
export const loadOriginalUlquiorraThrow=(kind,o)=>[1,2].includes(kind)?load("throw"+kind,o):null,isOriginalUlquiorraThrow=(p,kind)=>[1,2].includes(kind)&&own.get(p)==="throw"+kind;
export const loadOriginalUlquiorraSuperBisha=o=>load("super-bisha",o),isOriginalUlquiorraSuperBisha=p=>own.get(p)==="super-bisha";
export const loadOriginalUlquiorraAirU=o=>load("air-u",o),isOriginalUlquiorraAirU=p=>own.get(p)==="air-u";
export const loadOriginalUlquiorraAirJ=o=>load("air-j",o),isOriginalUlquiorraAirJ=p=>own.get(p)==="air-j";
export const loadOriginalUlquiorraAirBisha=o=>load("air-bisha",o),isOriginalUlquiorraAirBisha=p=>own.get(p)==="air-bisha";
export const loadOriginalUlquiorraUpperBisha=o=>load("upper-bisha",o),isOriginalUlquiorraUpperBisha=p=>own.get(p)==="upper-bisha";
export const loadOriginalUlquiorraNeutralBisha=o=>load("neutral-bisha",o),isOriginalUlquiorraNeutralBisha=p=>own.get(p)==="neutral-bisha";
export const loadOriginalUlquiorraChain=o=>load("chain",o),isOriginalUlquiorraChain=p=>own.get(p)==="chain";
export const loadOriginalUlquiorraDash=o=>load("dash",o),isOriginalUlquiorraDash=p=>own.get(p)==="dash";
export const loadOriginalUlquiorraMotion=o=>load("motion",o),loadOriginalUlquiorraFirstJ=o=>load("j1",o),loadOriginalUlquiorraReactions=o=>load("reactions",o);
export const isOriginalUlquiorraMotion=p=>own.get(p)==="motion",isOriginalUlquiorraFirstJ=p=>own.get(p)==="j1",isOriginalUlquiorraReactions=p=>own.get(p)==="reactions";
const transform=(ctx,[a,b,c,d,tx,ty])=>ctx.transform(a/65536,b/65536,c/65536,d/65536,tx/20,ty/20);
const point=([a,b,c,d,tx,ty],x,y)=>[(a*x+c*y)/65536+tx/20,(b*x+d*y)/65536+ty/20];
const valid=(x,y,face)=>Number.isFinite(x)&&Number.isFinite(y)&&[1,-1].includes(face);
async function load(group,{signal}={}){
 const url=new URL("../assets/stock-ulquiorra-"+group+"/",import.meta.url),image=new Map(),audio=new Map(),voices=new Map();
 const bytes=async(path,type,limit,pin)=>{
   const raw=await readWinnerAssetBytes(new URL(path,url),type,limit,{signal});
   if(await winnerDigest(raw)!==pin)throw Error("Ulquiorra source pin"); return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder().decode(await bytes("manifest.json","application/json",20000,pins[group])));
  if(m.schema!=="ulquiorra-"+group+"/v1"||m.actor!==(group.startsWith("guiren-")?814:373)||m.source!=="67932cbfbd6bcb439532b098280ab02ec2a38f15a16c8c128392ce6b8aedd7ef"||m.outer.join()!=="65536,0,0,65536,-10,-485")throw Error("Ulquiorra identity");
  if(group==="super-bisha"&&(m.filtered?.symbol!==331||m.filtered.stop!==40||m.filtered.frames!==57||m.filtered.blend!=="darken"))throw Error("Ulquiorra super child");
  for(const [key,info] of Object.entries({actor:m.atlas,...m.faces})){
   const b=await bytes(info.path,"image/png",group==="super-bisha"?510000:group==="guiren-opening"?200000:100000,info.sha256),im=await createImageBitmap(new Blob([b],{type:"image/png"}));
   image.set(key,im);if(im.width!==info.width||im.height!==info.height)throw Error("Ulquiorra image dimensions");
  }
  if(group==="dash"||group==="motion"){
   const actor=image.get("actor"),c=new OffscreenCanvas(actor.width,actor.height).getContext("2d",{willReadFrequently:true});
   c.drawImage(actor,0,0);const px=c.getImageData(0,0,actor.width,actor.height),v=px.data;
   for(let i=0;i<v.length;i+=4){v[i]=Math.min(255,v[i]+200);v[i+1]=Math.min(255,v[i+1]+200);} // Original shadow(200,200,0).
   c.putImageData(px,0,0);image.set("shadow",await createImageBitmap(c.canvas));
  }
  for(const [key,info] of Object.entries({...m.audio,...m.voices})){
   const map=Object.hasOwn(m.voices,key)?voices:audio,f=map===voices?key:+key;
   const b=await bytes(info.path,"audio/wav",info.bytes,info.sha256);
   const pcm=await new OfflineAudioContext(info.channels,1,info.hz).decodeAudioData(b.buffer);
   if(pcm.numberOfChannels!==info.channels||pcm.sampleRate!==info.hz||pcm.length!==info.count)throw Error("Ulquiorra PCM dimensions");
   if(info.envelope){
    if(pcm.numberOfChannels!==1||!Array.isArray(info.envelope)||!info.envelope.length||info.envelope[0][0]!==0)throw Error("Ulquiorra SWF envelope");
    const stereo=new AudioBuffer({length:pcm.length,sampleRate:info.hz,numberOfChannels:2}),raw=pcm.getChannelData(0);
    for(let c=0;c<2;c++){const out=stereo.getChannelData(c);let index=0;
     for(let i=0;i<out.length;i++){const t=i*44100/info.hz;while(index+1<info.envelope.length&&t>=info.envelope[index+1][0])index++;
      const left=info.envelope[index],right=info.envelope[index+1],v=right?left[c+1]+(right[c+1]-left[c+1])*(t-left[0])/(right[0]-left[0]):left[c+1];out[i]=raw[i]*v/32768;}
    }map.set(f,stereo);
   }else if(info.levels){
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
   face:role=>image.get(role)??null,sound:f=>audio.get(f)??null,voice:key=>voices.get(key)??null,
   attackLabel:f=>group==="chain"||group==="neutral-bisha"||group==="upper-bisha"||group==="air-bisha"||group==="super-bisha"||group==="throw1"||group==="throw2"||ULQUIORRA_GROUND_GROUPS.includes(group)?row(f)?.[3]??null:null,bodyArea:(f,x,y,face)=>box(1,f,x,y,face),attackArea:(f,x,y,face)=>box(2,f,x,y,face),
   draw(ctx,f,x,y,face,childTick=0,shadow=false){
    const layers=row(f)?.[0],im=image.get(shadow?"shadow":"actor");
    if(shadow&&group==="motion"&&(f<10||f>16))return false;
    if(!layers||!im||!valid(x,y,face)||!Number.isSafeInteger(childTick)||childTick<0)return false;
    ctx.save();
    try{ctx.translate(x,y);ctx.scale(face,1);transform(ctx,m.outer);
     for(const [sym,mat,alpha] of layers){
      const chain=m.children[sym],filtered=group==="super-bisha"&&sym===331,cel=filtered?chain[Math.min(39,Math.max(0,f-757))]:chain[childTick%chain.length];if(!cel)continue;const [leaf,nested]=cel,[sx,sy,w,h,ox,oy]=m.cells[leaf];
      ctx.save();try{transform(ctx,mat);transform(ctx,nested);if(filtered)ctx.globalCompositeOperation=m.filtered.blend;ctx.globalAlpha*=alpha/256;ctx.drawImage(im,sx,sy,w,h,ox,oy,w,h);}finally{ctx.restore();}
     }
    }finally{ctx.restore();}
    return true;
   },
   dispose(){if(own.delete(pack)){for(const im of image.values())im.close();image.clear();audio.clear();voices.clear();}}
  });
  own.set(pack,group);return pack;
 }catch{for(const im of image.values())im.close();return null;}
}
