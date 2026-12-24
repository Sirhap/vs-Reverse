// Original uploaded fz/tsunate movie: one additive child and separate
// invisible owner-heal and strike markers. No substitute fighter artwork.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-tsunate-assist/",import.meta.url);
const pin="b8fdf007e672b501588288ae0f7ab07260b4fc4c481fb712bf15df9793fc5d95",own=new WeakSet(),F=Object.freeze;
export const isOriginalTsunateAssist=p=>own.has(p);
export async function loadOriginalTsunateAssist({signal}={}){
 const images=new Map(),sounds=new Map();
 async function bytes(file,mime,limit,digest){
  const raw=await readWinnerAssetBytes(new URL(file,base),mime,limit,{signal});
  if(await winnerDigest(raw)!==digest)throw Error("Tsunate source pin "+file);return raw;
 }
 try{
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",32768,pin)));
  if(m.schema!=="tsunate-assist/v1"||m.source!=="5783253239a888ef5d685af4f1ac499afe22a7b90d3754bac0001bd83fc42d93"||
   m.sourceFrames!==79||m.remove!==78||m.atlas.width!==103||m.atlas.height!==2321||m.childBlend!=="add"||Object.keys(m.cells).length!==24||
   Object.keys(m.hit).join()!=="46,47,48"||Object.keys(m.heal).length!==24||m.child.length!==3)throw Error("Tsunate original identity");
  for(const [role,row] of Object.entries({actor:m.atlas,...m.faces})){
   const im=await createImageBitmap(new Blob([await bytes(row.path,"image/png",100000,row.sha256)],{type:"image/png"}));
   images.set(role,im);if(im.width!==row.width||im.height!==row.height)throw Error("Tsunate image bounds");
  }
  for(const [id,row] of Object.entries(m.audio)){
   const mono=await new OfflineAudioContext(1,1,11025).decodeAudioData((await bytes(row.path,"audio/wav",44+2*row.count,row.sha256)).buffer);
   if(mono.length!==row.count||mono.sampleRate!==11025||mono.numberOfChannels!==1)throw Error("Tsunate PCM");
   if(row.levels){
    const stereo=new AudioBuffer({length:mono.length,sampleRate:11025,numberOfChannels:2});
    row.levels.forEach((gain,i)=>{const raw=mono.getChannelData(0),out=stereo.getChannelData(i);for(let j=0;j<out.length;j++)out[j]=raw[j]*gain/32768;});
    sounds.set(+id,stereo);
   }else sounds.set(+id,mono);
  }
  signal?.throwIfAborted();
  const marks=rows=>Object.fromEntries(Object.entries(rows).map(([frame,[x,y,width,height]])=>[frame,F({x,y,width,height})]));
  const heal=marks(m.heal),hit=marks(m.hit);
  function matrix(ctx,[a,b,c,d,dx,dy]){ctx.transform(a/65536,b/65536,c/65536,d/65536,dx/20,dy/20);}
  function paint(ctx,id,tm){
   const [sx,sy,w,h,x,y]=m.cells[id];
   ctx.save();try{matrix(ctx,tm);ctx.drawImage(images.get("actor"),sx,sy,w,h,x,y,w,h);}finally{ctx.restore();}
  }
  const pack=F({
   face:r=>images.get(r)??null,sound:f=>sounds.get(m.cues[f])??null,heal:f=>own.has(pack)?heal[f]??null:null,hit:f=>own.has(pack)?hit[f]??null:null,
   drawActor(ctx,f,x,y,direct){
    if(!own.has(pack)||!Object.hasOwn(m.rows,f)||![x,y].every(Number.isFinite)||![1,-1].includes(direct))return false;
    ctx.save();try{ctx.translate(x,y);ctx.scale(direct,1);ctx.imageSmoothingEnabled=false;
     for(const [id,tm] of m.rows[f]){
      if(id!==13){paint(ctx,id,tm);continue;}
      const [sym,child]=m.child[(f-6)%3];ctx.save();try{matrix(ctx,tm);ctx.globalCompositeOperation="lighter";paint(ctx,sym,child);}finally{ctx.restore();}
     }
    }finally{ctx.restore();}
    return true;
   },
   dispose(){if(own.delete(pack)){for(const o of images.values())o.close();images.clear();sounds.clear();}},
  });own.add(pack);return pack;
 }catch{for(const im of images.values())im.close();return null;}
}
