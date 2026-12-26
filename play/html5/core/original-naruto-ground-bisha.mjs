// Original #737 必杀 F612–704, including the authored F649 alternative
// timelines, #6 (bsface2), and exact PCM/placement envelopes.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const root=new URL("../assets/naruto-ground-bisha/",import.meta.url),owned=new WeakSet(),pin="b823494961beed7c1ded488ad7ddb2cd4ef14dd322dd0d826db31933997cda18";
export const isOriginalNarutoGroundBisha=p=>owned.has(p);
export async function loadOriginalNarutoGroundBisha({signal}={}){
 if(signal?.aborted||root.origin!==globalThis.location?.origin)return null;
 async function read(file,mime,max,digest){const b=await readWinnerAssetBytes(new URL(file,root),mime,max,{signal});if(await winnerDigest(b)!==digest)throw Error("Naruto ground bisha source mismatch");return b;}
 let image,face;
 try{
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",32768,pin)));
  image=await createImageBitmap(new Blob([await read("move.png","image/png",180000,m.atlas.sha256)],{type:"image/png"}));
  face=await createImageBitmap(new Blob([await read(m.portrait.file,"image/png",80000,m.portrait.sha256)],{type:"image/png"}));
  if(image.width!==m.atlas.width||image.height!==m.atlas.height||face.width!==169||face.height!==120)throw Error("Naruto ground bisha source art dimensions");
  const audio={};
  for(const [id,s] of Object.entries(m.audio)){
   const raw=await read(s.file,"audio/wav",44+2*s.samples*s.channels,s.sha256),ctx=new OfflineAudioContext(s.channels,1,s.rate),pcm=await ctx.decodeAudioData(raw.buffer);
   if(pcm.length!==s.samples||pcm.sampleRate!==s.rate||pcm.numberOfChannels!==s.channels)throw Error("Naruto ground bisha PCM");
   const from=(s.inPoint44??0)*s.rate/44100,to=s.outPoint44===undefined?s.samples:s.outPoint44*s.rate/44100;
   if(s.envelope){
    const [first,last]=s.envelope,clip=ctx.createBuffer(2,to-from,s.rate),mono=pcm.getChannelData(0);
    for(let c=0;c<2;c++){const dst=clip.getChannelData(c);for(let j=0;j<dst.length;j++){const t=(j+from)*44100/s.rate,ratio=last?Math.min(1,Math.max(0,(t-first[0])/(last[0]-first[0]))):0;dst[j]=mono[j+from]*(first[c+1]+(last?last[c+1]-first[c+1]:0)*ratio)/32768;}}audio[id]=clip;
   }else if(from||to!==s.samples){const clip=ctx.createBuffer(s.channels,to-from,s.rate);for(let c=0;c<s.channels;c++)clip.copyToChannel(pcm.getChannelData(c).subarray(from,to),c);audio[id]=clip;}
   else audio[id]=pcm;
  }
  if(signal?.aborted)throw Error("Aborted");
  const f=Object.freeze,sy=m.outer[3]/65536,ox=m.outer[4]/20,oy=m.outer[5]/20,marker=v=>v?f({x:ox+v[4]/20,y:oy+sy*v[5]/20,width:1319/20*v[0]/65536,height:810/20*v[3]/65536*sy}):null,rows={};
  for(const [n,r] of Object.entries(m.rows))rows[n]=f({body:marker(r.body),hit:r.hit?f({rect:marker(r.hit.slice(1)),vo:f({id:r.hit[0],...m.hits[r.hit[0]]})}):null,layers:r.paint.length});
  const pack=f({face,frame:n=>owned.has(pack)&&Number.isInteger(n)?rows[n]??null:null,sounds:n=>owned.has(pack)?(m.frameSounds[n]??[]).map(i=>audio[i]):[],
   draw(ctx,n,x,y,d){if(!pack.frame(n)||![x,y].every(Number.isFinite)||![1,-1].includes(d))return false;ctx.save();try{ctx.translate(x,y);ctx.scale(d,1);ctx.translate(ox,oy);ctx.scale(1,sy);
    for(const [,sid,a,b,c,e,tx,ty] of m.rows[n].paint){const [sx,acy,w,h,l,t]=m.cells[sid];ctx.save();try{ctx.transform(a/65536,b/65536,c/65536,e/65536,tx/20,ty/20);ctx.drawImage(image,sx,acy,w,h,l,t,w,h);}finally{ctx.restore();}}
   }finally{ctx.restore();}return true;},dispose(){if(owned.delete(pack)){image.close();face.close();}}
  });owned.add(pack);return pack;
 }catch{image?.close();face?.close();return null;}
}
