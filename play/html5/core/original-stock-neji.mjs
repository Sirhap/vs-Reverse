// fighter.xml neji/startFrame 1 → outer F2/#539. Two StartSounds on J1 F124; preserve ordering.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {makeStockShadowAtlas} from "./stock-ground-dash-shadow-paint.mjs";
import {loadNejiAirUImpact,isOriginalNejiAirUImpact} from "./stock-gaara-air-u-media.mjs";
import {isOriginalAirDashClip,loadOriginalAirDashClip} from "./stock-ground-dash-fx.mjs";
const pins=Object.freeze({reactions:"e8ff2b799f5ff7735d181040b3004921db68702e97c92b76b0eb4f7e4ef1fe54",motion:"ea34890f1e513b47032dff2b14de55e0966e1b07949253bdffbcd2304b11758b",
 j1:"ddb758e441e2b9ed1f145075520ba65aeeab14cd4326b286fa3bfde2d4a4e401",air:"618209a93f20094a5dbb01c4855b1e90c733520fb513acda204522f81aeab253"}),owned=new WeakMap();
export const isOriginalNejiMotion=pack=>owned.get(pack)==="motion";
export const isOriginalNejiFirstJ=pack=>owned.get(pack)==="j1";
export const loadOriginalNejiMotion=opts=>load("motion",opts);
export const loadOriginalNejiFirstJ=opts=>load("j1",opts);
export const isOriginalNejiAir=pack=>owned.get(pack)==="air";
export const loadOriginalNejiAir=opts=>load("air",opts);
export const loadOriginalNejiReactions=opts=>load("reactions",opts);
export const isOriginalNejiReactions=pack=>owned.get(pack)==="reactions";
export async function loadNejiTrainingExtras(signal){
 const [nejiAirDashClip,nejiAir,nejiAirUImpact]=await Promise.all([loadOriginalAirDashClip({signal}),loadOriginalNejiAir({signal}),loadNejiAirUImpact({signal})]),ready=isOriginalAirDashClip(nejiAirDashClip)&&isOriginalNejiAir(nejiAir)&&isOriginalNejiAirUImpact(nejiAirUImpact);
 return {ready,fields:ready?{nejiAirDashClip,nejiAir,nejiAirUImpact}:{},dispose(){nejiAirDashClip?.dispose();nejiAir?.dispose();nejiAirUImpact?.dispose();}};
}
// Presentation only. The hit controller supplies the current label and elapsed animation steps.
function reactionPose(action,age){
 if(!Number.isSafeInteger(age)||age<0)return null;
 const p=(frame,child=0)=>({frame,child}),idle=age=>p(1,(age+2)%18+1);
 switch(action){
 case "hit":return p(962+Math.min(age,7));
 case "fly":return p(975);
 case "fall":return age<10?p(980+age):null;
 case "bounce":return p(990);
 case "down":return p(999);
 case "rise":return age<8?p(1008+age):idle(age-8);
 case "getup":return age<11?p(1030+age):idle(age-11);
 case "win":return age<14?p(1158+age):p(1172,(age-14+1)%8+1);
 case "lose":return p(1188+Math.min(age,20));
 default:return null;
 }
}
async function load(group,{signal}={}){
 const dir=new URL("../assets/stock-neji-"+group+"/",import.meta.url),images=new Map(),sounds=new Map();
 async function bytes(path,type,max,hash){const raw=await readWinnerAssetBytes(new URL(path,dir),type,max,{signal});if(await winnerDigest(raw)!==hash)throw Error("Neji pin");return raw;}
 try{
  const m=JSON.parse(new TextDecoder().decode(await bytes("manifest.json","application/json",32768,pins[group])));
  if(m.schema!=="neji-"+group+"/v1"||m.actor!==539||group==="air"&&m.source!=="50712038ac587694436def8c60e9be2bb44c0661b708f9af93be22538583efe9")throw Error("Neji identity");
  for(const [key,p] of Object.entries({actor:m.atlas,...m.faces})){
   const im=await createImageBitmap(new Blob([await bytes(p.path,"image/png",65536,p.sha256)],{type:"image/png"}));images.set(key,im);
   if(im.width!==p.width||im.height!==p.height)throw Error("Neji size");
  }
  for(const [f,p] of Object.entries(m.audio)){
   const raw=await bytes(p.path,"audio/wav",44+p.count*2,p.sha256);
   const buffer=await new OfflineAudioContext(1,1,p.hz).decodeAudioData(raw.buffer);
   if(buffer.sampleRate!==p.hz||buffer.length!==p.count||buffer.numberOfChannels!==1)throw Error("Neji cue size");
   sounds.set(+f,buffer);
  }
  const startSounds=new Map();
  for(const [frame,e] of Object.entries(m.envelopes??{})){
   const source=sounds.get(m.cues[frame][0]),n=e.outPoint44===null?source.length:e.outPoint44*source.sampleRate/44100;
   const buffer=new AudioBuffer({length:n,numberOfChannels:2,sampleRate:source.sampleRate}),raw=source.getChannelData(0);
   for(const [c,v] of e.level.entries()){const dst=buffer.getChannelData(c);for(let i=0;i<n;i++)dst[i]=raw[i]*v/32768;}
   startSounds.set(+frame,buffer);
  }
  if(group==="air")for(const [frame,list] of Object.entries(m.startSounds)){
   if(list.length!==m.cues[frame]?.length)throw Error("Neji start sound order");
   const buffers=list.map((e,i)=>{
    const source=sounds.get(e.id);if(!source||e.id!==m.cues[frame][i])throw Error("Neji pinned start sound");
    if(e.outPoint44===undefined&&!e.level)return source;
    const n=e.outPoint44===undefined?source.length:e.outPoint44*source.sampleRate/44100,channels=e.level?2:1;
    if(!Number.isInteger(n)||n<=0||n>source.length||e.level&&e.envelopePos44!==0)throw Error("Neji original sound control");
    const buffer=new AudioBuffer({length:n,numberOfChannels:channels,sampleRate:source.sampleRate}),raw=source.getChannelData(0);
    if(e.level)for(const [c,level] of e.level.entries()){const dst=buffer.getChannelData(c);for(let i=0;i<n;i++)dst[i]=raw[i]*level/32768;}
    else buffer.copyToChannel(raw.subarray(0,n),0);
    return buffer;
   });startSounds.set(+frame,buffers);
  }
  if(signal?.aborted)throw Error("cancelled");
  const [a,,,d,tx,ty]=m.outer,ox=tx/20,oy=ty/20,ax=a/65536,ay=d/65536;
  const get=f=>Number.isInteger(f)&&Object.hasOwn(m.rows,f)?m.rows[f]:null;
  const args=(x,y,face)=>Number.isFinite(x)&&Number.isFinite(y)&&[1,-1].includes(face);
  function box(i,f,x,y,face){
   const b=get(f)?.[i];if(!images.size||!b||!args(x,y,face))return null;
   const left=ox+ax*b[4]/20,top=oy+ay*b[5]/20,width=ax*b[0]/65536*1319/20,height=ay*b[3]/65536*810/20;
   return {x:x+(face===1?left:-left-width),y:y+top,width,height};
  }
  const p=Object.freeze({
   face(role){return m.faces&&Object.hasOwn(m.faces,role)?images.get(role)??null:null;},
   ...(group==="reactions"?{
    pose:(action,age)=>owned.has(p)?reactionPose(action,age):null,
    // Controller voice channel guards BEFORE any RNG. One draw for the rate,
    // one for KyoRandom.getRandomInArray. Hurt reaction StartSounds do not use this gate.
    voice(role,{busy=false,rate=1,random=Math.random}={}){
     if(!owned.has(p)||!Object.hasOwn(m.voices,role)||busy||!Number.isFinite(rate)||rate<0||rate>1||typeof random!=="function")return null;
     const chance=random();if(!Number.isFinite(chance)||chance<0||chance>=1||chance>rate)return null;
     const ids=m.voices[role],choice=random();if(!Number.isFinite(choice)||choice<0||choice>=1)return null;
     return sounds.get(ids[Math.floor(choice*ids.length)])??null;
    }
   }:{}),
   sounds(frame){if(owned.has(p)&&startSounds.has(frame))return group==="air"?[...startSounds.get(frame)]:[startSounds.get(frame)];return owned.has(p)&&Number.isInteger(frame)?(m.cues[frame]??[]).map(id=>sounds.get(id)):[];},
   introPose(age){
    if(!owned.has(p)||group!=="motion"||!Number.isSafeInteger(age)||age<0)return null;
    const frame=1050+age;
    // F1107 creates child #25 anew; F1139 idle() + this renderAnimate tick advances the new child twice.
    return frame>=1139?{frame:1,child:(age-89+2)%18+1}:{frame,child:frame<1107?0:(frame-1107+1)%18+1};
   },
   bodyArea:(f,x,y,face)=>box(group==="air"?"body":5,f,x,y,face),attackArea:(f,x,y,face)=>box(group==="air"?"attack":6,f,x,y,face),
   ...(group==="air"?{attackId:f=>owned.has(p)?m.attackIds[f]??null:null}:{}),
   draw(ctx,f,x,y,face,child=0,shadow=false){
    if(shadow==="ghost"){
     if(group!=="motion"||!owned.has(p)||![50,60].includes(f))return false;
     if(!images.has("ghost"))images.set("ghost",makeStockShadowAtlas(images.get("actor"),[0,0,255],{allowPartialAlpha:true}));
    }
    const r=get(f),im=images.get(shadow==="ghost"?"ghost":"actor");
    if(!r||!im||!args(x,y,face)||!Number.isSafeInteger(child))return false;
    if(group==="air"){
     if(child!==0)return false;
     const transform=v=>ctx.transform(v[0]/65536,v[1]/65536,v[2]/65536,v[3]/65536,v[4]/20,v[5]/20);
     ctx.save();try{ctx.translate(x,y);ctx.scale(face,1);transform(m.outer);
      for(const l of r.layers){const [key,nested]=l.cells[0],[sx,sy,w,h,dx,dy]=m.cells[key];ctx.save();try{transform(l.matrix);transform(nested);ctx.drawImage(im,sx,sy,w,h,dx,dy,w,h);}finally{ctx.restore();}}
     }finally{ctx.restore();}return true;
    }
    if(r[4].length===1?child!==0:child<1||child>r[4].length)return false;
    const [mx,my,dx,dy,ids]=r,[sx,sy,w,h,l,t]=m.cells[ids[child?child-1:0]];
    ctx.save();ctx.translate(x,y);ctx.scale(face,1);ctx.translate(ox,oy);ctx.scale(ax,ay);ctx.translate(dx,dy);ctx.scale(mx,my);
    ctx.drawImage(im,sx,sy,w,h,l,t,w,h);ctx.restore();return true;
   },
   dispose(){if(owned.delete(p)){for(const im of images.values())im.close?.();images.clear();sounds.clear();startSounds.clear();}}
  });owned.set(p,group);return p;
 }catch{for(const im of images.values())im.close?.();return null;}
}
