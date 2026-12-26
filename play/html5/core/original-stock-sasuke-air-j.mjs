// Verified base Sasuke F2/#548 airborne J source atlas and clipped original sound.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-sasuke-air-j/",import.meta.url),live=new WeakSet();
const pin="6783faeb0816766975b64f6bd79f09b29fcb62e22398285bab9d548f318317fd";
export const isOriginalSasukeAirJ=pack=>live.has(pack);
async function verified(path,type,max,hash){
 const bytes=await readWinnerAssetBytes(new URL(path,base),type,max);
 if(await winnerDigest(bytes)!==hash)throw Error("Sasuke air J asset pin "+path);
 return bytes;
}
export async function loadOriginalSasukeAirJ(){
 let image=null;
 try{
  const m=JSON.parse(new TextDecoder().decode(await verified("manifest.json","application/json",16384,pin)));
  const a=m.atlas,png=await verified(a.path,"image/png",128000,a.sha256);
  image=await createImageBitmap(new Blob([png],{type:"image/png"}));
  if(image.width!==a.width||image.height!==a.height)throw Error("Sasuke air J atlas size");
  const audio=new Map(await Promise.all(Object.values(m.audio).map(async s=>{
    const bytes=await verified(s.path,"audio/wav",s.count*s.channels*2+44,s.sha256);
    const sound=await new OfflineAudioContext(s.channels,1,s.rate).decodeAudioData(bytes.buffer);
    if(sound.sampleRate!==s.rate||sound.numberOfChannels!==s.channels||sound.length!==s.count)throw Error("Sasuke air J audio");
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
