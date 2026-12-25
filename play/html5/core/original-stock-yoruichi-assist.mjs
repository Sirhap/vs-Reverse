// Exact original fz/yoruichi cels, Flash color transforms and PCM from the uploaded archive.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-yoruichi-assist/",import.meta.url),pin="21791ed0ba58c872bc9c3cb189c8fea31f9d0b21ba3d06d42c64f92b7c598d22",own=new WeakSet(),F=Object.freeze;
export const isOriginalYoruichiAssist=p=>own.has(p);
export async function loadOriginalYoruichiAssist({signal}={}){
 const images=new Map(),sounds=new Map();
 const bytes=async(file,mime,max,digest)=>{
  const raw=await readWinnerAssetBytes(new URL(file,base),mime,max,{signal});
  if(await winnerDigest(raw)!==digest)throw Error("Yoruichi original asset pin "+file);return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",32768,pin)));
  if(m.schema!=="yoruichi-assist/v1"||m.source!=="c4f04f55f78ad08c828de8ebd5d9b5b97db9e072cffe2dfa11608767218eb5cc"||
   m.sourceFrames!==20||m.remove!==19||m.atlas.width!==202||m.atlas.height!==1081||Object.keys(m.cells).length!==10||m.cues[2]!==1)throw Error("Yoruichi original identity");
  for(const [role,row] of Object.entries({actor:m.atlas,...m.faces})){
   const im=await createImageBitmap(new Blob([await bytes(row.path,"image/png",1000000,row.sha256)],{type:"image/png"}));
   images.set(role,im);if(im.width!==row.width||im.height!==row.height)throw Error("Yoruichi image bounds");
  }
  for(const [id,row] of Object.entries(m.audio)){
   const sound=await new OfflineAudioContext(2,1,row.hz).decodeAudioData((await bytes(row.path,"audio/wav",44+4*row.count,row.sha256)).buffer);
   if(sound.length!==row.count||sound.sampleRate!==row.hz||sound.numberOfChannels!==2)throw Error("Yoruichi PCM identity");
   sounds.set(+id,sound);
  }
  signal?.throwIfAborted();
  const p=F({
   face:r=>images.get(r)??null,sound:f=>sounds.get(m.cues[f])??null,
   drawActor(ctx,f,x,y,direct){
    if(!own.has(p)||!Object.hasOwn(m.rows,f)||![x,y].every(Number.isFinite)||![1,-1].includes(direct))return false;
    ctx.save();try{ctx.translate(x,y);ctx.scale(direct,1);ctx.imageSmoothingEnabled=false;
     for(const [id,[a,b,c,d,dx,dy]] of m.rows[f]){
      const [sx,sy,w,h,ox,oy]=m.cells[id];
      ctx.save();try{ctx.transform(a/65536,b/65536,c/65536,d/65536,dx/20,dy/20);ctx.drawImage(images.get("actor"),sx,sy,w,h,ox,oy,w,h);}finally{ctx.restore();}
     }
    }finally{ctx.restore();}return true;
   },
   dispose(){if(own.delete(p)){for(const im of images.values())im.close();images.clear();sounds.clear();}},
  });own.add(p);return p;
 }catch{for(const im of images.values())im.close();return null;}
}
