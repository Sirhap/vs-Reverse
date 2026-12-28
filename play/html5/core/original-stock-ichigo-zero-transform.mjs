// #270 outer F2 -> #729 outer F3; transformed opening retains named air #647
// before the original actor and screen child. Ordinary entry hides it.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {isOriginalIchigoNeixuMotion} from "./original-stock-ichigo-neixu.mjs";
const pin="edc22012df5e22e83de722070a5d16c7485b38ab3048cba618643631df15593b",source="1da57adae151a84a3f3bfc839c4944a5e1f02e505e0c61b480076ce9a1bfb0e9",own=new WeakMap(),F=Object.freeze;
const transform=(c,[a,b,x,d,l,t])=>c.transform(a/65536,b/65536,x/65536,d/65536,l/20,t/20);
export const isOriginalZeroWanKai=p=>own.has(p);
export async function loadOriginalZeroWanKai(next,{signal}={}){
 if(!isOriginalIchigoNeixuMotion(next))return null;
 const root=new URL("../assets/stock-ichigo-zero-transform/",import.meta.url),images=new Map(),audio=new Map();
 const close=()=>{for(const i of images.values())i.close();images.clear();audio.clear();};
 const bytes=async(path,type,max,hash)=>{const raw=await readWinnerAssetBytes(new URL(path,root),type,max,{signal});if(await winnerDigest(raw)!==hash)throw Error("Zero transform asset digest");return raw;};
 try{
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",16384,pin)));
  if(m.schema!=="ichigo-zero-transform/v1"||m.source!==source||m.actors.join()!=="270,729"||m.outer.join()!=="65536,0,0,65536,20,-479"||m.airSymbol!==647||m.airMatrix.join()!=="65536,0,0,65536,-4390,-4009"||Object.keys(m.rows).length!==49||Object.keys(m.airRows).length!==44)throw Error("Wrong original form transition");
  for(const role of ["actor","air"]){const p=m[role],i=await createImageBitmap(new Blob([await bytes(p.path,"image/png",role==="air"?524288:32768,p.sha256)],{type:"image/png"}));images.set(role,i);if(i.width!==p.width||i.height!==p.height)throw Error("Zero transform image dimensions");}
  for(const [f,p] of Object.entries(m.audio)){const raw=await bytes(p.path,"audio/wav",44+p.count*2,p.sha256),a=await new OfflineAudioContext(1,1,p.hz).decodeAudioData(raw.buffer);if(a.sampleRate!==p.hz||a.length!==p.count||a.numberOfChannels!==1)throw Error("Zero transform PCM");audio.set(+f,a);}
  if(!next.sound(1130)||!next.sound(1132))throw Error("Missing original opening timeline cues");
  const draw=(ctx,i,c)=>ctx.drawImage(i,...c.slice(0,4),c[4],c[5],c[2],c[3]);
  const pack=F({
   sound(f){return !own.has(pack)?null:f===1130||f===1132?next.sound(f):audio.get(f===2132?1132:f)??null;},
   draw(ctx,actor,f,x,y,face){
    if(!own.has(pack)||![x,y].every(Number.isFinite)||![1,-1].includes(face)||!Number.isInteger(f))return false;
    if(actor===270&&m.rows[f]){ctx.save();try{ctx.translate(x,y);ctx.scale(face,1);transform(ctx,m.outer);for(const [key,mat] of m.rows[f]){ctx.save();try{transform(ctx,mat);draw(ctx,images.get("actor"),m.cells[key]);}finally{ctx.restore();}}}finally{ctx.restore();}return true;}
    if(actor!==729||f<1121||f>=1186)return false;
    const child=m.airRows[f-1131];if(child){ctx.save();try{ctx.translate(x,y);ctx.scale(face,1);transform(ctx,m.outer);transform(ctx,m.airMatrix);draw(ctx,images.get("air"),m.airCells[child]);}finally{ctx.restore();}}
    return next.draw(ctx,f,x,y,face,Math.max(0,f-1121));
   },
   dispose(){if(own.delete(pack))close();}
  });signal?.throwIfAborted();own.set(pack,next);return pack;
 }catch{close();return null;}
}
