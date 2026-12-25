// Verified base Sasuke F2/#548 neutral U original layered frames and shared sounds.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-sasuke-ground-u/",import.meta.url),live=new WeakSet();
const pin="713fd0e555ae4ea9b82fccd65f917d2abf736b06980b69ef86d728ac1654c7e7";
export const isOriginalSasukeGroundU=pack=>live.has(pack);
async function verified(path,type,max,hash){
 const bytes=await readWinnerAssetBytes(new URL(path,base),type,max);
 if(await winnerDigest(bytes)!==hash)throw Error("Sasuke neutral U asset pin "+path);
 return bytes;
}
export async function loadOriginalSasukeGroundU(){
 let image=null;
 try{
  const m=JSON.parse(new TextDecoder().decode(await verified("manifest.json","application/json",16384,pin)));
  const a=m.atlas,png=await verified(a.path,"image/png",128000,a.sha256);
  image=await createImageBitmap(new Blob([png],{type:"image/png"}));
  if(image.width!==a.width||image.height!==a.height)throw Error("Sasuke neutral U atlas size");
  const audio=new Map(await Promise.all(Object.values(m.audio).map(async s=>{
    const bytes=await verified(s.path,"audio/wav",s.count*s.channels*2+44,s.sha256);
    const sound=await new OfflineAudioContext(s.channels,1,s.rate).decodeAudioData(bytes.buffer);
    if(sound.sampleRate!==s.rate||sound.numberOfChannels!==s.channels||sound.length!==s.count)throw Error("Sasuke neutral U audio");
    return [s.id,sound];
  })));
  const pack=Object.freeze({
   draw(ctx,frame,x,y,facing){
    const layers=Number.isInteger(frame)?m.layers[frame]:null;
    if(!image||!Array.isArray(layers)||![1,-1].includes(facing)||!Number.isFinite(x)||!Number.isFinite(y))return false;
    ctx.save();try{
     ctx.translate(x,y);ctx.scale(facing,1);
     for(const layer of layers){
      const c=m.cells[layer.id],dx=(-11+layer.x+c.left)/20,dy=(-454+65582/65536*(layer.y+c.top))/20;
      ctx.drawImage(image,...c.crop,dx,dy,c.width,c.height);
     }
    }finally{ctx.restore();}
    // F366–368 really have no actor/effect bitmap, not a failed source.
    return true;
   },
   sound(id){return live.has(pack)?audio.get(id)??null:null;},
   dispose(){if(live.delete(pack)){audio.clear();image?.close();image=null;}}
  });
  live.add(pack);return pack;
 }catch{image?.close();return null;}
}
