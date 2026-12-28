// Ordinary Chad F2 #541: exact signed outer matrix, nested source cels and original audio.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const pins=Object.freeze({"super-bisha":"887b6d469d5b14da9ebeb738fa79ac0e36177508a2c00b10a7e93299e2a14a8f","upper-bisha":"87e5342b5cafa80bf03a58cc1a0f8e5d3acc712b30678593ad04215aea87204c","neutral-bisha":"96174d484c41019a4f10772b9e01bd907d6e873aeff5dd02b60cbbf17f9c286b","throw2":"15c9caaf332da8608dbb8fa174db0ae38efcdec13a41ab766b2ba167bebeeca9","throw1":"9e2cee6b759b81e316c83061c956160136cc41af4af8d517f5434261776ae4b7",air:"2aa2b5fb8c852087ffcf8c017399f947acdc9387b4723bd16f10eb11272a0c1a",dash:"c1a07fdf431f4c31bb17acc2af23ee15503d6094027db5c9b95ad66cd21b8286",motion:"23b5d037fd719cd29b45cbde8e29904722543858b21a00f2e2968e3af0938ae0",
 "down-u":"8454b9760548a902582fa00c5288f01abe669cd7c3bd35f2327c1c517a815634",
 "up-u":"b416a89e0e6accf322bbe461bc2f9d315cf84110ef6b00b31241ee326fd81c3d",
 "ground-u":"30a665202f8623a6b792b420aace58560a1f1237077e8e6148d4c2c6e0c25389",
 "up-j":"28eed9a38eaa8fa83a9217efb2dce96f3829caad167c29bbcf2222b66856c141",
 "down-j":"0c4aa1943db26953a5288d7c39c13fd85f31a73127d52c9798421bcefee8793f",
 j234:"c9fd8aa0b176e9326f8f95aa3bc651f7add9c625d4d90e89f64545dbc3aec8f6",
 j1:"c3bad7caff08985044153448bd47a4137fd9d5f79c7a275e595dd9b89515bedc",
 reactions:"d8fd8fc34706115da624c4c3e92c863d65c19ac6da6446da577de1b7076cba2f"});
