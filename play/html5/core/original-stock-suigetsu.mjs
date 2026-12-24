// Original uploaded SWF member: root 76 frames, two exact marker runs.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {loadOriginalTentenType6,isOriginalTentenType6} from "./original-tenten-type6.mjs";
const root=new URL("../assets/stock-suigetsu/",import.meta.url),pin="5d247f1e6964f0790411cb3243930e2fc38db9151264f64d3fc784ab78ea1c8f";
const owned=new WeakSet(),F=Object.freeze;
export const isOriginalSuigetsu=p=>owned.has(p)&&isOriginalTentenType6(p.heavy);
export async function loadOriginalSuigetsu({signal}={}){
 const images=new Map(),heavy=await loadOriginalTentenType6({signal});
 async function bytes(row,mime,max){
  const b=await readWinnerAssetBytes(new URL(row.path,root),mime,max,{signal});
  if(await winnerDigest(b)!==row.sha256)throw Error("Suigetsu pin "+row.path);return b;
 }
 try{
  if(!isOriginalTentenType6(heavy)||signal?.aborted)throw Error("Suigetsu source type6");
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes({path:"manifest.json",sha256:pin},"application/json",32768)));
  if(m.schema!=="suigetsu/v1"||m.source!=="394b86d054880895b092c1bc78d626924726c7447ae430b47832b17077c322dd"||
    m.sourceFrames!==76||m.remove!==75||Object.keys(m.actor).length!==74||Object.keys(m.cells).length!==19||
    Object.keys(m.hits).join()!=="44,45,46,54,55,56"||m.atlas.width!==158||m.atlas.height!==2096||
    m.cues[44]!==15||m.cues[53]!==15||m.audio.count!==4130||m.audio.hz!==11025)throw Error("Suigetsu source data");
  for(const [k,r] of Object.entries({actor:m.atlas,...m.faces})){
    const im=await createImageBitmap(new Blob([await bytes(r,"image/png",500000)],{type:"image/png"}));
    images.set(k,im);if(im.width!==r.width||im.height!==r.height)throw Error("Suigetsu image bounds");
  }
  const audio=await new OfflineAudioContext(1,1,11025).decodeAudioData((await bytes(m.audio,"audio/wav",44+4130*2)).buffer);
  if(audio.length!==4130||audio.numberOfChannels!==1||audio.sampleRate!==11025||signal?.aborted)throw Error("Suigetsu PCM");
  const markers=Object.fromEntries(Object.entries(m.hits).map(([f,{id,box:[x,y,width,height]}])=>[f,F({id,box:F({x,y,width,height})})]));
  const pack=F({heavy,face:r=>images.get(r)??null,sound:f=>m.cues[f]===15?audio:null,
    hit:f=>markers[f]??null,
    draw(ctx,f,x,y,direct){
     if(!owned.has(pack)||!m.actor[f]||![x,y].every(Number.isFinite)||![1,-1].includes(direct))return false;
     ctx.save();try{ctx.translate(x,y);ctx.scale(direct,1);ctx.imageSmoothingEnabled=false;
      for(const [id,a,b,c,d,dx,dy] of m.actor[f]){
       const [sx,sy,w,h,l,t]=m.cells[id];ctx.save();ctx.transform(a,b,c,d,dx,dy);
       ctx.drawImage(images.get("actor"),sx,sy,w,h,l,t,w,h);ctx.restore();
      }
     }finally{ctx.restore();}return true;
    },
    dispose(){if(owned.delete(pack)){for(const b of images.values())b.close();images.clear();heavy.dispose();}}
  });owned.add(pack);return pack;
 }catch{for(const b of images.values())b.close();heavy?.dispose();return null;}
}
