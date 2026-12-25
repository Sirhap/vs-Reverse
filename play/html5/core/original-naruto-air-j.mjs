// Original first-form #737 跳砍 F85–96; source shape palette, two live marker
// matrices and the F87 StartSound OutPoint are pinned to the uploaded SWF.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const root=new URL("../assets/naruto-air-j/",import.meta.url),pin="bf954e75fcb608b1efc59a64d6e3e5438e83d33b526ae33e4f44f799f864f4c9",live=new WeakSet(),f=Object.freeze;
export const isOriginalNarutoAirJ=pack=>live.has(pack);
export async function loadOriginalNarutoAirJ({signal}={}){
 if(signal?.aborted||root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.OfflineAudioContext||!globalThis.createImageBitmap)return null;
 async function read(file,mime,max,hash){
  const b=await readWinnerAssetBytes(new URL(file,root),mime,max,{signal});
  if(await winnerDigest(b)!==hash)throw Error("Unexpected original Naruto air J resource");return b;
 }
 let image;
 try{
  const raw=await read("manifest.json","application/json",8192,pin),m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw));
  const png=await read("move.png","image/png",8192,m.atlas.sha256);image=await createImageBitmap(new Blob([png],{type:"image/png"}));
  if(image.width!==m.atlas.width||image.height!==m.atlas.height)throw Error("Wrong original indexed actor");
  const a=m.sound,bytes=await read(a.file,"audio/wav",44+2*a.samples*a.channels,a.sha256);
  const sound=await new OfflineAudioContext(a.channels,1,a.rate).decodeAudioData(bytes.buffer);
  if(sound.sampleRate!==a.rate||sound.length!==a.samples||sound.numberOfChannels!==a.channels||signal?.aborted)throw Error("Wrong source OutPoint");
  const [sx,,,sy,dx,dy]=m.source.outer,marker=([a,,,d,x,y])=>f({x:(dx+x*sx/65536)/20,y:(dy+y*sy/65536)/20,width:1319*a*sx/(65536**2*20),height:810*d*sy/(65536**2*20)});
  const body=marker(m.marker.body),vo=f({id:"tk",...m.hitVO}),frames=m.frames.map(c=>f({...c,body,hit:c.hit?f({vo,rect:marker(c.hit)}):null}));
  const pack=f({image,body,sound,frame:n=>live.has(pack)?frames[n-85]??null:null,
   draw(ctx,n,x,y,facing){const c=pack.frame(n);if(!c||![1,-1].includes(facing))return false;ctx.save();try{ctx.translate(x,y);ctx.scale(facing,1);ctx.drawImage(image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);}finally{ctx.restore();}return true;},
   dispose(){if(live.delete(pack))image.close();}
  });live.add(pack);return pack;
 }catch{image?.close();return null;}
}
