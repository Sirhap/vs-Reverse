// Authorized assistant SWF, not ordinary fighter #566. Keep root layering,
// nested #33 composite/mirrored child placement and authored color transforms.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-itachi-assist/",import.meta.url);
const pin="3a94e1fc7cfc6af726dfe501c96a9ac9a67ec5cc014540f4190d28cd6e7fb97a";
const owns=new WeakSet(),F=Object.freeze;
export const isOriginalItachiAssist=pack=>owns.has(pack);
const transform=(ctx,[a,b,c,d,tx,ty])=>ctx.transform(a/65536,b/65536,c/65536,d/65536,tx/20,ty/20);
export async function loadOriginalItachiAssist({signal}={}){
 const images=new Map(),audio=new Map();
 const bytes=async(path,mime,max,sha)=>{
  const raw=await readWinnerAssetBytes(new URL(path,base),mime,max,{signal});
  if(await winnerDigest(raw)!==sha)throw Error("Itachi assist source pin");
  return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",32768,pin)));
  if(m.schema!=="itachi-assist/v1"||m.source!=="0dd9fe08c38fadfee37dc5aa14133442a2ac281fb3f7dbca254b0fd55b6560df"||
     m.sourceMember!=="assets/fighter/fz/itachi.swf"||m.atlas.width!==48||m.atlas.height!==1408||
     Object.keys(m.hit).join()!=="48,49,128,129,144,145,160,161,176,177")throw Error("Itachi assist source identity");
  for(const [key,row] of Object.entries({actor:m.atlas,...m.faces})){
   const im=await createImageBitmap(new Blob([await bytes(row.path,"image/png",90000,row.sha256)],{type:"image/png"}));
   images.set(key,im);if(im.width!==row.width||im.height!==row.height)throw Error("Itachi assist atlas dimensions");
  }
  for(const [id,row] of Object.entries(m.audio)){
   const buf=await new OfflineAudioContext(1,1,row.hz).decodeAudioData((await bytes(row.path,"audio/wav",44+2*row.count,row.sha256)).buffer);
   if(buf.length!==row.count||buf.sampleRate!==row.hz||buf.numberOfChannels!==1)throw Error("Itachi assist PCM");
   audio.set(+id,buf);
  }
  if(signal?.aborted)throw Error("cancelled");
  const hit=Object.fromEntries(Object.entries(m.hit).map(([f,[id,x,y,width,height]])=>[f,F({id,x,y,width,height})]));
  const pack=F({
   face:role=>images.get(role)??null,sound:frame=>audio.get(m.cues[frame])??null,
   hit:frame=>owns.has(pack)?hit[frame]??null:null,
   drawActor(ctx,f,x,y,direct,childTick=Math.max(0,f-92)){
    if(!owns.has(pack)||!Object.hasOwn(m.rows,f)||![x,y].every(Number.isFinite)||![1,-1].includes(direct)||!Number.isInteger(childTick)||childTick<0)return false;
    function paint(layers,level){
     for(const [id,mat,brightness] of layers){
      const gain=level*brightness/256;
      ctx.save();try{transform(ctx,mat);
       if(Object.hasOwn(m.children,id)){
        const seq=m.children[id];paint(seq[childTick%seq.length],gain);
       }else{
        const [sx,sy,w,h,ox,oy]=m.cells[id];ctx.filter=gain===1?"none":"brightness("+(gain*100)+"%)";
        ctx.drawImage(images.get("actor"),sx,sy,w,h,ox,oy,w,h);
       }
      }finally{ctx.restore();}
     }
    }
    ctx.save();try{ctx.translate(x,y);ctx.scale(direct,1);ctx.imageSmoothingEnabled=false;paint(m.rows[f],1);}finally{ctx.restore();}
    return true;
   },
   dispose(){if(owns.delete(pack)){for(const image of images.values())image.close();images.clear();audio.clear();}}
  });owns.add(pack);return pack;
 }catch{for(const image of images.values())image.close();return null;}
}
