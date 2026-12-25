// Exact source F2/#642, J3, type6 #507 and #29 with ordinary Naruto hurt voice.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {loadOriginalTentenType6,isOriginalTentenType6} from "./original-tenten-type6.mjs";
const root=new URL("../assets/stock-ichigo-third-j/",import.meta.url),pin="167f9239bb7217b049c775af7da3a66163cc486acc47318ed1d9092371e36c57",owned=new WeakSet();
export const isOriginalIchigoThirdJ=p=>owned.has(p);
export async function loadOriginalIchigoThirdJ({signal}={}){
 let image=null,impact=null;
 async function bytes(url,mime,limit,sha){const v=await readWinnerAssetBytes(url,mime,limit,{signal});if(await winnerDigest(v)!==sha)throw Error("Ichigo third J pin");return v;}
 try{
  const [raw,media]=await Promise.all([bytes(new URL("manifest.json",root),"application/json",12000,pin),loadOriginalTentenType6({signal})]);
  impact=media;if(!isOriginalTentenType6(impact))throw Error("original type6");
  const m=JSON.parse(new TextDecoder().decode(raw)),a=m.atlas,s=m.audio;
  if(m.schema!=="ichigo-third-j/v1"||m.actor!==642||m.source!=="8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2"||m.outer.join()!=="65536,0,0,65536,20,-479"||s.id!==149||m.skippedCue.inPoint44!==m.skippedCue.sourceSamples*2)throw Error("Ichigo J3 identity");
  const [png,wav,hurt]=await Promise.all([bytes(new URL(a.path,root),"image/png",100000,a.sha256),bytes(new URL(s.path,root),"audio/wav",s.bytes,s.sha256),
    bytes(new URL("../stock-rukia-j3-impact-audio/naruto-hurt.wav",root),"audio/wav",21932,"672a664bbc2f5aee68f125f5ba14b686a6fa0114c4f0baf820934a3cef00ea72")]);
  image=await createImageBitmap(new Blob([png],{type:"image/png"}));
  const [mono,voice]=await Promise.all([new OfflineAudioContext(1,1,s.rate).decodeAudioData(wav.buffer),new OfflineAudioContext(1,1,22050).decodeAudioData(hurt.buffer)]);
  if(image.width!==a.width||image.height!==a.height||mono.length!==s.count||mono.sampleRate!==s.rate||voice.length!==10944||voice.sampleRate!==22050||signal?.aborted)throw Error("Ichigo third J media dimensions");
  const stereo=new AudioBuffer({length:mono.length,sampleRate:mono.sampleRate,numberOfChannels:2}),input=mono.getChannelData(0);
  s.levels.forEach((level,c)=>{const out=stereo.getChannelData(c);for(let i=0;i<out.length;i++)out[i]=input[i]*level/32768;});
  const pack=Object.freeze({swing:stereo,voice,impact,
   draw(ctx,actor){const f=actor?.frame,cell=m.frames[f];if(!owned.has(pack)||!Number.isInteger(f)||!(f>=164&&f<=183)||!cell||![1,-1].includes(actor.facing))return false;
    const [sx,sy,sw,sh,x,y]=cell;ctx.save();try{ctx.translate(actor.renderX??actor.x,actor.renderY??actor.y);ctx.scale(actor.facing,1);ctx.drawImage(image,sx,sy,sw,sh,x,y,sw,sh);}finally{ctx.restore();}return true;},
   dispose(){if(owned.delete(pack)){image.close();impact.dispose();}}});
  owned.add(pack);return pack;
 }catch{image?.close();impact?.dispose();return null;}
}
