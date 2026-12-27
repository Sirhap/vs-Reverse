// Two actual #642 transformations use this source atlas reader but require different authenticated successors.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const aff=(c,[a,b,d,e,x,y])=>c.transform(a/65536,b/65536,d/65536,e/65536,x/20,y/20);
export function ichigoFormArt({root,pin,size,frames,isNext,nextActor,opening,end,cue}){
 const own=new WeakMap(),is=p=>own.has(p)&&isNext(own.get(p));
 async function load(next,{signal}={}){
 if(!isNext(next))return null;
 let atlas,face;
 try{
  async function bytes({path,size,sha256},type){const b=await readWinnerAssetBytes(new URL(path,root),type,size,{signal});if(await winnerDigest(b)!==sha256)throw Error("form source");return b;}
  const m=JSON.parse(new TextDecoder().decode(await bytes({path:"manifest.json",size,sha256:pin},"application/json")));
  const bitmap=async r=>createImageBitmap(new Blob([await bytes(r,"image/png")],{type:"image/png"}));
  atlas=await bitmap(m.atlas);face=await bitmap(m.face);
  if(atlas.width!==m.atlas.width||atlas.height!==m.atlas.height||m.face.symbol!==11||face.width!==169||face.height!==120||Object.keys(m.rows[642]).length!==frames)throw Error("transform dimensions");
  const sound={};for(const [id,r] of Object.entries(m.audio)){
   const data=await bytes(r,"audio/wav"),buf=await new OfflineAudioContext(1,1,22050).decodeAudioData(data.buffer);
   if(buf.sampleRate!==22050||buf.numberOfChannels!==1||buf.length!==r.samples)throw Error("transform voice");sound[id]=buf;
  }
  if(signal?.aborted)throw Error("aborted");
  const pack=Object.freeze({face,cue(actor,f){return is(pack)?cue(actor,f,sound,next):null;},
   draw(c,{actor,frame,x,y,facing}){
    if(!is(pack)||!Number.isInteger(frame)||![x,y].every(Number.isFinite)||![1,-1].includes(facing))return false;
    if(actor===nextActor)return frame>=opening&&frame<end&&next.draw(c,frame,x,y,facing);
    if(actor!==642||!m.rows[actor][frame])return false;
    c.save();try{c.translate(x,y);c.scale(facing,1);aff(c,m.outer[actor]);
     for(const [symbol,matrix,born] of m.rows[actor][frame]){
      c.save();try{aff(c,matrix);let leaf=symbol;
       if(m.clips[symbol]){const clips=m.clips[symbol],cell=clips[(frame-born)%clips.length];leaf=cell[0];aff(c,cell[1]);}
       const [sx,sy,w,h,rx,ry]=m.cells[leaf];c.drawImage(atlas,sx,sy,w,h,rx,ry,w,h);
      }finally{c.restore();}
     }return true;
    }finally{c.restore();}
   },dispose(){if(own.delete(pack)){face.close();atlas.close();}}});own.set(pack,next);return pack;
 }catch{face?.close();atlas?.close();return null;}
}
 return Object.freeze({is,load});
}
