// Canonical outer F2/#472, not the F3 Gate form. Packs are owned independently.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const pins=Object.freeze({motion:"4b4a9ddadfd30e7414a75dbc0dbede41249b0a9ccb6802706a6a4abc6a409c76",
 j1:"0f188c33b149980e02223f1cc5c176a7fcde9080196c40d3ec055e350c18e222"}),owned=new WeakMap();
export const isOriginalLeeMotion=pack=>owned.get(pack)==="motion";
export const isOriginalLeeFirstJ=pack=>owned.get(pack)==="j1";
export const loadOriginalLeeMotion=opts=>load("motion",opts);
export const loadOriginalLeeFirstJ=opts=>load("j1",opts);
async function load(group,{signal}={}){
 const dir=new URL("../assets/stock-lee-"+group+"/",import.meta.url),images=new Map(),sounds=new Map();
 async function bytes(path,type,max,hash){const raw=await readWinnerAssetBytes(new URL(path,dir),type,max,{signal});if(await winnerDigest(raw)!==hash)throw Error("Lee pin");return raw;}
 try{
  const m=JSON.parse(new TextDecoder().decode(await bytes("manifest.json","application/json",32768,pins[group])));
  if(m.schema!=="lee-"+group+"/v1"||m.actor!==472)throw Error("Lee identity");
  for(const [key,p] of Object.entries({actor:m.atlas,...m.faces})){
   const im=await createImageBitmap(new Blob([await bytes(p.path,"image/png",65536,p.sha256)],{type:"image/png"}));images.set(key,im);
   if(im.width!==p.width||im.height!==p.height)throw Error("Lee size");
  }
  for(const [f,p] of Object.entries(m.audio)){
   const raw=await bytes(p.path,"audio/wav",44+p.count*2,p.sha256);
   const buffer=await new OfflineAudioContext(1,1,p.hz).decodeAudioData(raw.buffer);
   if(buffer.sampleRate!==p.hz||buffer.length!==p.count||buffer.numberOfChannels!==1)throw Error("Lee cue size");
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
   sound(frame){return sounds.get(frame)??null;},
   bodyArea:(f,x,y,face)=>box(5,f,x,y,face),attackArea:(f,x,y,face)=>box(6,f,x,y,face),
   draw(ctx,f,x,y,face,childTick=0){
    const r=get(f),im=images.get("actor");
    if(!r||!im||!args(x,y,face)||!Number.isSafeInteger(childTick)||childTick<0)return false;
    const [mx,my,dx,dy,ids]=r,[sx,sy,w,h,l,t]=m.cells[ids[childTick%ids.length]];
    ctx.save();ctx.translate(x,y);ctx.scale(face,1);ctx.translate(ox,oy);ctx.scale(ax,ay);ctx.translate(dx,dy);ctx.scale(mx,my);
    ctx.drawImage(im,sx,sy,w,h,l,t,w,h);ctx.restore();return true;
   },
   dispose(){if(owned.delete(p)){for(const im of images.values())im.close();images.clear();sounds.clear();}}
  });owned.set(p,group);return p;
 }catch{for(const im of images.values())im.close();return null;}
}
