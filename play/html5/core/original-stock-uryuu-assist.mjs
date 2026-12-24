// Independent fz/uryuu source (not the playable Uryuu arrow movie).
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-uryuu-assist/",import.meta.url);
const pin="76159d3b82b7ad625372327d3158607340a676428fc7645761c4366fa5490e9c",own=new WeakSet(),F=Object.freeze;
export const isOriginalUryuuAssist=p=>own.has(p);
export async function loadOriginalUryuuAssist({signal}={}){
 const images=new Map(),sounds=new Map();
 async function bytes(file,mime,limit,digest){const raw=await readWinnerAssetBytes(new URL(file,base),mime,limit,{signal});if(await winnerDigest(raw)!==digest)throw Error("Uryuu assist source pin "+file);return raw;}
 try{
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",32768,pin)));
  if(m.schema!=="uryuu-assist/v1"||m.source!=="6391857b8dda30b96cbf76d302577e0d1b11d469dcce1a43807e30c48a71e36c"||m.sourceFrames!==63||m.remove!==62||
   m.atlas.width!==510||m.atlas.height!==6236||Object.keys(m.cells).length!==32||Object.keys(m.hit).join()!=="42,43"||m.child.length!==6||m.tint.symbols.length!==9)throw Error("Uryuu original identity");
  for(const [role,row] of Object.entries({actor:m.atlas,...m.faces})){
   const im=await createImageBitmap(new Blob([await bytes(row.path,"image/png",120000,row.sha256)],{type:"image/png"}));images.set(role,im);
   if(im.width!==row.width||im.height!==row.height)throw Error("Uryuu original dimensions");
  }
  for(const [id,row] of Object.entries(m.audio)){
   const mono=await new OfflineAudioContext(1,1,row.hz).decodeAudioData((await bytes(row.path,"audio/wav",44+2*row.count,row.sha256)).buffer);
   if(mono.length!==row.count||mono.sampleRate!==row.hz||mono.numberOfChannels!==1)throw Error("Uryuu original PCM");
   if(row.envelope){
    const [[start,left,right],[end,l2,r2]]=row.envelope;
    const stereo=new AudioBuffer({length:mono.length,sampleRate:row.hz,numberOfChannels:2}),src=mono.getChannelData(0);
    for(let ch=0;ch<2;ch++){const dst=stereo.getChannelData(ch),g0=ch===0?left:right,g1=ch===0?l2:r2;
     for(let i=0;i<dst.length;i++){const t=Math.max(0,Math.min(1,(i*44100/row.hz-start)/(end-start)));dst[i]=src[i]*(g0+(g1-g0)*t)/32768;}}
    sounds.set(+id,stereo);
   }else sounds.set(+id,mono);
  }
  signal?.throwIfAborted();
  const marks=Object.fromEntries(Object.entries(m.hit).map(([f,[x,y,width,height]])=>[f,F({x,y,width,height})]));
  const cues=f=>[...(m.cues[f]??[])];
  function matrix(ctx,[a,b,c,d,x,y]){ctx.transform(a/65536,b/65536,c/65536,d/65536,x/20,y/20);}
  function paint(ctx,id,tm){const [sx,sy,w,h,x,y]=m.cells[id];ctx.save();try{matrix(ctx,tm);ctx.drawImage(images.get("actor"),sx,sy,w,h,x,y,w,h);}finally{ctx.restore();}}
  const pack=F({face:r=>images.get(r)??null,cues:f=>F(cues(f)),sound:id=>sounds.get(id)??null,hit:f=>own.has(pack)?marks[f]??null:null,
   drawActor(ctx,f,x,y,direct){
    if(!own.has(pack)||!Object.hasOwn(m.rows,f)||![x,y].every(Number.isFinite)||![1,-1].includes(direct))return false;
    ctx.save();try{ctx.translate(x,y);ctx.scale(direct,1);ctx.imageSmoothingEnabled=false;
     for(const [id,tm] of m.rows[f])if(id!==7)paint(ctx,id,tm);else{const [sym,child]=m.child[(f-2)%6];ctx.save();try{matrix(ctx,tm);paint(ctx,sym,child);}finally{ctx.restore();}}
    }finally{ctx.restore();}return true;
   },
   dispose(){if(own.delete(pack)){for(const o of images.values())o.close();images.clear();sounds.clear();}},
  });own.add(pack);return pack;
 }catch{for(const im of images.values())im.close();return null;}
}
