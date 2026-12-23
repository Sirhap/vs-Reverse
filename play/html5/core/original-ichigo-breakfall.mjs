// The F841–851 quick recovery is not the natural F823–831 recovery.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const root=new URL("../assets/ichigo-breakfall/",import.meta.url),own=new WeakSet();
export const isOriginalIchigoBreakfall=p=>own.has(p);
export async function loadOriginalIchigoBreakfall({signal}={}){
 let image;
 try{
  const read=async(path,type,max,pin)=>{const bytes=await readWinnerAssetBytes(new URL(path,root),type,max,{signal});
   if(await winnerDigest(bytes)!==pin)throw Error("Incorrect base Ichigo recovery");return bytes;};
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",8192,"3fd8664b0fc001ec45db9f13223b5c6fd45715cf237c2705e8e19ec1f603fb01")));
  image=await createImageBitmap(new Blob([await read("ichigo.png","image/png",65536,m.atlas.sha256)],{type:"image/png"}));
  if(image.width!==m.atlas.width||image.height!==m.atlas.height)throw Error("recovery atlas size");
  const audio={};
  for(const a of Object.values(m.audio)){
   const ac=new OfflineAudioContext(1,1,a.hz),src=await ac.decodeAudioData((await read(a.file,"audio/wav",44+a.count*2,a.sha256)).buffer);
   if(src.length!==a.count||src.numberOfChannels!==1||src.sampleRate!==a.hz)throw Error("recovery sound");
   const n=a.outPoint44===null?src.length:a.outPoint44*a.hz/44100,b=ac.createBuffer(2,n,a.hz);
   for(let j=0;j<2;j++){const dst=b.getChannelData(j),raw=src.getChannelData(0);for(let i=0;i<n;i++)dst[i]=raw[i]*a.level[j]/32768;}
   audio[a.id]=b;
  }
  const pack=Object.freeze({audio:Object.freeze(audio),draw(ctx,frame,x,y,facing){
   const r=m.rows[frame];if(!own.has(pack)||!r||!Number.isInteger(frame)||![1,-1].includes(facing)||![x,y].every(Number.isFinite))return false;
   const [id,dx,dy]=r,[sx,sy,w,h,l,t]=m.cells[id];
   ctx.save();try{ctx.translate(x,y);ctx.scale(facing,1);ctx.translate(dx,dy);ctx.scale(-1,1);ctx.drawImage(image,sx,sy,w,h,l,t,w,h);}finally{ctx.restore();}return true;
  },dispose(){if(own.delete(pack))image.close();}});
  signal?.throwIfAborted();own.add(pack);return pack;
 }catch{image?.close();return null;}
}
