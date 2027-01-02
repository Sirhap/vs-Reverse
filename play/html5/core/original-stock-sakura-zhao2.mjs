import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {stockSecondJWorldRect} from "./stock-second-j.mjs";
const base=new URL("../assets/stock-sakura-zhao2/",import.meta.url),live=new WeakSet();
export const isOriginalSakuraZhao2=p=>live.has(p);
export async function loadOriginalSakuraZhao2({signal}={}){
 let image=null;
 try{
  const read=async(file,mime,bytes,pin)=>{
   const b=await readWinnerAssetBytes(new URL(file,base),mime,bytes,{signal});
   if(b.length!==bytes||await winnerDigest(b)!==pin)throw Error("Sakura zhao2 source");
   return b;
  };
  const raw=await read("manifest.json","application/json",4314,"2a69e293b5f7d4e78f5093f36253e0abf8a42746cbb34c16a0bbeec14f5bfce9");
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw));
  if(m.schema!=="sakura-zhao2/v1"||m.actor!==629||m.cells.length!==25)throw Error("Sakura zhao2 layout");
  const png=await read("actor.png","image/png",...m.files["actor.png"]);
  image=await createImageBitmap(new Blob([png],{type:"image/png"}));
  if(image.width!==m.width||image.height!==m.height)throw Error("Sakura zhao2 atlas");
  const pcm=async(file,meta,channels,rate,frames,offset=0,gains=null)=>{
   const wav=await read(file,"audio/wav",...meta),ctx=new OfflineAudioContext(2,1,rate);
   const b=await ctx.decodeAudioData(wav.buffer);
   if(b.length!==frames||b.numberOfChannels!==channels||b.sampleRate!==rate)throw Error("Sakura zhao2 PCM");
   if(!gains)return b;
   // SWF SOUNDINFO inPoint is in 44.1 kHz units. Both mono effects have one stereo envelope.
   const out=ctx.createBuffer(2,frames-offset,rate),samples=b.getChannelData(0).subarray(offset);
   gains.forEach((gain,c)=>out.copyToChannel(samples.map(v=>v*gain/32768),c));
   return out;
  };
  const audio=Object.freeze({
   270:await pcm("sound-270.wav",m.files["sound-270.wav"],2,44100,38016),
   137:await pcm("../naruto-zhao3/sound-115.wav",[16566,"b0ae8e315606e0503414e9f6d7e9932617b1c1b1040112d04b9e4edd2c743469"],1,22050,8261,0,[0x4f91,0x50b9]),
   72:await pcm("../stock-sasuke-xz-air-u/sound-102.wav",[18476,"ab1e997b9a70c61d86e8fa4afa98547dca487b77a113fa6b7c7e3734224e29cf"],1,11025,9216,1100,[0x3e45,0x3f6c])
  });
  if(signal?.aborted)throw Error("Sakura zhao2 aborted");
  const [x,y,width,height]=m.body,marker={x,y,width,height};
  const valid=s=>live.has(pack)&&Number.isInteger(s.frame)&&s.frame>=411&&s.frame<436&&
   [s.x,s.y].every(Number.isFinite)&&[1,-1].includes(s.facing);
  const pack=Object.freeze({audio,
   body:s=>valid(s)?stockSecondJWorldRect(marker,s):null,
   draw(ctx,s){
    if(!valid(s))return false;
    ctx.save();
    try{
     ctx.translate(s.x,s.y);ctx.scale(s.facing,1);
     const initial=ctx.globalAlpha;
     for(const [id,dest,alpha] of m.cells[s.frame-411]){
      ctx.globalAlpha=initial*alpha;ctx.drawImage(image,...m.crops[id],...dest);
     }
    }finally{ctx.restore();}
    return true;
   },
   dispose(){if(live.delete(pack))image.close();image=null;}
  });
  live.add(pack);return pack;
 }catch{image?.close();return null;}
}