const own=new WeakMap();
export const loadOriginalChadSuperBisha=o=>load("super-bisha",o),isOriginalChadSuperBisha=p=>own.get(p)==="super-bisha";
export const loadOriginalChadUpperBisha=o=>load("upper-bisha",o),isOriginalChadUpperBisha=p=>own.get(p)==="upper-bisha";
export const loadOriginalChadNeutralBisha=o=>load("neutral-bisha",o),isOriginalChadNeutralBisha=p=>own.get(p)==="neutral-bisha";
export const loadOriginalChadThrow2=o=>load("throw2",o),isOriginalChadThrow2=p=>own.get(p)==="throw2";
export const loadOriginalChadThrow1=o=>load("throw1",o),isOriginalChadThrow1=p=>own.get(p)==="throw1";
export const loadOriginalChadAir=o=>load("air",o),isOriginalChadAir=p=>own.get(p)==="air";
export const loadOriginalChadDownU=o=>load("down-u",o),isOriginalChadDownU=p=>own.get(p)==="down-u";
export const loadOriginalChadUpU=o=>load("up-u",o),isOriginalChadUpU=p=>own.get(p)==="up-u";
export const loadOriginalChadGroundU=o=>load("ground-u",o),isOriginalChadGroundU=p=>own.get(p)==="ground-u";
export const loadOriginalChadUpJ=o=>load("up-j",o),isOriginalChadUpJ=p=>own.get(p)==="up-j";
export const loadOriginalChadDownJ=o=>load("down-j",o),isOriginalChadDownJ=p=>own.get(p)==="down-j";
export const loadOriginalChadJ234=o=>load("j234",o),isOriginalChadJ234=p=>own.get(p)==="j234";
export const loadOriginalChadDash=o=>load("dash",o);
export const loadOriginalChadMotion=o=>load("motion",o),loadOriginalChadFirstJ=o=>load("j1",o),loadOriginalChadReactions=o=>load("reactions",o);
export const isOriginalChadMotion=p=>own.get(p)==="motion",isOriginalChadDash=p=>own.get(p)==="dash",isOriginalChadFirstJ=p=>own.get(p)==="j1",isOriginalChadReactions=p=>own.get(p)==="reactions";
const transform=(ctx,[a,b,c,d,tx,ty])=>ctx.transform(a/65536,b/65536,c/65536,d/65536,tx/20,ty/20);
const point=([a,b,c,d,tx,ty],x,y)=>[(a*x+c*y)/65536+tx/20,(b*x+d*y)/65536+ty/20];
const valid=(x,y,face)=>Number.isFinite(x)&&Number.isFinite(y)&&[1,-1].includes(face);
async function load(group,{signal}={}){
 const url=new URL("../assets/stock-chad-"+group+"/",import.meta.url),image=new Map(),audio=new Map(),voices=new Map();
 const bytes=async(path,type,limit,pin)=>{
   const raw=await readWinnerAssetBytes(new URL(path,url),type,limit,{signal});
   if(await winnerDigest(raw)!==pin)throw Error("Chad source pin"); return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder().decode(await bytes("manifest.json","application/json",20000,pins[group])));
  if(m.schema!=="chad-"+group+"/v1"||m.actor!==541||m.source!=="3c3657e1784f322ad5bb0c1eb44781b034c4f8da925e466c99fb8ddea210e50a"||m.outer.join()!=="65536,0,0,65536,-10,-485")throw Error("Chad identity");
  if((group==="super-bisha"||group==="air"||group==="dash"||group==="down-j"||group==="up-j"||group==="ground-u"||group==="up-u"||group==="down-u")&&m.shadow?.offset.join()!=="100,0,-100")throw Error("Chad original shadow offset");
  for(const [key,info] of Object.entries({actor:m.atlas,...m.faces,...(group==="neutral-bisha"?{projectile:m.projectile.atlas}:{}),...(group==="super-bisha"||group==="air"||group==="dash"||group==="down-j"||group==="up-j"||group==="ground-u"||group==="up-u"||group==="down-u"?{shadow:m.shadow}:{})})){
   const b=await bytes(info.path,"image/png",group==="super-bisha"?300000:100000,info.sha256),im=await createImageBitmap(new Blob([b],{type:"image/png"}));
   image.set(key,im);if(im.width!==info.width||im.height!==info.height)throw Error("Chad image dimensions");
  }
  for(const [key,info] of Object.entries({...m.audio,...m.voices})){
   const map=Object.hasOwn(m.voices,key)?voices:audio,f=map===voices?key:+key;
   const b=await bytes(info.path,"audio/wav",info.bytes,info.sha256);
   const pcm=await new OfflineAudioContext(1,1,info.hz).decodeAudioData(b.buffer);
   if(pcm.numberOfChannels!==1||pcm.sampleRate!==info.hz||pcm.length!==info.count)throw Error("Chad PCM dimensions");
   if(info.envelope){
    // SWF SoundEnvelope positions are on the original 44.1 kHz reference clock.
    const rows=info.envelope;if(rows.length!==2||rows[0][0]!==0||rows[1][0]!==33366)throw Error("original Chad source sound envelope");
    const stereo=new AudioBuffer({length:pcm.length,sampleRate:info.hz,numberOfChannels:2}),raw=pcm.getChannelData(0);
    for(let c=0;c<2;c++){const out=stereo.getChannelData(c);for(let i=0;i<raw.length;i++){const t=Math.min(1,i*44100/info.hz/rows[1][0]);out[i]=raw[i]*(rows[0][1+c]*(1-t)+rows[1][1+c]*t)/32768;}}
    map.set(f,stereo);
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
   face:role=>image.get(role)??null,
   ...(group==="neutral-bisha"?{
    projectileArea(x,y,face){if(!image.size||!valid(x,y,face))return null;const [ox,oy,w,h]=m.projectile.body;return {x:x+ox*face-(face<0?w:0),y:y+oy,width:w,height:h};},
    drawProjectile(ctx,f,x,y,face){const im=image.get("projectile"),r=m.projectile.rows[f];if(!im||!r||!valid(x,y,face))return false;const [id,mat]=r,[sx,sy,w,h,ox,oy]=m.projectile.cells[id];ctx.save();try{ctx.translate(x,y);ctx.scale(face,1);transform(ctx,mat);ctx.globalCompositeOperation=m.projectile.blend;ctx.drawImage(im,sx,sy,w,h,ox,oy,w,h);}finally{ctx.restore();}return true;}
   }:{}),sound:f=>audio.get(f)??null,voice:key=>["hurt","hurt1","hurtFly","fly","die"].includes(key)?voices.get("hurt")??null:null,
   attackLabel:f=>(group==="upper-bisha"||group==="super-bisha")?row(f)?.[3]??null:null,bodyArea:(f,x,y,face)=>box(1,f,x,y,face),attackArea:(f,x,y,face)=>box(2,f,x,y,face),...(group==="super-bisha"?{checkerArea:(f,x,y,face)=>box(4,f,x,y,face)}:{}),...(group==="down-j"?{checkerArea:(f,x,y,face)=>box(3,f,x,y,face)}:{}),
   draw(ctx,f,x,y,face,childTick=0,shadow=false){
    const layers=row(f)?.[0],im=image.get(shadow?"shadow":"actor");
    if(!layers||!im||!valid(x,y,face)||!Number.isSafeInteger(childTick)||childTick<0)return false;
    ctx.save();
    try{ctx.translate(x,y);ctx.scale(face,1);transform(ctx,m.outer);
     for(const [sym,mat,alpha,blend] of layers){
      const chain=m.children[sym],cel=blend?chain[Math.min(chain.length-1,childTick)]:chain[childTick%chain.length];if(!cel)continue;const [leaf,nested]=cel,[sx,sy,w,h,ox,oy]=m.cells[leaf];
      ctx.save();try{transform(ctx,mat);transform(ctx,nested);ctx.globalAlpha*=alpha/256;if(blend)ctx.globalCompositeOperation=blend;ctx.drawImage(im,sx,sy,w,h,ox,oy,w,h);}finally{ctx.restore();}
     }
    }finally{ctx.restore();}
    return true;
   },
   dispose(){if(own.delete(pack)){for(const im of image.values())im.close();image.clear();audio.clear();voices.clear();}}
  });
  own.set(pack,group);return pack;
 }catch{for(const im of image.values())im.close();return null;}
}
