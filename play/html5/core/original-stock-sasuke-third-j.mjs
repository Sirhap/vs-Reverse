// Verified base Sasuke F2/#548 J3 atlas and authored cropped/enveloped audio.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-sasuke-third-j/",import.meta.url),live=new WeakSet();
const pin="5e985051e1a418727996c6aac50ef91cfef9424415e8a0bb299ee16a7081d4e3";
export const isOriginalSasukeThirdJ=pack=>live.has(pack);
async function verified(path,type,max,hash){
 const bytes=await readWinnerAssetBytes(new URL(path,base),type,max);
 if(await winnerDigest(bytes)!==hash)throw Error("Sasuke J3 asset pin "+path);
 return bytes;
}
export async function loadOriginalSasukeThirdJ(){
 let image=null;
 try{
  const m=JSON.parse(new TextDecoder().decode(await verified("manifest.json","application/json",8192,pin)));
  const a=m.atlas,png=await verified(a.path,"image/png",64000,a.sha256);
  image=await createImageBitmap(new Blob([png],{type:"image/png"}));
  if(image.width!==a.width||image.height!==a.height)throw Error("Sasuke J3 atlas size");
  const audio=new Map(await Promise.all(Object.values(m.audio).map(async s=>{
    const bytes=await verified(s.path,"audio/wav",s.count*s.channels*2+44,s.sha256);
    const sound=await new OfflineAudioContext(s.channels,1,s.rate).decodeAudioData(bytes.buffer);
    if(sound.sampleRate!==s.rate||sound.numberOfChannels!==s.channels||sound.length!==s.count)throw Error("Sasuke J3 audio");
    return [s.id,sound];
  })));
  const pack=Object.freeze({
   draw(ctx,frame,x,y,facing){
    const shape=Number.isInteger(frame)?m.shapes[frame-m.start]:null;
    if(!image||!shape||![1,-1].includes(facing)||!Number.isFinite(x)||!Number.isFinite(y))return false;
    const c=m.cells[shape];
    ctx.save();ctx.translate(x,y);ctx.scale(facing,1);ctx.drawImage(image,...c.crop,c.x,c.y,c.width,c.height);ctx.restore();
    return true;
   },
   sound(id){return live.has(pack)?audio.get(id)??null:null;},
   dispose(){if(live.delete(pack)){audio.clear();image?.close();image=null;}}
  });
  live.add(pack);return pack;
 }catch{image?.close();return null;}
}
