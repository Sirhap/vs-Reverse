// Base Sasuke only, outer F2/#548. Media availability does not mint an ARC battle receipt.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-sasuke-encounter/",import.meta.url);
const pin="1e5f2c7edcd9cdca049702f4b45274fc0cb96f3af1ab98cfb526704447bd1d45";
const owned=new WeakSet();
export const isOriginalSasukeEncounter=pack=>owned.has(pack);
export async function loadOriginalSasukeEncounter({signal}={}){
  const images=new Map(),sounds=new Map();
  async function bytes(path,type,max,hash){
    const data=await readWinnerAssetBytes(new URL(path,base),type,max,{signal});
    if(await winnerDigest(data)!==hash)throw Error("Sasuke encounter pin");
    return data;
  }
  try{
    const m=JSON.parse(new TextDecoder().decode(await bytes("manifest.json","application/json",32768,pin)));
    if(m.schema!=="sasuke-encounter/v1"||m.actor!==548)throw Error("Sasuke actor");
    for(const [name,p] of Object.entries({actor:m.atlas,...m.faces})){
      const image=await createImageBitmap(new Blob([await bytes(p.path,"image/png",65536,p.sha256)],{type:"image/png"}));
      images.set(name,image);
      if(image.width!==p.width||image.height!==p.height)throw Error("Sasuke image size");
    }
    for(const [key,p] of Object.entries(m.audio)){
      const ctx=new OfflineAudioContext(2,1,p.hz);
      const s=await ctx.decodeAudioData((await bytes(p.path,"audio/wav",p.count*p.ch*2+44,p.sha256)).buffer);
      if(s.length!==p.count||s.sampleRate!==p.hz||s.numberOfChannels!==p.ch)throw Error("Sasuke audio dimensions");
      if(key==="864"||key==="874"){
        // StartSound envelope is one point at zero with separate L/R 0..32768 gains.
        // F874 additionally has HasOutPoint (9400 samples in 44.1kHz Pos44 units), not HasInPoint.
        const [count,l,r]=key==="864"?[8064,0x33e4,0x32bd]:[4700,0x5307,0x5555];
        const clipped=ctx.createBuffer(2,count,p.hz),raw=s.getChannelData(0);
        for(const [i,gain] of [l,r].entries()){
          const channel=clipped.getChannelData(i);
          for(let j=0;j<count;j++)channel[j]=raw[j]*gain/32768;
        }
        sounds.set(key,clipped);
      }else sounds.set(key,s);
    }
    if(signal?.aborted)throw Error("aborted");
    const row=(frame)=>Number.isInteger(frame)?m.rows[frame]:null;
    const [a,,,d,tx,ty]=m.outer,sy=d/65536;
    const pack=Object.freeze({
      face(role){return Object.hasOwn(m.faces,role)?images.get(role)??null:null;},
      // Controller-driven hurt/hurtFly/die all use the registered #1 snd_hurt1.
      voice(role){return ["hurt","hurtFly","die"].includes(role)?sounds.get("voice")??null:null;},
      sound(frame){return Number.isInteger(frame)?sounds.get(String(frame))??null:null;},
      bodyArea(frame,x,y,facing){
        const b=row(frame)?.[5];if(!owned.has(pack)||!b||!Number.isFinite(x)||!Number.isFinite(y)||![1,-1].includes(facing))return null;
        const left=(tx+a*b[4]/65536)/20,top=(ty+sy*b[5])/20,width=a*b[0]/65536**2*1319/20,height=sy*b[3]/65536*810/20;
        return {x:x+(facing===1?left:-left-width),y:y+top,width,height};
      },
      // childTick is zero based and continues when the FighterMC stops its root on a clip (#424/#476).
      draw(ctx,frame,x,y,facing,childTick=0){
        const r=row(frame),img=images.get("actor");
        if(!img||!r||![1,-1].includes(facing)||!Number.isFinite(x)||!Number.isFinite(y)||!Number.isSafeInteger(childTick)||childTick<0)return false;
        const [mx,my,dx,dy,ids]=r,[sx,iy,w,h,l,t]=m.leaves[ids[childTick%ids.length]];
        ctx.save();ctx.translate(x,y);ctx.scale(facing,1);ctx.translate(tx/20,ty/20);ctx.scale(a/65536,sy);
        ctx.translate(dx,dy);ctx.scale(mx,my);ctx.drawImage(img,sx,iy,w,h,l,t,w,h);ctx.restore();return true;
      },
      dispose(){if(owned.delete(pack)){for(const im of images.values())im.close();images.clear();sounds.clear();}}
    });owned.add(pack);return pack;
  }catch{for(const im of images.values())im.close();return null;}
}
