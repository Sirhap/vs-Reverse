// Verified base Sasuke F2/#548 S+J source atlas, cropped #115 and shared enveloped #118.
import {tintStockGroundDashShadowPixels} from "./stock-ground-dash-shadow-paint.mjs";
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-sasuke-down-j/",import.meta.url),live=new WeakSet();
const pin="eceebbfec95d34b35f58e202eb725965bc6c207c01b5bdb57419b53e0a7743af";
export const isOriginalSasukeDownJ=pack=>live.has(pack);
async function verified(path,type,max,hash){
 const bytes=await readWinnerAssetBytes(new URL(path,base),type,max);
 if(await winnerDigest(bytes)!==hash)throw Error("Sasuke S+J asset pin "+path);
 return bytes;
}
export async function loadOriginalSasukeDownJ(){
 let image=null,tinted=null,throwShadow=null;
 try{
  const m=JSON.parse(new TextDecoder().decode(await verified("manifest.json","application/json",8192,pin)));
  const a=m.atlas,png=await verified(a.path,"image/png",64000,a.sha256);
  image=await createImageBitmap(new Blob([png],{type:"image/png"}));
  if(image.width!==a.width||image.height!==a.height)throw Error("Sasuke S+J atlas size");
  tinted=new OffscreenCanvas(image.width,image.height);
  const tintCtx=tinted.getContext("2d",{willReadFrequently:true});tintCtx.drawImage(image,0,0);
  const data=tintCtx.getImageData(0,0,image.width,image.height);
  if(data.data.some((x,i)=>i%4===3&&x!==0&&x!==255))throw Error("Sasuke S+J source alpha");
  data.data.set(tintStockGroundDashShadowPixels(data.data,[28,99,207]));tintCtx.putImageData(data,0,0);
  const audio=new Map(await Promise.all(Object.values(m.audio).map(async s=>{
    const bytes=await verified(s.path,"audio/wav",s.count*s.channels*2+44,s.sha256);
    const sound=await new OfflineAudioContext(s.channels,1,s.rate).decodeAudioData(bytes.buffer);
    if(sound.sampleRate!==s.rate||sound.numberOfChannels!==s.channels||sound.length!==s.count)throw Error("Sasuke S+J audio");
    return [s.id,sound];
  })));
  const pack=Object.freeze({
   draw(ctx,frame,x,y,facing,{shadow=false,glow=false}={}){
    const shape=Number.isInteger(frame)?m.shapes[frame-m.start]:null;
    if(!image||!shape||![1,-1].includes(facing)||!Number.isFinite(x)||!Number.isFinite(y))return false;
    if(shadow==="throw2"&&!throwShadow){
     // Same six shapes with the source F512 (+110,-50,+255) ColorTransform.
     throwShadow=new OffscreenCanvas(image.width,image.height);const tx=throwShadow.getContext("2d",{willReadFrequently:true});tx.drawImage(image,0,0);
     const rgba=tx.getImageData(0,0,image.width,image.height);rgba.data.set(tintStockGroundDashShadowPixels(rgba.data,[110,-50,255]));tx.putImageData(rgba,0,0);
    }
    const c=m.cells[shape];
    ctx.save();try{ctx.translate(x,y);ctx.scale(facing,1);if(glow){ctx.shadowColor="white";ctx.shadowBlur=10;}ctx.drawImage(shadow==="throw2"?throwShadow:shadow?tinted:image,...c.crop,c.x,c.y,c.width,c.height);}finally{ctx.restore();}
    return true;
   },
   sound(id){return live.has(pack)?audio.get(id)??null:null;},
   dispose(){if(live.delete(pack)){audio.clear();image?.close();image=null;tinted=null;throwShadow=null;}}
  });
  live.add(pack);return pack;
 }catch{image?.close();return null;}
}
