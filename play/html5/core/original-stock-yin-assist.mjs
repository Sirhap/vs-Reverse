// Exact uploaded fz/yin movie. Two child timelines and source additive blade.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-yin-assist/",import.meta.url),pin="16282173663c7e2f1b6bbeae60d395c6b787301653e6c36958ea7be24b01388f",own=new WeakSet(),F=Object.freeze;
export const isOriginalYinAssist=p=>own.has(p);
export async function loadOriginalYinAssist({signal}={}){
 const images=new Map(),sounds=new Map();
 const bytes=async(file,mime,max,digest)=>{
  const raw=await readWinnerAssetBytes(new URL(file,base),mime,max,{signal});
  if(await winnerDigest(raw)!==digest)throw Error("Yin original asset pin "+file);
  return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",32768,pin)));
  if(m.schema!=="yin-assist/v1"||m.source!=="1d2ad2d25208966ebf63a42bc9dd10bfe5fde1d6ad682a2e22322a7596b06e5c"||
     m.sourceFrames!==70||m.remove!==69||m.atlas.width!==517||m.atlas.height!==1735||
     Object.keys(m.cells).length!==15||Object.keys(m.hit).join()!=="46,47,48"||m.childBlend[31]!=="add")throw Error("Yin original identity");
  for(const [role,row] of Object.entries({actor:m.atlas,...m.faces})){
   const image=await createImageBitmap(new Blob([await bytes(row.path,"image/png",200000,row.sha256)],{type:"image/png"}));
   images.set(role,image);if(image.width!==row.width||image.height!==row.height)throw Error("Yin source image extent");
  }
  for(const [id,row] of Object.entries(m.audio)){
   const sound=await new OfflineAudioContext(1,1,11025).decodeAudioData((await bytes(row.path,"audio/wav",44+2*row.count,row.sha256)).buffer);
   if(sound.length!==row.count||sound.sampleRate!==11025||sound.numberOfChannels!==1)throw Error("Yin source PCM identity");
   sounds.set(+id,sound);
  }
  signal?.throwIfAborted();
  const marks=Object.fromEntries(Object.entries(m.hit).map(([f,[x,y,width,height]])=>[f,F({x,y,width,height})]));
  const p=F({
   face:r=>images.get(r)??null,sound:f=>sounds.get(m.cues[f])??null,hit:f=>own.has(p)?marks[f]??null:null,
   drawActor(ctx,f,x,y,direct){
    if(!own.has(p)||!Object.hasOwn(m.rows,f)||![x,y].every(Number.isFinite)||![1,-1].includes(direct))return false;
    ctx.save();try{ctx.translate(x,y);ctx.scale(direct,1);ctx.imageSmoothingEnabled=false;
     for(const [id,[a,b,c,d,dx,dy]] of m.rows[f]){
      const sym=id===9?m.children[9][(f-2)%12]:id===31?m.children[31][f-43]:id;if(sym==null)continue;
      const [sx,sy,w,h,ox,oy]=m.cells[sym];
      ctx.save();try{ctx.transform(a/65536,b/65536,c/65536,d/65536,dx/20,dy/20);if(id===31)ctx.globalCompositeOperation="lighter";
       ctx.drawImage(images.get("actor"),sx,sy,w,h,ox,oy,w,h);
      }finally{ctx.restore();}
     }
    }finally{ctx.restore();}return true;
   },
   dispose(){if(own.delete(p)){for(const o of images.values())o.close();images.clear();sounds.clear();}},
  });own.add(p);return p;
 }catch{for(const image of images.values())image.close();return null;}
}
