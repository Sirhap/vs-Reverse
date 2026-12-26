// Original #737 摔2, ordered left-handed clone layers and independently
// named body/catch/ordinary magic/heavy-down collision markers.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const root=new URL("../assets/naruto-throw2/",import.meta.url),owned=new WeakSet(),pin="558bd7e289186848089fe25e2e44b6851e708de42e3c6daed6ea315449756cdf";
export const isOriginalNarutoThrow2=p=>owned.has(p);
export async function loadOriginalNarutoThrow2({signal}={}){
 if(signal?.aborted||root.origin!==globalThis.location?.origin)return null;
 async function read(file,mime,max,digest){const b=await readWinnerAssetBytes(new URL(file,root),mime,max,{signal});if(await winnerDigest(b)!==digest)throw Error("Naruto original throw2 source mismatch");return b;}
 let image;
 try{
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",16384,pin)));
  image=await createImageBitmap(new Blob([await read("move.png","image/png",32768,m.atlas.sha256)],{type:"image/png"}));
  if(image.width!==m.atlas.width||image.height!==m.atlas.height)throw Error("Naruto throw2 atlas mismatch");
  const audio={};
  for(const [id,s] of Object.entries(m.audio)){
   const raw=await read(s.file,"audio/wav",44+2*s.samples*s.channels,s.sha256),ctx=new OfflineAudioContext(1,1,s.rate),pcm=await ctx.decodeAudioData(raw.buffer);
   if(pcm.length!==s.samples||pcm.sampleRate!==s.rate||pcm.numberOfChannels!==1)throw Error("Naruto throw2 source sound mismatch");
   const clip=ctx.createBuffer(2,s.samples,s.rate),mono=pcm.getChannelData(0),[first,last]=s.envelope;
   for(let i=0;i<2;i++){const dest=clip.getChannelData(i);for(let j=0;j<s.samples;j++){const fraction=last?Math.min(1,Math.max(0,(j*44100/s.rate-first[0])/(last[0]-first[0]))):0;dest[j]=mono[j]*(first[i+1]+(last?last[i+1]-first[i+1]:0)*fraction)/32768;}}
   audio[id]=clip;
  }
  if(signal?.aborted)throw Error("Aborted");
  const f=Object.freeze,sy=m.outer[3]/65536,ox=m.outer[4]/20,oy=m.outer[5]/20,
    marker=v=>f({x:ox+v[4]/20,y:oy+sy*v[5]/20,width:1319/20*v[0]/65536,height:810/20*v[3]/65536*sy}),rows={};
  for(const [n,r] of Object.entries(m.rows))rows[n]=f({body:marker(m.body),hit:r.hit?f({rect:marker(m.markers[r.hit]),vo:f({id:r.hit,...m.hits[r.hit]})}):null,layers:r.paint.length});
  const pack=f({frame:n=>owned.has(pack)&&Number.isInteger(n)?rows[n]??null:null,sounds:n=>owned.has(pack)&&n===555?[audio[387],audio[75]]:[],
   draw(ctx,n,x,y,d){if(!pack.frame(n)||![x,y].every(Number.isFinite)||![1,-1].includes(d))return false;ctx.save();try{ctx.translate(x,y);ctx.scale(d,1);ctx.translate(ox,oy);ctx.scale(1,sy);
    for(const [,sid,a,b,c,e,tx,ty] of m.rows[n].paint){const [sx,acy,w,h,l,t]=m.cells[sid];ctx.save();try{ctx.transform(a/65536,b/65536,c/65536,e/65536,tx/20,ty/20);ctx.drawImage(image,sx,acy,w,h,l,t,w,h);}finally{ctx.restore();}}
   }finally{ctx.restore();}return true;},dispose(){if(owned.delete(pack))image.close();}
  });owned.add(pack);return pack;
 }catch{image?.close();return null;}
}

// Shared Type4 XG_mfdj #690; snd_hit2 #3 is already signed by Naruto's
// common Type2 contact pack. Don't borrow a rival-specific arrow.
import {loadOriginalStockLightMagicHit} from "./original-stock-light-magic-hit.mjs";
const combat=new WeakSet();
export const isOriginalNarutoThrow2Combat=p=>combat.has(p);
export async function loadOriginalNarutoThrow2Combat({signal}={}){
 const [action,magic]=await Promise.all([loadOriginalNarutoThrow2({signal}),loadOriginalStockLightMagicHit()]);
 if(!isOriginalNarutoThrow2(action)||!magic||signal?.aborted){action?.dispose();magic?.dispose();return null;}
 const pack=Object.freeze({action,magic,dispose(){if(combat.delete(pack)){action.dispose();magic.dispose();}}});combat.add(pack);return pack;
}
