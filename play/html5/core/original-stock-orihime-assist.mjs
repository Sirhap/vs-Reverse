// Original uploaded fz/orihime: twenty visible shapes (one shared bitmap),
// translucent healing field, one owner marker; never an enemy strike.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-orihime-assist/",import.meta.url);
const pin="1929ab103c796fcc1b94e0e6187837c5bc51eb1546d0695ed1a12b86ee9fbf1b",own=new WeakSet(),F=Object.freeze;
export const isOriginalOrihimeAssist=p=>own.has(p);
export async function loadOriginalOrihimeAssist({signal}={}){
 const images=new Map(),sounds=new Map();
 async function bytes(file,mime,limit,digest){
  const raw=await readWinnerAssetBytes(new URL(file,base),mime,limit,{signal});
  if(await winnerDigest(raw)!==digest)throw Error("Orihime source pin "+file);return raw;
 }
 try{
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",16384,pin)));
  if(m.schema!=="orihime-assist/v1"||m.source!=="9ff4c143a10b2e6c06fc5fd36398beea58ac7725ff45b98517a76564787edd20"||
   m.sourceFrames!==78||m.remove!==77||m.atlas.width!==102||m.atlas.height!==1599||Object.keys(m.cells).length!==19||
   Object.keys(m.heal).length!==22||m.scaledAlias.symbol!==37||m.scaledAlias.source!==34)throw Error("Orihime original identity");
  for(const [role,row] of Object.entries({actor:m.atlas,...m.faces})){
   const im=await createImageBitmap(new Blob([await bytes(row.path,"image/png",100000,row.sha256)],{type:"image/png"}));
   images.set(role,im);if(im.width!==row.width||im.height!==row.height)throw Error("Orihime image bounds");
  }
  for(const [id,row] of Object.entries(m.audio)){
   const a=await new OfflineAudioContext(1,1,row.hz).decodeAudioData((await bytes(row.path,"audio/wav",44+2*row.count,row.sha256)).buffer);
   if(a.length!==row.count||a.sampleRate!==row.hz||a.numberOfChannels!==1)throw Error("Orihime PCM");sounds.set(+id,a);
  }
  signal?.throwIfAborted();
  const heal=Object.fromEntries(Object.entries(m.heal).map(([f,[x,y,width,height]])=>[f,F({x,y,width,height})]));
  function paint(ctx,id,[a,b,c,d,dx,dy],alpha){
   const alias=id===37,[sx,sy,w,h,x,y]=m.cells[alias?34:id];
   ctx.save();try{
    ctx.transform(a/65536,b/65536,c/65536,d/65536,dx/20,dy/20);ctx.globalAlpha*=alpha/256;
    if(alias){const [scaleX,,,scaleY,tx,ty]=m.scaledAlias.fill,[l,r,t,bottom]=m.scaledAlias.bounds;
     ctx.imageSmoothingEnabled=true;ctx.beginPath();ctx.rect(l/20,t/20,(r-l)/20,(bottom-t)/20);ctx.clip();
     ctx.drawImage(images.get("actor"),sx,sy,w,h,tx/20,ty/20,w*scaleX/1310720,h*scaleY/1310720);
    }else{if(id===34)ctx.imageSmoothingEnabled=true;ctx.drawImage(images.get("actor"),sx,sy,w,h,x,y,w,h);}
   }finally{ctx.restore();}
  }
  const pack=F({
   face:r=>images.get(r)??null,sound:f=>sounds.get(m.cues[f])??null,heal:f=>own.has(pack)?heal[f]??null:null,
   drawActor(ctx,f,x,y,direct){
    if(!own.has(pack)||!Object.hasOwn(m.rows,f)||![x,y].every(Number.isFinite)||![1,-1].includes(direct))return false;
    ctx.save();try{ctx.translate(x,y);ctx.scale(direct,1);ctx.imageSmoothingEnabled=false;for(const [id,mat,alpha] of m.rows[f])paint(ctx,id,mat,alpha);}finally{ctx.restore();}
    return true;
   },
   dispose(){if(own.delete(pack)){for(const o of images.values())o.close();images.clear();sounds.clear();}},
  });own.add(pack);return pack;
 }catch{for(const im of images.values())im.close();return null;}
}
