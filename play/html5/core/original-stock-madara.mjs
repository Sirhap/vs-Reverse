// Ordinary Madara F2 #906: exact non-uniform affine scale, independent child cels, and hidden dash rows.
import {loadOriginalMadaraGuard,isOriginalMadaraGuard} from "./original-stock-madara-guard.mjs";
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const pins=Object.freeze({dash:"762ae473cbd9fa69fb972095ad4f3b867f0cf72c731c819222b38c6f84d517a6",motion:"dbc279bc3fa892d9be60353c29e282194201eaf1afd78cd50ade3708051ecf4b",
 j1:"ee0e91954044b9c184c27f39a9ec3a6a8e94846c65e3864ced0ed6bd11c7215f",
 j2:"fd4ffa98ef5d79eb656781b6056525ced76769206403d659020507df4ecc76e6",
 j3:"88626e99f797462710a7bd58f9383d3911b3f645370837550afb893e48c79d11",
 j4:"d4db01ec70035901c957bff17536f0863fb97d57335b5521a2f91f6569c62369",
 reactions:"89712b1e1177d9c6f4ddc38dd79afff3c4dda29596eae89929f3d7e36f2873ad"});
const own=new WeakMap();
export const loadOriginalMadaraDash=o=>load("dash",o);
export const loadOriginalMadaraJ2=o=>load("j2",o),isOriginalMadaraJ2=p=>own.get(p)==="j2";
export const loadOriginalMadaraJ3=o=>load("j3",o),isOriginalMadaraJ3=p=>own.get(p)==="j3";
export const loadOriginalMadaraJ4=o=>load("j4",o),isOriginalMadaraJ4=p=>own.get(p)==="j4";
// Absent later packs must not disable previously signed strikes.
export async function loadMadaraTrainingExtras(signal,j){const j2=await loadOriginalMadaraJ2({signal}),j3=j2?await loadOriginalMadaraJ3({signal}):null,j4=j3?await loadOriginalMadaraJ4({signal}):null;return {ready:isOriginalMadaraFirstJ(j),fields:{...(j2?{madaraJ2:j2}:{}),...(j3?{madaraJ3:j3}:{}),...(j4?{madaraJ4:j4}:{})},dispose(){j2?.dispose();j3?.dispose();j4?.dispose();}};}

export const loadOriginalMadaraMotion=o=>load("motion",o),loadOriginalMadaraFirstJ=o=>load("j1",o),loadOriginalMadaraReactions=o=>load("reactions",o);
export const isOriginalMadaraMotion=p=>own.get(p)==="motion",isOriginalMadaraDash=p=>own.get(p)==="dash",isOriginalMadaraFirstJ=p=>own.get(p)==="j1",isOriginalMadaraReactions=p=>own.get(p)==="reactions";
const transform=(ctx,[a,b,c,d,tx,ty])=>ctx.transform(a/65536,b/65536,c/65536,d/65536,tx/20,ty/20);
const point=([a,b,c,d,tx,ty],x,y)=>[(a*x+c*y)/65536+tx/20,(b*x+d*y)/65536+ty/20];
const valid=(x,y,face)=>Number.isFinite(x)&&Number.isFinite(y)&&[1,-1].includes(face);
async function load(group,{signal}={}){
 const url=new URL("../assets/stock-madara-"+group+"/",import.meta.url),image=new Map(),audio=new Map(),voices=new Map();let guard;
 const bytes=async(path,type,limit,pin)=>{
   const raw=await readWinnerAssetBytes(new URL(path,url),type,limit,{signal});
   if(await winnerDigest(raw)!==pin)throw Error("Madara source pin"); return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder().decode(await bytes("manifest.json","application/json",20000,pins[group])));
  if(m.schema!=="madara-"+group+"/v1"||m.actor!==906||m.source!=="7f0d543386657aa5a36939b13f06b7e80fc213998994a5d74f641fc1b14dad4d"||m.outer.join()!=="52429,0,0,51922,-13,-344")throw Error("Madara identity");
  if(["j2","j3"].includes(group)&&(m.sourceCue?.join()!==(group==="j2"?"134,113,00,116":"154,113,00,116")||Object.keys(m.audio).length))throw Error("Madara original shared #113 cue");
  for(const [key,info] of Object.entries({actor:m.atlas,...m.faces})){
   const b=await bytes(info.path,"image/png",100000,info.sha256),im=await createImageBitmap(new Blob([b],{type:"image/png"}));
   image.set(key,im);if(im.width!==info.width||im.height!==info.height)throw Error("Madara image dimensions");
  }
  for(const [key,info] of Object.entries({...m.audio,...m.voices})){
   const map=Object.hasOwn(m.voices,key)?voices:audio,f=map===voices?key:+key;
   const b=await bytes(info.path,"audio/wav",info.bytes,info.sha256);
   const pcm=await new OfflineAudioContext(1,1,info.hz).decodeAudioData(b.buffer);
   if(pcm.numberOfChannels!==1||pcm.sampleRate!==info.hz||pcm.length!==info.count)throw Error("Madara PCM dimensions");
   if(info.levels){
    const stereo=new AudioBuffer({length:pcm.length,sampleRate:info.hz,numberOfChannels:2});
    info.levels.forEach((level,c)=>{const out=stereo.getChannelData(c),raw=pcm.getChannelData(0);for(let i=0;i<out.length;i++)out[i]=raw[i]*level/32768;});
    map.set(f,stereo);
   }else map.set(f,pcm);
  }
  if(group==="reactions"){guard=await loadOriginalMadaraGuard({signal});if(!isOriginalMadaraGuard(guard))throw Error("Madara guard resource required");}
  if(signal?.aborted)throw Error("cancelled");
  const row=f=>Number.isInteger(f)&&Object.hasOwn(m.rows,f)?m.rows[f]:null;
  function box(idx,f,x,y,face){
   const mark=row(f)?.[idx];if(!image.size||!mark||!valid(x,y,face))return null;
   const corners=[[0,0],[1319/20,0],[0,810/20],[1319/20,810/20]].map(p=>point(m.outer,...point(mark,...p)));
   const xx=corners.map(p=>x+face*p[0]),yy=corners.map(p=>y+p[1]);
   return {x:Math.min(...xx),y:Math.min(...yy),width:Math.max(...xx)-Math.min(...xx),height:Math.max(...yy)-Math.min(...yy)};
  }
  const pack=Object.freeze({
   face:role=>image.get(role)??null,sound:f=>audio.get(f)??null,voice:key=>voices.get(key==="hurt"||key==="hurtFly"||key==="fly"?"hurt1":key)??null,
   bodyArea:(f,x,y,face)=>f>=917&&f<=934?guard?.bodyArea(f,x,y,face)??null:box(1,f,x,y,face),attackArea:(f,x,y,face)=>box(2,f,x,y,face),
   draw(ctx,f,x,y,face,childTick=0){
    if(f>=917&&f<=934)return guard?.draw(ctx,f,x,y,face,childTick)??false;
    const layers=row(f)?.[0],im=image.get("actor");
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
   dispose(){if(own.delete(pack)){for(const im of image.values())im.close();image.clear();audio.clear();voices.clear();guard?.dispose();}}
  });
  own.set(pack,group);return pack;
 }catch{for(const im of image.values())im.close();guard?.dispose();return null;}
}
