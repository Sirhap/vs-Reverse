// Original #737 招2 / independent #362. The authored F9 timeout animation
// remains distinct from the F10 hit stop; the source marker is retained.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const root=new URL("../assets/naruto-down-u/",import.meta.url),owned=new WeakSet(),pin="ffd62e9f0d431fc90cfe1018a4d6da010fcf6dd72b07922485b661ad01fa0b3c";
export const isOriginalNarutoDownU=p=>owned.has(p);
const valid=(x,y,d)=>[x,y].every(Number.isFinite)&&(d===1||d===-1);
export async function loadOriginalNarutoDownU({signal}={}){
 if(signal?.aborted||root.origin!==globalThis.location?.origin)return null;
 async function read(path,mime,max,digest){const b=await readWinnerAssetBytes(new URL(path,root),mime,max,{signal});if(await winnerDigest(b)!==digest)throw Error("Naruto 招2 source mismatch");return b;}
 let image;
 try{
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",8192,pin)));
  image=await createImageBitmap(new Blob([await read("move.png","image/png",24576,m.atlas.sha256)],{type:"image/png"}));
  if(image.width!==m.atlas.width||image.height!==m.atlas.height)throw Error("Naruto 招2 atlas dimensions");
  const sounds=[];
  for(const a of m.audio){const b=await read(a.path,"audio/wav",44+2*a.samples*a.channels,a.sha256),pcm=await new OfflineAudioContext(a.channels,1,a.rate).decodeAudioData(b.buffer);
   if(pcm.sampleRate!==a.rate||pcm.length!==a.samples||pcm.numberOfChannels!==a.channels)throw Error("Naruto 招2 sound");sounds.push(pcm);}
  if(signal?.aborted)throw Error("Aborted");
  const f=Object.freeze,sy=m.outer[3]/65536,ox=m.outer[4]/20,oy=m.outer[5]/20;
  const body=f({x:ox+m.body[4]/20,y:oy+sy*m.body[5]/20,width:1319/20*m.body[0]/65536,height:810/20*m.body[3]/65536*sy});
  const [a,,,d,tx,ty]=m.marker,l=tx/20,t=((m.spawn[5]+ty)*sy-m.spawn[5])/20,w=1319/20*a/65536,h=810/20*d/65536*sy;
  const paint=(ctx,s)=>{const [x,y,w,h,l,t]=m.cells[s];ctx.drawImage(image,x,y,w,h,l,t,w,h);};
  const p=f({sounds:f(sounds),hitVO:f({id:"zh2",...m.hitVO}),body,
   frame:(n,bullet=false)=>owned.has(p)&&Number.isInteger(n)?bullet?(n>=1&&n<=20?f({visible:!!m.bulletLayers[n-1]?.some(r=>r[7]>0),alpha:m.bulletLayers[n-1][0]?.[7]??0}):null):(n>=430&&n<=460?f({body}):null):null,
   draw(ctx,n,x,y,d,bullet=false){
    if(!p.frame(n,bullet)||!valid(x,y,d))return false;
    ctx.save();try{ctx.translate(x,y);ctx.scale(d,1);
     if(bullet){for(const [sid,a,b,c,e,tx,ty,alpha] of m.bulletLayers[n-1]){ctx.save();try{ctx.transform(a/65536,b/65536,c/65536,e/65536,tx/20,ty/20);ctx.globalAlpha*=alpha/256;paint(ctx,sid);}finally{ctx.restore();}}}
     else{ctx.translate(ox,oy);ctx.scale(1,sy);ctx.translate(m.actorPlace[0]/20,m.actorPlace[1]/20);paint(ctx,m.actorShape[n-430]);}
    }finally{ctx.restore();}return true;
   },
   spawn:(x,y,d)=>owned.has(p)&&valid(x,y,d)?f({x:x+ox+d*m.spawn[4]/20,y:y+oy+m.spawn[5]/20}):null,
   bulletArea:(x,y,d)=>owned.has(p)&&valid(x,y,d)?f({left:x+(d===1?l:-l-w),top:y+t,right:x+(d===1?l+w:-l),bottom:y+t+h}):null,
   dispose(){if(owned.delete(p))image.close();}
  });owned.add(p);return p;
 }catch{image?.close();return null;}
}
