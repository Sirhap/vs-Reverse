// First-form Naruto's 招1, with an independent detached projectile (not a melee marker).
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const root=new URL("../assets/naruto-ground-u/",import.meta.url),owned=new WeakSet();
const pin="506568e422dd6d2e66881b127bf7b47f58d0e3d3200e4320496c9d0c2229da1d";
export const isOriginalNarutoGroundU=p=>owned.has(p);
const valid=(x,y,d)=>[x,y].every(Number.isFinite)&&(d===1||d===-1);
export async function loadOriginalNarutoGroundU({signal}={}){
 if(signal?.aborted||root.origin!==globalThis.location?.origin)return null;
 async function read(path,mime,max,digest){const b=await readWinnerAssetBytes(new URL(path,root),mime,max,{signal});if(await winnerDigest(b)!==digest)throw Error("Naruto 招1 source mismatch");return b;}
 let image;
 try{
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",8192,pin)));
  const png=await read("move.png","image/png",24576,m.atlas.sha256);image=await createImageBitmap(new Blob([png],{type:"image/png"}));
  if(image.width!==m.atlas.width||image.height!==m.atlas.height)throw Error("Naruto 招1 atlas dimensions");
  const wav=await read("swing.wav","audio/wav",44+2*m.audio.samples,m.audio.sha256);
  const sound=await new OfflineAudioContext(1,1,m.audio.rate).decodeAudioData(wav.buffer);
  if(signal?.aborted||sound.length!==m.audio.samples||sound.sampleRate!==m.audio.rate||sound.numberOfChannels!==1)throw Error("Naruto 招1 sound");
  const sy=m.outer[3]/65536,ox=m.outer[4]/20,oy=m.outer[5]/20;
  const body=Object.freeze({x:ox+m.body[4]/20,y:oy+sy*m.body[5]/20,width:1319/20*m.body[0]/65536,height:810/20*m.body[3]/65536*sy});
  const [a,,,d,tx,ty]=m.marker;
  const l=tx/20,t=((m.spawn[5]+ty)*sy-m.spawn[5])/20,w=1319/20*a/65536,h=810/20*d/65536*sy;
  const rows=m.actorShape,vo=Object.freeze({id:"zh1",...m.hitVO});
  const paint=(ctx,s)=>{const [x,y,w,h,l,t]=m.cells[s];ctx.drawImage(image,x,y,w,h,l,t,w,h);};
  const pack=Object.freeze({sound,hitVO:vo,body,
   draw(ctx,frame,x,y,d,bullet=false){if(!owned.has(pack)||!Number.isInteger(frame)||!valid(x,y,d))return false;
    const r=bullet?m.bulletLayers[frame-1]:rows[frame-401];if(!r)return false;
    ctx.save();try{ctx.translate(x,y);ctx.scale(d,1);
     if(bullet){for(const [sid,a,b,c,e,tx,ty] of r){ctx.save();try{ctx.transform(a/65536,b/65536,c/65536,e/65536,tx/20,ty/20);paint(ctx,sid);}finally{ctx.restore();}}}
     else{ctx.translate(ox,oy);ctx.scale(1,sy);ctx.translate(m.actorPlace[0]/20,m.actorPlace[1]/20);paint(ctx,r);}
    }finally{ctx.restore();}return true;
   },
   spawn(x,y,d,{sourceMirror=false}={}){return owned.has(pack)&&valid(x,y,d)?{x:x+(sourceMirror?d*ox:ox)+d*m.spawn[4]/20,y:y+oy+m.spawn[5]/20}:null;},
   bulletArea(x,y,d){return owned.has(pack)&&valid(x,y,d)?{left:x+(d===1?l:-l-w),top:y+t,right:x+(d===1?l+w:-l),bottom:y+t+h}:null;},
   dispose(){if(owned.delete(pack))image.close();}
  });owned.add(pack);return pack;
 }catch{image?.close();return null;}
}
