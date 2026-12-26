// Verified base Sasuke F2/#548 air U original atlas, afterimage and source envelope audio.
import {tintStockGroundDashShadowPixels} from "./stock-ground-dash-shadow-paint.mjs";
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-sasuke-air-u/",import.meta.url),live=new WeakSet();
const pin="11329bdc6a3143c5125e94396ee999dc38e53dbd53aa4a83a643a9b7a504cf3d";
export const isOriginalSasukeAirU=pack=>live.has(pack);
async function verified(path,type,max,hash){
 const bytes=await readWinnerAssetBytes(new URL(path,base),type,max);
 if(await winnerDigest(bytes)!==hash)throw Error("Sasuke air U asset pin "+path);
 return bytes;
}
export async function loadOriginalSasukeAirU(){
 let image=null,tinted=null;
 try{
  const m=JSON.parse(new TextDecoder().decode(await verified("manifest.json","application/json",8192,pin)));
  const a=m.atlas,png=await verified(a.path,"image/png",64000,a.sha256);
  image=await createImageBitmap(new Blob([png],{type:"image/png"}));
  if(image.width!==a.width||image.height!==a.height)throw Error("Sasuke air U atlas size");
  tinted=new OffscreenCanvas(image.width,image.height);
  const tintCtx=tinted.getContext("2d",{willReadFrequently:true});tintCtx.drawImage(image,0,0);
  const data=tintCtx.getImageData(0,0,image.width,image.height);
  if(data.data.some((x,i)=>i%4===3&&x!==0&&x!==255))throw Error("Sasuke air U source alpha");
  data.data.set(tintStockGroundDashShadowPixels(data.data,[28,99,207]));tintCtx.putImageData(data,0,0);
  const audio=new Map(await Promise.all(Object.values(m.audio).map(async s=>{
    const bytes=await verified(s.path,"audio/wav",s.count*s.channels*2+44,s.sha256);
    const sound=await new OfflineAudioContext(s.channels,1,s.rate).decodeAudioData(bytes.buffer);
    if(sound.sampleRate!==s.rate||sound.numberOfChannels!==s.channels||sound.length!==s.count)throw Error("Sasuke air U audio");
    return [s.id,sound];
  })));
  const pack=Object.freeze({
   draw(ctx,frame,x,y,facing,{shadow=false}={}){
    const shape=Number.isInteger(frame)?m.shapes[frame-m.start]:null;
    if(!image||!shape||![1,-1].includes(facing)||!Number.isFinite(x)||!Number.isFinite(y))return false;
    const c=m.cells[shape];
    ctx.save();try{ctx.translate(x,y);ctx.scale(facing,1);ctx.drawImage(shadow?tinted:image,...c.crop,c.x,c.y,c.width,c.height);}finally{ctx.restore();}
    return true;
   },
   sound(id){return live.has(pack)?audio.get(id)??null:null;},
   dispose(){if(live.delete(pack)){audio.clear();image?.close();image=null;tinted=null;}}
  });
  live.add(pack);return pack;
 }catch{image?.close();return null;}
}
