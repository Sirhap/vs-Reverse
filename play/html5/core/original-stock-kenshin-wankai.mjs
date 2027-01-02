// Canonical outer F2 #618 -> outer F3 #1411. FFDec static render preserves
// original clipDepth at target root and children; no invented masked imagery.
import {makeStockShadowAtlas} from "./stock-ground-dash-shadow-paint.mjs";
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const F=Object.freeze,live=new WeakSet(),pin="9f9414cd0419a7e38bd2efc3b48f2bd9aa5b8474f5eddb06f48ef3a2db85ae32";
const root=new URL("../assets/stock-kenshin-wankai/",import.meta.url),mat=(c,[a,b,d,e,x,y])=>c.transform(a/65536,b/65536,d/65536,e/65536,x/20,y/20),point=([a,b,c,d,x,y],u,v)=>[(a*u+c*v)/65536+x/20,(b*u+d*v)/65536+y/20];
export const isOriginalKenshinWankai=p=>live.has(p);
export async function loadOriginalKenshinWankai({signal}={}){
 const images=[],sounds=new Map(),close=()=>{for(const image of images)image.close?.();sounds.clear();};
 const read=async(path,type,bound,sha)=>{const b=await readWinnerAssetBytes(new URL(path,root),type,bound,{signal});if(await winnerDigest(b)!==sha)throw Error("Kenshin transform source digest");return b;};
 try{
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await read("manifest.json","application/json",32768,pin)));
  if(m.schema!=="kenshin-wankai/v1"||m.source!=="2dbcc860bc70c17b208eb560abbc0de9d83c2cff954e9110e592d1e87ef4a899"||m.outer.join()!=="65536,0,0,65582,-10,-469"||m.actors.join()!=="618,1411"||Object.keys(m.frames).length!==188||Object.keys(m.cells).length!==52||Object.keys(m.maskFrames).length!==136)throw Error("Kenshin transform source");
  const image=await createImageBitmap(new Blob([await read(m.atlas.path,"image/png",65275,m.atlas.sha256)],{type:"image/png"}));images.push(image);
  const shadow=await createImageBitmap(makeStockShadowAtlas(image,[-255,0,255],{allowPartialAlpha:true}));images.push(shadow);
  const bar=await createImageBitmap(new Blob([await read(m.bar.path,"image/png",3025,m.bar.sha256)],{type:"image/png"}));images.push(bar);
  if(image.width!==81||image.height!==2485||bar.width!==m.bar.width||bar.height!==m.bar.height)throw Error("Kenshin transform extents");
  for(const [id,p] of Object.entries(m.audio)){
   const b=await new OfflineAudioContext(p.channels,1,p.hz).decodeAudioData((await read(p.path,"audio/wav",44+2*p.channels*p.count,p.sha256)).buffer);
   if(b.sampleRate!==p.hz||b.numberOfChannels!==p.channels||b.length!==p.count)throw Error("Kenshin transform PCM");sounds.set(Number(id),b);
  }
  signal?.throwIfAborted();
  const row=(actor,frame)=>live.has(pack)&&[618,1411].includes(actor)&&Number.isInteger(frame)?m.rows[`${actor}/${frame}`]:null;
  const valid=(x,y,d)=>Number.isFinite(x)&&Number.isFinite(y)&&[-1,1].includes(d);
  function box(actor,frame,key,x,y,d){const t=row(actor,frame)&&m.markers[`${actor}/${frame}`]?.[key];if(!t||!valid(x,y,d))return null;
   const corners=[[0,0],[1319/20,0],[0,810/20],[1319/20,810/20]].map(q=>point(m.outer,...point(t,...q))),xx=corners.map(v=>x+d*v[0]),yy=corners.map(v=>y+v[1]);
   return F({x:Math.min(...xx),y:Math.min(...yy),width:Math.max(...xx)-Math.min(...xx),height:Math.max(...yy)-Math.min(...yy)});
  }
  const pack=F({sound:id=>live.has(pack)?sounds.get(id)??null:null,face:role=>live.has(pack)&&role==="bar"?bar:null,
   bodyArea:(actor,f,x,y,d)=>box(actor,f,0,x,y,d),attackArea:(actor,f,x,y,d)=>box(actor,f,1,x,y,d),
   draw(ctx,actor,f,x,y,d,tick=0,afterimage=false){const r=row(actor,f);if(!r||!valid(x,y,d)||!Number.isSafeInteger(tick)||tick<0)return false;
    const [key,tm]=r,entry=m.frames[tm?`${key}/${tick%m.nested[key]+1}`:key];if(!entry)return false;
    const [cell,ox,oy]=entry,[sx,sy,w,h]=m.cells[cell];ctx.save();try{ctx.translate(x,y);ctx.scale(d,1);mat(ctx,m.outer);if(tm)mat(ctx,tm);ctx.drawImage(afterimage?shadow:image,sx,sy,w,h,ox,oy,w,h);}finally{ctx.restore();}return true;
   },dispose(){if(live.delete(pack))close();}});live.add(pack);return pack;
 }catch{close();return null;}
}
