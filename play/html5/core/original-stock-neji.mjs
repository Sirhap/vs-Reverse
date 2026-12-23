// fighter.xml neji/startFrame 1 → outer F2/#539. Two StartSounds on J1 F124; preserve ordering.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const pins=Object.freeze({motion:"ea34890f1e513b47032dff2b14de55e0966e1b07949253bdffbcd2304b11758b",
 j1:"ddb758e441e2b9ed1f145075520ba65aeeab14cd4326b286fa3bfde2d4a4e401"}),owned=new WeakMap();
export const isOriginalNejiMotion=pack=>owned.get(pack)==="motion";
export const isOriginalNejiFirstJ=pack=>owned.get(pack)==="j1";
export const loadOriginalNejiMotion=opts=>load("motion",opts);
export const loadOriginalNejiFirstJ=opts=>load("j1",opts);
async function load(group,{signal}={}){
 const dir=new URL("../assets/stock-neji-"+group+"/",import.meta.url),images=new Map(),sounds=new Map();
 async function bytes(path,type,max,hash){const raw=await readWinnerAssetBytes(new URL(path,dir),type,max,{signal});if(await winnerDigest(raw)!==hash)throw Error("Neji pin");return raw;}
 try{
  const m=JSON.parse(new TextDecoder().decode(await bytes("manifest.json","application/json",32768,pins[group])));
  if(m.schema!=="neji-"+group+"/v1"||m.actor!==539)throw Error("Neji identity");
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
   face(role){return Object.hasOwn(m.faces,role)?images.get(role)??null:null;},
   sounds(frame){return owned.has(p)&&Number.isInteger(frame)?(m.cues[frame]??[]).map(id=>sounds.get(id)):[];},
   introPose(age){
    if(!owned.has(p)||group!=="motion"||!Number.isSafeInteger(age)||age<0)return null;
    const frame=1050+age;
    // F1107 creates child #25 anew; F1139 idle() + this renderAnimate tick advances the new child twice.
    return frame>=1139?{frame:1,child:(age-89+2)%18+1}:{frame,child:frame<1107?0:(frame-1107+1)%18+1};
   },
   bodyArea:(f,x,y,face)=>box(5,f,x,y,face),attackArea:(f,x,y,face)=>box(6,f,x,y,face),
   draw(ctx,f,x,y,face,child=0){
    const r=get(f),im=images.get("actor");
    if(!r||!im||!args(x,y,face)||!Number.isSafeInteger(child)||(r[4].length===1?child!==0:child<1||child>r[4].length))return false;
    const [mx,my,dx,dy,ids]=r,[sx,sy,w,h,l,t]=m.cells[ids[child?child-1:0]];
    ctx.save();ctx.translate(x,y);ctx.scale(face,1);ctx.translate(ox,oy);ctx.scale(ax,ay);ctx.translate(dx,dy);ctx.scale(mx,my);
    ctx.drawImage(im,sx,sy,w,h,l,t,w,h);ctx.restore();return true;
   },
   dispose(){if(owned.delete(p)){for(const im of images.values())im.close();images.clear();sounds.clear();}}
  });owned.set(p,group);return p;
 }catch{for(const im of images.values())im.close();return null;}
}
