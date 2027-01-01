// Mayuri F2 #474. Preserve outer vertical scaling, source envelope gains and registered voice identity.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {loadOriginalStockHeavyContact,isOriginalStockHeavyContact} from "./original-stock-heavy-hit.mjs";
import {loadOriginalIchigoHurtVoice,isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
const pins=Object.freeze({"motion":"23c246907a1f3f1763f917ef154b721c13ca12aded98e6f85d7a7a03b9156d96","down-j":"8b62639ba548025d0fa90e7f716db17af9f31805fc8442d64742ad7e9d6b3128","j3":"6a622f3d35564659fee58d1d11700e28f8db0ea2462d5aa4656a487a6c7f193c","j2":"fcf4af3757e8d5a689fe1e9e30e72bc3290d3830265b1a2de61a17e81310a887","j1":"d8f63086f3cf2c13cad11fc24cc138b9d21be50fc37c9063715e497b1233b82b","reactions":"d55304a54b52d7e005f974e520c65334542cebd650d3001594daf24b1e7570f9","dash":"0bd9bf423e8825188a950e2d0b89f91a892b811b070fc4192c476895906082cb"});
const own=new WeakMap();
export const loadOriginalMayuriDownJ=o=>load("down-j",o),isOriginalMayuriDownJ=p=>own.get(p)==="down-j";
export const loadOriginalMayuriThirdJ=o=>load("j3",o),isOriginalMayuriThirdJ=p=>own.get(p)==="j3";
export const loadOriginalMayuriSecondJ=o=>load("j2",o),isOriginalMayuriSecondJ=p=>own.get(p)==="j2";
export const loadOriginalMayuriDash=o=>load("dash",o),isOriginalMayuriDash=p=>own.get(p)==="dash";
export const loadOriginalMayuriMotion=o=>load("motion",o),loadOriginalMayuriFirstJ=o=>load("j1",o),loadOriginalMayuriReactions=o=>load("reactions",o);
export const isOriginalMayuriMotion=p=>own.get(p)==="motion",isOriginalMayuriFirstJ=p=>own.get(p)==="j1",isOriginalMayuriReactions=p=>own.get(p)==="reactions";
const transform=(ctx,[a,b,c,d,tx,ty])=>ctx.transform(a/65536,b/65536,c/65536,d/65536,tx/20,ty/20);
const point=([a,b,c,d,tx,ty],x,y)=>[(a*x+c*y)/65536+tx/20,(b*x+d*y)/65536+ty/20];
const valid=(x,y,face)=>Number.isFinite(x)&&Number.isFinite(y)&&[1,-1].includes(face);
async function load(group,{signal}={}){
 const url=new URL("../assets/stock-mayuri-"+group+"/",import.meta.url),image=new Map(),audio=new Map(),voices=new Map();
 const bytes=async(path,type,limit,pin)=>{
   const raw=await readWinnerAssetBytes(new URL(path,url),type,limit,{signal});
   if(await winnerDigest(raw)!==pin)throw Error("Mayuri source pin"); return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder().decode(await bytes("manifest.json","application/json",20000,pins[group])));
  if(m.schema!=="mayuri-"+group+"/v1"||m.actor!==474||m.source!=="0e2f5ae63604cf1606e1fb5432c956adfe8f56b7bf34ba270c1acf74fc976062"||m.outer.join()!=="65536,0,0,65582,-13,-478")throw Error("Mayuri identity");
  for(const [key,info] of Object.entries({actor:m.atlas,...m.faces})){
   const b=await bytes(info.path,"image/png",100000,info.sha256),im=await createImageBitmap(new Blob([b],{type:"image/png"}));
   image.set(key,im);if(im.width!==info.width||im.height!==info.height)throw Error("Mayuri image dimensions");
  }
  if(group==="dash"){
   const actor=image.get("actor"),c=new OffscreenCanvas(actor.width,actor.height).getContext("2d",{willReadFrequently:true});
   c.drawImage(actor,0,0);const px=c.getImageData(0,0,actor.width,actor.height),v=px.data;
   for(let i=0;i<v.length;i+=4){v[i]=Math.min(255,v[i]+50);v[i+1]=0;} // Original shadow(50,-255,0).
   c.putImageData(px,0,0);image.set("shadow",await createImageBitmap(c.canvas));
  }
  for(const [key,info] of Object.entries({...m.audio,...m.voices})){
   const map=Object.hasOwn(m.voices,key)?voices:audio,f=map===voices?key:+key;
   const b=await bytes(info.path,"audio/wav",info.bytes,info.sha256);
   const pcm=await new OfflineAudioContext(info.channels,1,info.hz).decodeAudioData(b.buffer);
   if(pcm.numberOfChannels!==info.channels||pcm.sampleRate!==info.hz||pcm.length!==info.count)throw Error("Mayuri PCM dimensions");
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
   face:role=>image.get(role)??null,sound:f=>audio.get(f)??null,voice:key=>voices.get(key)??null,
   ...(["j3","down-j"].includes(group)?{soundCues:f=>Object.freeze([...(m.cues[f]??[])]),attackId:f=>m.hitIds[f]??null}:{}),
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

export async function loadMayuriTrainingExtras(signal){
 const [mayuriJ2,mayuriJ3,mayuriDownJ,mayuriHeavy,mayuriVoice]=await Promise.all([loadOriginalMayuriSecondJ({signal}),loadOriginalMayuriThirdJ({signal}),loadOriginalMayuriDownJ({signal}),loadOriginalStockHeavyContact({signal}),loadOriginalIchigoHurtVoice({signal})]);
 const fields={mayuriJ2,mayuriJ3,mayuriDownJ,mayuriHeavy,mayuriVoice},ready=isOriginalMayuriSecondJ(mayuriJ2)&&isOriginalMayuriThirdJ(mayuriJ3)&&isOriginalMayuriDownJ(mayuriDownJ)&&isOriginalStockHeavyContact(mayuriHeavy)&&isOriginalIchigoHurtVoice(mayuriVoice);
 return {ready,fields:ready?fields:{},dispose(){for(const p of Object.values(fields))p?.dispose();}};
}
