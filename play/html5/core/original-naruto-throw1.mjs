// First-form Naruto #737 摔1, original #386 named catch marker and F525 sounds.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const owned=new WeakSet(),pin="be1fab1d0aafec6000e07198d55ac7c9db6c3418534c34d6010689dfd6fdda47",f=Object.freeze;
export const isOriginalNarutoThrow1=p=>owned.has(p);
export async function loadOriginalNarutoThrow1({signal}={}){
 const root=new URL("../assets/naruto-throw1/",import.meta.url);if(signal?.aborted||root.origin!==globalThis.location?.origin)return null;
 async function read(file,mime,max,digest){const b=await readWinnerAssetBytes(new URL(file,root),mime,max,{signal});if(await winnerDigest(b)!==digest)throw Error("Naruto original throw1 source mismatch");return b;}
 let image;
 try{
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",4096,pin)));
  image=await createImageBitmap(new Blob([await read("move.png","image/png",8192,m.atlas.sha256)],{type:"image/png"}));
  if(image.width!==m.atlas.width||image.height!==m.atlas.height)throw Error("Naruto throw1 atlas mismatch");
  const audio=[];
  for(const s of Object.values(m.audio)){
   const raw=await read(s.file,"audio/wav",44+2*s.samples*s.channels,s.sha256),ctx=new OfflineAudioContext(s.channels,1,s.rate),pcm=await ctx.decodeAudioData(raw.buffer);
   if(pcm.length!==s.samples||pcm.sampleRate!==s.rate||pcm.numberOfChannels!==s.channels)throw Error("Naruto throw1 source sound mismatch");
   audio.push(pcm);
  }
  if(signal?.aborted)throw Error("Aborted");
  const sy=m.outer[3]/65536,ox=m.outer[4]/20,oy=m.outer[5]/20,
    marker=v=>f({x:ox+v[4]/20,y:oy+sy*v[5]/20,width:1319/20*v[0]/65536,height:810/20*v[3]/65536*sy});
  const rows={};
  for(const [n,r] of Object.entries(m.rows)){const c=m.cells[r.shape];rows[n]=f({body:marker(m.body),hit:r.hit?f({rect:marker(m.marker),vo:f({id:r.hit,...m.hits[r.hit]})}):null,cel:f({sx:c[0],sy:c[1],w:c[2],h:c[3],x:ox+r.place[0]/20+c[4],y:oy+sy*(r.place[1]/20+c[5]),scaleY:sy})});}
  const pack=f({frame:n=>owned.has(pack)&&Number.isInteger(n)?rows[n]??null:null,sounds:n=>owned.has(pack)&&n===525?f([...audio]):[],
   draw(ctx,n,x,y,d){const r=pack.frame(n);if(!r||![x,y].every(Number.isFinite)||![1,-1].includes(d))return false;const c=r.cel;ctx.save();try{ctx.translate(x,y);ctx.scale(d,1);ctx.drawImage(image,c.sx,c.sy,c.w,c.h,c.x,c.y,c.w,c.h*c.scaleY);}finally{ctx.restore();}return true;},
   dispose(){if(owned.delete(pack))image.close();}
  });owned.add(pack);return pack;
 }catch{image?.close();return null;}
}
