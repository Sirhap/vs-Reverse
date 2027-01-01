// Ordinary Rukia F2/#499. Independent original flight/land/bounce/down and
// victory cels/audio; no result authority, no clock, no getup or lose replay.
import {readWinnerAssetBytes,winnerDigest} from './original-winner-actors.mjs';
const base=new URL('../assets/stock-rukia-reactions/',import.meta.url),live=new WeakSet(),f=Object.freeze;
const pin='0e325fa87a084b543f4de51e1cbaf471492c666fe2bcc0040a1dd134f7aa87d2';
export const isOriginalRukiaReactions=p=>live.has(p);
export async function loadOriginalRukiaReactions({signal}={}){
 if(signal?.aborted)return null;
 let image;
 try{
   async function bytes(file,mime,count,digest){
     const b=await readWinnerAssetBytes(new URL(file,base),mime,count,{signal});
     if(b.length!==count||await winnerDigest(b)!==digest)throw Error('Rukia original reaction digest');
     return b;
   }
   const m=JSON.parse(new TextDecoder('utf8',{fatal:true}).decode(await bytes('manifest.json','application/json',3928,pin)));
   if(m.schema!=='bvn33-rukia-reactions/v1'||m.source!=='2989b595111317dbbb08d9e7c587f9950f6d6a87be6988ca0ea6158fd39fcd0a'||m.actor!==499||m.outerFrame!==2||m.outer.join()!=='65536,0,0,65536,-11,-474'||
      m.winnerStopFrame!==1038||m.winnerSoundFrame!==1018||m.retainedDownFrame!==891||m.nested[425].length!==10||m.nested[486].length!==6)throw Error('Wrong Rukia terminal identity');
   const a=m.atlas;image=await createImageBitmap(new Blob([await bytes(a.file,'image/png',a.bytes,a.sha256)],{type:'image/png'}));
   if(image.width!==a.width||image.height!==a.height)throw Error('Original reaction atlas size');
   const audio={};
   for(const [name,id,count] of [['winner.wav',477,108288],['hurt.wav',1,17280]]){
     const v=m.audio[name];if(v.id!==id||v.count!==count||v.seek!==0||v.hz!==44100||v.channels!==2)throw Error('Wrong original Rukia PCM source');
     const b=await bytes(v.path,'audio/wav',v.bytes,v.sha256),pcm=await new OfflineAudioContext(2,1,44100).decodeAudioData(b.buffer);
     if(pcm.sampleRate!==44100||pcm.numberOfChannels!==2||pcm.length!==count)throw Error('Wrong Rukia PCM bounds');
     audio[name]=pcm;
   }
   if(signal?.aborted)throw Error('aborted');
   function row(frame,child=0){
     if(!live.has(pack)||!Number.isInteger(frame)||!Number.isInteger(child)||!Object.hasOwn(m.root,frame))return null;
     const sid=m.root[frame],nested=m.nested[sid];
     if(nested?child<1||child>nested.length:child!==0)return null;
     const shape=nested?nested[child-1]:sid,c=m.cells[shape];
     return f({frame,child,shape,x:c.x,y:c.y,rect:f([...c.rect])});
   }
   const pack=f({actor:499,outerFrame:2,row,
     sound:frame=>live.has(pack)&&frame===1018?audio['winner.wav']:null,
     voice:key=>live.has(pack)&&['hurt','die'].includes(key)?audio['hurt.wav']:null,
     draw(ctx,{frame,child=0,x,y,facing}={}){
       const r=row(frame,child);if(!r||![x,y].every(Number.isFinite)||![1,-1].includes(facing))return false;
       const [sx,sy,w,h]=r.rect;ctx.save();try{ctx.translate(x,y);ctx.scale(facing,1);ctx.drawImage(image,sx,sy,w,h,r.x,r.y,w,h);}finally{ctx.restore();}
       return true;
     },dispose(){if(live.delete(pack)){image.close();image=null;for(const key of Object.keys(audio))delete audio[key];}}});
   live.add(pack);return pack;
 }catch{image?.close();return null;}
}
