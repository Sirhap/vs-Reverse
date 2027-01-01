// Independent Rukia selected Shikai F3/#952 (not F2/#499). Source media only.
import {readWinnerAssetBytes,winnerDigest} from './original-winner-actors.mjs';
const base=new URL('../assets/stock-rukia-shikai-reactions/',import.meta.url),live=new WeakSet(),f=Object.freeze;
export const isOriginalRukiaShikaiReactions=p=>live.has(p);
export async function loadOriginalRukiaShikaiReactions({signal}={}){
 if(signal?.aborted)return null;
 let image;
 try{
   async function bytes(file,mime,count,digest){
     const b=await readWinnerAssetBytes(new URL(file,base),mime,count,{signal});
     if(b.length!==count||await winnerDigest(b)!==digest)throw Error('Original Rukia Shikai digest');return b;
   }
   const m=JSON.parse(new TextDecoder('utf8',{fatal:true}).decode(await bytes('manifest.json','application/json',4212,'2aa1342669706eb00d9f9dd1de57a7e92345ba9bbcec53abaefb3a5026a1f47e')));
   if(m.schema!=='bvn33-rukia-shikai-reactions/v1'||m.source!=='2989b595111317dbbb08d9e7c587f9950f6d6a87be6988ca0ea6158fd39fcd0a'||m.actor!==952||m.outerFrame!==3||m.outer.join()!=='65536,0,0,65536,-11,-474'||m.retainedDownFrame!==987||m.winnerStopFrame!==1137||m.nested[898].length!==8)throw Error('Wrong selected form');
   const a=m.atlas;image=await createImageBitmap(new Blob([await bytes(a.file,'image/png',a.bytes,a.sha256)],{type:'image/png'}));
   if(image.width!==a.width||image.height!==a.height)throw Error('Original source atlas bounds');
   const audio=new Map();
   for(const [frame,id,hz,channels,count,seek] of [[964,899,44100,2,34560,0],[1115,942,22050,1,7399,1633],[1125,951,11025,1,7092,1633]]){
     const v=m.audio[frame];if(v.id!==id||v.hz!==hz||v.channels!==channels||v.count!==count||v.seek!==seek||frame===964&&v.out44!==34500)throw Error('Wrong original source cue');
     const pcm=await new OfflineAudioContext(channels,1,hz).decodeAudioData((await bytes(v.path,'audio/wav',v.bytes,v.sha256)).buffer);
     if(pcm.sampleRate!==hz||pcm.numberOfChannels!==channels||pcm.length!==count)throw Error('Wrong source PCM bounds');
     if(frame===964){const cut=new AudioBuffer({numberOfChannels:channels,sampleRate:hz,length:v.out44});for(let i=0;i<channels;i++)cut.copyToChannel(pcm.getChannelData(i).subarray(0,v.out44),i);audio.set(frame,cut);}
     else audio.set(frame,pcm);
   }
   if(signal?.aborted)throw Error('aborted');
   function row(frame,child=0){
     if(!live.has(pack)||!Number.isInteger(frame)||!Number.isInteger(child)||!Object.hasOwn(m.root,frame))return null;
     const [sid,x,y]=m.root[frame],nested=m.nested[sid];if(nested?child<1||child>nested.length:child!==0)return null;
     const shape=nested?nested[child-1]:sid,c=m.cells[shape];
     return f({frame,child,shape,rect:f([...c.rect]),x:(m.outer[4]+x+c.offset[0])/20,y:(m.outer[5]+y+c.offset[1])/20});
   }
   const pack=f({actor:952,outerFrame:3,row,sound:frame=>live.has(pack)?audio.get(frame)??null:null,
     draw(ctx,{frame,child=0,x,y,facing}={}){const r=row(frame,child);if(!r||![x,y].every(Number.isFinite)||![1,-1].includes(facing))return false;
       const [sx,sy,w,h]=r.rect;ctx.save();try{ctx.translate(x,y);ctx.scale(facing,1);ctx.drawImage(image,sx,sy,w,h,r.x,r.y,w,h);}finally{ctx.restore();}return true;},
     dispose(){if(live.delete(pack)){image.close();image=null;audio.clear();}}});
   live.add(pack);return pack;
 }catch{image?.close();return null;}
}
