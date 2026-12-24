// Original fz/yachiru branch, separate check marker and strike marker.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-yachiru-assist/",import.meta.url),pin="da8b943118fac28f56db8a330bc3d94be3554fb79a17b4a340b83e890fa8ba9c",own=new WeakSet(),F=Object.freeze;
export const isOriginalYachiruAssist=p=>own.has(p);
export async function loadOriginalYachiruAssist({signal}={}){
 const images=new Map(),sounds=new Map();
 async function bytes(file,mime,limit,digest){const raw=await readWinnerAssetBytes(new URL(file,base),mime,limit,{signal});if(await winnerDigest(raw)!==digest)throw Error("Yachiru source pin "+file);return raw;}
 try{
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",16384,pin)));
  if(m.schema!=="yachiru-assist/v1"||m.source!=="01c694ea438077d72c8860c4d29e209f18f9456990fdc2fa5827d511d618145e"||
   m.sourceFrames!==98||m.missRemove!==58||m.remove!==97||m.branch!==62||m.atlas.width!==58||m.atlas.height!==576||Object.keys(m.cells).length!==14||
   Object.keys(m.hit).join()!=="67,68,69"||Object.keys(m.check).length!==15||m.child.length!==16||m.shadow.offset.join()!=="200,-50,100")throw Error("Yachiru source identity");
  for(const [role,row] of Object.entries({actor:m.atlas,shadow:m.shadow,...m.faces})){
   const im=await createImageBitmap(new Blob([await bytes(row.path,"image/png",100000,row.sha256)],{type:"image/png"}));images.set(role,im);
   if(im.width!==row.width||im.height!==row.height)throw Error("Yachiru source dimensions");
  }
  for(const [id,row] of Object.entries(m.audio)){
   const a=await new OfflineAudioContext(1,1,row.hz).decodeAudioData((await bytes(row.path,"audio/wav",44+2*row.count,row.sha256)).buffer);
   if(a.length!==row.count||a.sampleRate!==row.hz||a.numberOfChannels!==1)throw Error("Yachiru source PCM");sounds.set(+id,a);
  }
  signal?.throwIfAborted();
  const markers=rows=>Object.fromEntries(Object.entries(rows).map(([f,[x,y,width,height]])=>[f,F({x,y,width,height})]));
  const hit=markers(m.hit),check=markers(m.check);
  function matrix(ctx,[a,b,c,d,x,y]){ctx.transform(a/65536,b/65536,c/65536,d/65536,x/20,y/20);}
  function paint(ctx,image,id,tm){const [sx,sy,w,h,x,y]=m.cells[id];ctx.save();try{matrix(ctx,tm);ctx.drawImage(image,sx,sy,w,h,x,y,w,h);}finally{ctx.restore();}}
  const pack=F({face:r=>images.get(r)??null,sound:f=>sounds.get(m.cues[f])??null,hit:f=>own.has(pack)?hit[f]??null:null,check:f=>own.has(pack)?check[f]??null:null,
   drawActor(ctx,f,x,y,direct,shadow=false){
    if(!own.has(pack)||!Object.hasOwn(m.rows,f)||![x,y].every(Number.isFinite)||![1,-1].includes(direct))return false;
    const image=images.get(shadow?"shadow":"actor");ctx.save();try{ctx.translate(x,y);ctx.scale(direct,1);ctx.imageSmoothingEnabled=false;
     for(const [id,tm] of m.rows[f])if(id!==19)paint(ctx,image,id,tm);else{const [sym,child]=m.child[(f-36)%16];ctx.save();try{matrix(ctx,tm);paint(ctx,image,sym,child);}finally{ctx.restore();}}
    }finally{ctx.restore();}return true;
   },
   dispose(){if(own.delete(pack)){for(const o of images.values())o.close();images.clear();sounds.clear();}},
  });own.add(pack);return pack;
 }catch{for(const im of images.values())im.close();return null;}
}
