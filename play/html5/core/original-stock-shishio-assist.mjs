// Original fz/shishio branch, separate check marker and strike marker.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-shishio-assist/",import.meta.url),pin="d0a32b6342a03573e898a9e33dfe7643d559289a351996599433de9bf52c160e",own=new WeakSet(),F=Object.freeze;
export const isOriginalShishioAssist=p=>own.has(p);
export async function loadOriginalShishioAssist({signal}={}){
 const images=new Map(),sounds=new Map();
 async function bytes(file,mime,limit,digest){const raw=await readWinnerAssetBytes(new URL(file,base),mime,limit,{signal});if(await winnerDigest(raw)!==digest)throw Error("Shishio source pin "+file);return raw;}
 try{
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",32768,pin)));
  if(m.schema!=="shishio-assist/v1"||m.source!=="ff4796e6cc415af261962db3b959209eceb9dd930546b9e65ed0262439cb6466"||
   m.sourceFrames!==117||m.missRemove!==60||m.remove!==116||m.branch!==65||m.atlas.width!==233||m.atlas.height!==7037||Object.keys(m.cells).length!==33||
   Object.keys(m.hit).join()!=="67,68,81,82,86,87,88"||Object.keys(m.check).length!==20||m.child.length!==50||m.shadow.offset.join()!=="0,0,200")throw Error("Shishio source identity");
  for(const [role,row] of Object.entries({actor:m.atlas,shadow:m.shadow,...m.faces})){
   const im=await createImageBitmap(new Blob([await bytes(row.path,"image/png",2000000,row.sha256)],{type:"image/png"}));images.set(role,im);
   if(im.width!==row.width||im.height!==row.height)throw Error("Shishio source dimensions");
  }
  for(const [id,row] of Object.entries(m.audio)){
   const a=await new OfflineAudioContext(2,1,row.hz).decodeAudioData((await bytes(row.path,"audio/wav",44+4*row.count,row.sha256)).buffer);
   if(a.length!==row.count||a.sampleRate!==row.hz||a.numberOfChannels!==2)throw Error("Shishio source PCM");sounds.set(+id,a);
  }
  signal?.throwIfAborted();
  const markers=rows=>Object.fromEntries(Object.entries(rows).map(([f,[x,y,width,height]])=>[f,F({x,y,width,height})]));
  const hit=Object.fromEntries(Object.entries(m.hit).map(([f,[id,x,y,width,height]])=>[f,F({id,x,y,width,height})])),check=markers(m.check);
  function matrix(ctx,[a,b,c,d,x,y]){ctx.transform(a/65536,b/65536,c/65536,d/65536,x/20,y/20);}
  function paint(ctx,image,id,tm,blend){const [sx,sy,w,h,x,y]=m.cells[id];ctx.save();try{matrix(ctx,tm);if(blend==="screen")ctx.globalCompositeOperation="screen";ctx.drawImage(image,sx,sy,w,h,x,y,w,h);}finally{ctx.restore();}}
  const pack=F({face:r=>images.get(r)??null,sounds:f=>F((m.cues[f]??[]).map(id=>F({id,buffer:sounds.get(id)}))),hit:f=>own.has(pack)?hit[f]??null:null,check:f=>own.has(pack)?check[f]??null:null,
   drawActor(ctx,f,x,y,direct,shadow=false){
    if(!own.has(pack)||!Object.hasOwn(m.rows,f)||![x,y].every(Number.isFinite)||![1,-1].includes(direct))return false;
    const image=images.get(shadow?"shadow":"actor");ctx.save();try{ctx.translate(x,y);ctx.scale(direct,1);ctx.imageSmoothingEnabled=false;
     for(const [id,tm,blend] of m.rows[f])paint(ctx,image,id,tm,blend);
    }finally{ctx.restore();}return true;
   },
   dispose(){if(own.delete(pack)){for(const o of images.values())o.close();images.clear();sounds.clear();}},
  });own.add(pack);return pack;
 }catch{for(const im of images.values())im.close();return null;}
}
