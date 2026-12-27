// Two stages of neutral J+K only. #642/#1168 have distinct outer registration and clocks.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {isOriginalIchigoWanjieMotion} from "./original-stock-ichigo-wanjie.mjs";
const root=new URL("../assets/stock-ichigo-bankai-transform/",import.meta.url),pin="170065ec0d91f7f0e15805d3bfc462e90cd25a04117a65f4bd39d0b5dc27178c",own=new WeakMap();
const aff=(c,[a,b,d,e,x,y])=>c.transform(a/65536,b/65536,d/65536,e/65536,x/20,y/20);
export const isOriginalStockIchigoBankaiTransform=p=>own.has(p)&&isOriginalIchigoWanjieMotion(own.get(p));
export async function loadOriginalStockIchigoBankaiTransform(next,{signal}={}){
 if(!isOriginalIchigoWanjieMotion(next))return null;
 let atlas,face;
 try{
  async function bytes({path,size,sha256},type){const b=await readWinnerAssetBytes(new URL(path,root),type,size,{signal});if(await winnerDigest(b)!==sha256)throw Error("neutral transformation source");return b;}
  const m=JSON.parse(new TextDecoder().decode(await bytes({path:"manifest.json",size:6363,sha256:pin},"application/json")));
  const bitmap=async r=>createImageBitmap(new Blob([await bytes(r,"image/png")],{type:"image/png"}));
  atlas=await bitmap(m.atlas);face=await bitmap(m.face);
  if(atlas.width!==m.atlas.width||atlas.height!==m.atlas.height||m.face.symbol!==11||face.width!==169||face.height!==120||Object.keys(m.rows[642]).length!==91)throw Error("transform dimensions");
  const sound={};for(const [id,r] of Object.entries(m.audio)){
   const data=await bytes(r,"audio/wav"),buf=await new OfflineAudioContext(1,1,22050).decodeAudioData(data.buffer);
   if(buf.sampleRate!==22050||buf.numberOfChannels!==1||buf.length!==r.samples)throw Error("transform voice");sound[id]=buf;
  }
  if(signal?.aborted)throw Error("aborted");
  const pack=Object.freeze({face,cue(actor,f){return isOriginalStockIchigoBankaiTransform(pack)?(actor===642&&f===1009?sound[601]:actor===1168&&f===938?next.sound(938):null):null;},
   draw(c,{actor,frame,x,y,facing}){
    if(!isOriginalStockIchigoBankaiTransform(pack)||!Number.isInteger(frame)||![x,y].every(Number.isFinite)||![1,-1].includes(facing))return false;
    if(actor===1168)return frame>=912&&frame<970&&next.draw(c,frame,x,y,facing);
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
