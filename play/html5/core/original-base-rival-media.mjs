// Digest-bound loader for first-form Arcade rivals with authored marker #N -> (0,1319)x(0,810) twips.
// Each caller holds its own registry: a structurally similar pack or another fighter has no authority.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
export function createBaseRivalMedia(fighter,actor,pins,extend){
 const owned=new WeakMap();
 async function load(group,{signal}={}){
 const dir=new URL("../assets/stock-"+fighter+"-"+group+"/",import.meta.url),images=new Map(),sounds=new Map();
 async function bytes(path,type,max,hash){const raw=await readWinnerAssetBytes(new URL(path,dir),type,max,{signal});if(await winnerDigest(raw)!==hash)throw Error("Rival pin");return raw;}
 try{
  const m=JSON.parse(new TextDecoder().decode(await bytes("manifest.json","application/json",32768,pins[group])));
  if(m.schema!==fighter+"-"+group+"/v1"||m.actor!==actor)throw Error("Rival identity");
  for(const [key,p] of Object.entries({actor:m.atlas,...m.faces})){
   const im=await createImageBitmap(new Blob([await bytes(p.path,"image/png",65536,p.sha256)],{type:"image/png"}));images.set(key,im);
   if(im.width!==p.width||im.height!==p.height)throw Error("Rival size");
  }
  for(const [f,p] of Object.entries(m.audio)){
   const raw=await bytes(p.path,"audio/wav",44+p.count*2,p.sha256);
   const buffer=await new OfflineAudioContext(1,1,p.hz).decodeAudioData(raw.buffer);
   if(buffer.sampleRate!==p.hz||buffer.length!==p.count||buffer.numberOfChannels!==1)throw Error("Rival cue size");
   const key=f==="voice"||f.startsWith("voice-")?f:+f;
   if(p.envelope){
    const stereo=new AudioBuffer({numberOfChannels:2,sampleRate:p.hz,length:p.out44===undefined?p.count:p.out44*p.hz/44100}),raw=buffer.getChannelData(0);
    for(const [i,level] of p.envelope.entries()){
     const dest=stereo.getChannelData(i);for(let n=0;n<dest.length;n++)dest[n]=raw[n]*level/32768;
    }sounds.set(key,stereo);
   }else sounds.set(key,buffer);
  }
  if(signal?.aborted)throw Error("cancelled");
  const [a,,,d,tx,ty]=m.outer,ox=tx/20,oy=ty/20,ax=a/65536,ay=d/65536;
  const get=f=>Number.isInteger(f)&&Object.hasOwn(m.rows,f)?m.rows[f]:null;
  const args=(x,y,face)=>Number.isFinite(x)&&Number.isFinite(y)&&[1,-1].includes(face);
  function markBox(b,x,y,face){
   if(!images.size||!b||!args(x,y,face))return null;
   const left=ox+ax*b[4]/20,top=oy+ay*b[5]/20,width=ax*b[0]/65536*1319/20,height=ay*b[3]/65536*810/20;
   return {x:x+(face===1?left:-left-width),y:y+top,width,height};
  }
  const p=Object.freeze({
   ...extend?.(group,m,(name="actor")=>images.get(name),sounds),
   face(role){return Object.hasOwn(m.faces,role)?images.get(role)??null:null;},
   sound(frame){return Number.isInteger(frame)?sounds.get(frame)??null:null;},
   voice(role,{busy=false,rate=1,random=Math.random}={}){
    if(!m.voiceRoles)return ["hurt","hurtFly","die"].includes(role)?sounds.get("voice")??null:null;
    if(!Object.hasOwn(m.voiceRoles,role)||busy||!Number.isFinite(rate)||rate<0||rate>1||typeof random!=="function")return null;
    const chance=random(),choices=m.voiceRoles[role];
    if(!Number.isFinite(chance)||chance<0||chance>=1||chance>rate||!choices.length)return null;
    // Original FighterVoiceCtrler checks busy/rate first; KyoRandom draws a second value only with multiple voices.
    const pick=choices.length===1?0:random();
    if(!Number.isFinite(pick)||pick<0||pick>=1)return null;
    return sounds.get(choices[Math.floor(pick*choices.length)])??null;
   },
   bodyArea:(f,x,y,face)=>markBox(get(f)?.[5],x,y,face),attackArea:(f,x,y,face)=>markBox(get(f)?.[6],x,y,face),
   ...(m.checkers?{checkerArea:(f,x,y,face)=>get(f)?markBox(m.checkers[f],x,y,face):null,attackId:f=>get(f)?m.attackIds[f]??null:null}:{}),
   draw(ctx,f,x,y,face,childTick=0,{tint}={}){
    const r=get(f),art=images.get("actor"),im=art&&tint?tint(art):art;
    if(!r||!im||!args(x,y,face)||!Number.isSafeInteger(childTick)||childTick<0)return false;
    const [mx,my,dx,dy,ids,,,offsets]=r,index=childTick%ids.length,[sx,sy,w,h,l,t]=m.cells[ids[index]];
    const [childX,childY]=offsets?.[index]??[0,0];
    ctx.save();ctx.translate(x,y);ctx.scale(face,1);ctx.translate(ox,oy);ctx.scale(ax,ay);
    ctx.save();ctx.translate(dx,dy);ctx.scale(mx,my);ctx.drawImage(im,sx,sy,w,h,l,t,w,h);ctx.restore();
    for(const [key,[a,b,c,d,e,g],alpha=256] of m.overlays?.[f]??[]){
     const [sx,sy,w,h,l,t]=m.cells[key];ctx.save();ctx.transform(a/65536,b/65536,c/65536,d/65536,e/20,g/20);ctx.globalAlpha*=alpha/256;ctx.drawImage(im,sx,sy,w,h,l,t,w,h);ctx.restore();
    }
    ctx.restore();return true;
   },
   dispose(){if(owned.delete(p)){for(const im of images.values())im.close();images.clear();sounds.clear();}}
  });owned.set(p,group);return p;
 }catch{for(const im of images.values())im.close();return null;}
}
 return Object.freeze({is:(group,p)=>owned.get(p)===group,load});
}
