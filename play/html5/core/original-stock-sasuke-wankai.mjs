// Signed #548 original transform cels, retained exact layered coordinates and transformed source tint.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const owners=new WeakSet(),base=new URL("../assets/stock-sasuke-wankai/",import.meta.url),F=Object.freeze;
export const isOriginalSasukeWankai=p=>owners.has(p);
export async function loadOriginalSasukeWankai({signal}={}){
 let image;const sounds=new Map();
 const read=async(path,mime,max,sha)=>{const b=await readWinnerAssetBytes(new URL(path,base),mime,max,{signal});if(await winnerDigest(b)!==sha)throw Error("Sasuke transform digest");return b;};
 try{
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",20000,"c0960736b781f283952bd4239e9256046bd6f09c5098964356d0b83484c7fb5d")));
  const a=m.atlas,png=await read(a.path,"image/png",65536,a.sha256);image=await createImageBitmap(new Blob([png],{type:"image/png"}));
  if(image.width!==195||image.height!==1881)throw Error("Sasuke transform dimensions");
  for(const [id,s] of Object.entries(m.sounds)){
   const buf=await read(s.path,"audio/wav",44+2*s.count*s.channels,s.sha256),pcm=await new OfflineAudioContext(s.channels,1,s.rate).decodeAudioData(buf.buffer);
   if(pcm.length!==s.count||pcm.sampleRate!==s.rate||pcm.numberOfChannels!==s.channels)throw Error("Sasuke transform PCM");
   sounds.set(+id,F({pcm,loops:s.loops}));
  }
  if(signal?.aborted)throw Error("Aborted");
  const valid=f=>owners.has(pack)&&Number.isInteger(f)&&f>=1031&&f<=1171;
  const pack=F({draw(ctx,f,x,y,d){if(!valid(f)||![x,y].every(Number.isFinite)||![1,-1].includes(d))return false;ctx.save();try{ctx.translate(x,y);ctx.scale(d,1);ctx.translate(-11/20,-454/20);ctx.scale(1,65582/65536);
   for(const [id,[a,b,c,e,dx,dy]] of m.frames[f-1031]){const z=m.cells[id];ctx.save();try{ctx.transform(a/65536,b/65536,c/65536,e/65536,dx/20,dy/20);ctx.drawImage(image,...z.crop,z.left/20,z.top/20,z.width,z.height);}finally{ctx.restore();}}
  }finally{ctx.restore();}return true;},soundAt:f=>valid(f)?sounds.get(f===1059?115:f===1062?517:0)??null:null,
   dispose(){if(owners.delete(pack)){image.close();sounds.clear();}}});owners.add(pack);return pack;
 }catch{image?.close();sounds.clear();return null;}
}
