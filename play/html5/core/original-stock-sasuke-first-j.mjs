// Verified source F2/#548 neutral J media; no roster/battle admission.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base = new URL("../assets/stock-sasuke-first-j/",import.meta.url);
const pin = "ede418dbf520bcc823243f9ed02c48e8083d035c27c543096f79b2900732944e";
async function verified(path,type,max,hash){
  const bytes=await readWinnerAssetBytes(new URL(path,base),type,max);
  if(await winnerDigest(bytes)!==hash) throw Error("Sasuke J1 asset pin: "+path);
  return bytes;
}
export async function loadOriginalSasukeFirstJ(){
  let image=null;
  try{
    const m=JSON.parse(new TextDecoder().decode(await verified("manifest.json","application/json",8192,pin)));
    const a=m.atlas, png=await verified(a.path,"image/png",32000,a.sha256);
    image=await createImageBitmap(new Blob([png],{type:"image/png"}));
    if(image.width!==a.width||image.height!==a.height) throw Error("Sasuke J1 atlas size");
    const decoder=new OfflineAudioContext(2,1,44100);
    const audio=new Map(await Promise.all(Object.values(m.audio).map(async s=>{
      const bytes=await verified(s.path,"audio/wav",s.count*s.channels*2+44,s.sha256);
      const sound=await decoder.decodeAudioData(bytes.buffer);
      if(sound.sampleRate!==s.rate||sound.numberOfChannels!==s.channels||sound.length!==s.count) throw Error("Sasuke J1 audio");
      return [s.id,sound];
    })));
    return Object.freeze({
      draw(ctx,frame,x,y,facing){
        const shape=Number.isInteger(frame)?m.shapes[frame-m.start]:null;
        if(!image||!shape||![1,-1].includes(facing)||!Number.isFinite(x)||!Number.isFinite(y))return false;
        const c=m.cells[shape];
        ctx.save();ctx.translate(x,y);ctx.scale(facing,1);ctx.drawImage(image,...c.crop,c.x,c.y,c.width,c.height);ctx.restore();
        return true;
      },
      // Pass the one-shot soundId from stepSasukeFirstJ, not the held frame.
      sound(id){return audio.get(id)??null;},
      dispose(){audio.clear();image?.close();image=null;},
    });
  }catch{image?.close();return null;}
}
