// Exact uploaded fz/yamamoto movie. Original child timeline, additive fire, and source StartSound clipping.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-yamamoto-assist/",import.meta.url),pin="26f558788176b273b7d96b700721adacf411dd56af764695a14984e815c3ea74",own=new WeakSet(),F=Object.freeze;
export const isOriginalYamamotoAssist=p=>own.has(p);
export async function loadOriginalYamamotoAssist({signal}={}){
 const images=new Map(),sounds=new Map();
 const bytes=async(file,mime,max,digest)=>{
  const raw=await readWinnerAssetBytes(new URL(file,base),mime,max,{signal});
  if(await winnerDigest(raw)!==digest)throw Error("Yamamoto original asset pin "+file);
  return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",32768,pin)));
  if(m.schema!=="yamamoto-assist/v1"||m.source!=="e76830b290378f9c3c7b2c80f9486e540de41d56b618dd2c53c39b1afad1aec9"||
     m.sourceFrames!==76||m.remove!==70||m.atlas.width!==305||m.atlas.height!==6759||
     Object.keys(m.cells).length!==26||Object.keys(m.hit).join()!=="35,36,37,38,39,40"||m.childBlend[50]!=="add"||m.skippedCue.inPoint44!==50049||m.skippedCue.sourceSamples!==12512||m.children[50].length!==41)throw Error("Yamamoto original identity");
  for(const [role,row] of Object.entries({actor:m.atlas,...m.faces})){
   const image=await createImageBitmap(new Blob([await bytes(row.path,"image/png",1000000,row.sha256)],{type:"image/png"}));
   images.set(role,image);if(image.width!==row.width||image.height!==row.height)throw Error("Yamamoto source image extent");
  }
  for(const [id,row] of Object.entries(m.audio)){
   const sound=await new OfflineAudioContext(1,1,11025).decodeAudioData((await bytes(row.path,"audio/wav",44+2*row.count,row.sha256)).buffer);
   if(sound.length!==row.count||sound.sampleRate!==11025||sound.numberOfChannels!==1)throw Error("Yamamoto source PCM identity");
   sounds.set(+id,sound);
  }
  signal?.throwIfAborted();
  const marks=Object.fromEntries(Object.entries(m.hit).map(([f,[x,y,width,height]])=>[f,F({x,y,width,height})]));
  const p=F({
   face:r=>images.get(r)??null,sound:f=>sounds.get(m.cues[f])??null,skippedCue:f=>f===m.skippedCue.frame?F({...m.skippedCue}):null,hit:f=>own.has(p)?marks[f]??null:null,
   drawActor(ctx,f,x,y,direct){
    if(!own.has(p)||!Object.hasOwn(m.rows,f)||![x,y].every(Number.isFinite)||![1,-1].includes(direct))return false;
    ctx.save();try{ctx.translate(x,y);ctx.scale(direct,1);ctx.imageSmoothingEnabled=false;
     for(const [id,[a,b,c,d,dx,dy]] of m.rows[f]){
      const sym=id===50?m.children[50][f-33]:id;if(sym==null)continue;
      const [sx,sy,w,h,ox,oy]=m.cells[sym];
      ctx.save();try{ctx.transform(a/65536,b/65536,c/65536,d/65536,dx/20,dy/20);if(id===50)ctx.globalCompositeOperation="lighter";
       ctx.drawImage(images.get("actor"),sx,sy,w,h,ox,oy,w,h);
      }finally{ctx.restore();}
     }
    }finally{ctx.restore();}return true;
   },
   dispose(){if(own.delete(p)){for(const o of images.values())o.close();images.clear();sounds.clear();}},
  });own.add(p);return p;
 }catch{for(const image of images.values())image.close();return null;}
}
