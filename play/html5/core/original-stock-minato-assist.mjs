// Only the signed fz/minato actor, its masked art, hit markers, own voices and faces.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const own=new WeakSet(),base=new URL("../assets/stock-minato-assist/",import.meta.url);
const source="85883360a37cf30c503a4693ce8ffe2df86493c279f4daeac4375ed72d218a20",pin="18e59d93fdd8d9476dbfe8927daeb1180643963e4ce099e732137ae39fb19f30";
export const isOriginalMinatoAssist=p=>own.has(p);
export async function loadOriginalMinatoAssist({signal}={}){
 const images=new Map(),sounds=new Map();
 const close=()=>{for(const im of images.values())im.close();images.clear();sounds.clear();};
 async function bytes(name,type,limit,digest){
  const data=await readWinnerAssetBytes(new URL(name,base),type,limit,{signal});
  if(await winnerDigest(data)!==digest)throw Error("Minato source integrity");return data;
 }
 try{
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",32768,pin)));
  if(m.schema!=="minato-assist/v1"||m.source!==source||m.sourceFrames!==181||Object.keys(m.rows).length!==170||
     m.atlas.width!==167||m.atlas.height!==3463||Object.keys(m.audio).join()!=="4,18,26,31,50")throw Error("Minato source identity");
  for(const [name,row] of Object.entries({actor:m.atlas,...m.faces})){
   const im=await createImageBitmap(new Blob([await bytes(row.path,"image/png",300000,row.sha256)],{type:"image/png"}));images.set(name,im);
   if(im.width!==row.width||im.height!==row.height)throw Error("Minato source image dimensions");
  }
  for(const [id,row] of Object.entries(m.audio)){
   const buf=await new OfflineAudioContext(1,1,row.hz).decodeAudioData((await bytes(row.path,"audio/wav",44+row.count*2,row.sha256)).buffer);
   if(buf.length!==row.count||buf.sampleRate!==row.hz||buf.numberOfChannels!==1)throw Error("Minato source PCM");sounds.set(+id,buf);
  }
  // ShadowView adds (200,200,0) to unpremultiplied RGB, preserving original alpha.
  const shadow=new OffscreenCanvas(m.atlas.width,m.atlas.height),sc=shadow.getContext("2d",{willReadFrequently:true});
  sc.drawImage(images.get("actor"),0,0);const pixels=sc.getImageData(0,0,shadow.width,shadow.height);
  for(let i=0;i<pixels.data.length;i+=4)if(pixels.data[i+3]){pixels.data[i]+=200;pixels.data[i+1]+=200;}
  sc.putImageData(pixels,0,0);images.set("shadow",await createImageBitmap(shadow));
  signal?.throwIfAborted();
  const markers=Object.fromEntries(Object.entries(m.markers).map(([f,[id,x,y,width,height]])=>[f,Object.freeze({id,x,y,width,height})]));
  const pack=Object.freeze({
   face:role=>own.has(pack)?images.get(role)??null:null,
   marker:f=>own.has(pack)?markers[f]??null:null,
   sound:f=>own.has(pack)?sounds.get(m.cues[f])??null:null,
   drawActor(ctx,f,x,y,direct,shadow=false){
    if(!own.has(pack)||!Object.hasOwn(m.rows,f)||!Number.isInteger(f)||![x,y].every(Number.isFinite)||![1,-1].includes(direct))return false;
    const row=m.rows[f];if(row){const [id,ox,oy]=row,[sx,sy,w,h]=m.cells[id];
     ctx.save();try{ctx.translate(x,y);ctx.scale(direct,1);ctx.imageSmoothingEnabled=false;ctx.drawImage(images.get(shadow?"shadow":"actor"),sx,sy,w,h,ox,oy,w,h);}finally{ctx.restore();}}
    return true;
   },
   dispose(){if(own.delete(pack))close();},
  });own.add(pack);return pack;
 }catch{close();return null;}
}
