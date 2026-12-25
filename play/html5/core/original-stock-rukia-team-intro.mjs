// Original independently selected Rukia F2/#499 and F3/#952. The same SWF
// gives different root opening cels; only #952 F1037 emits authored audio.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-rukia-team-intro/",import.meta.url);
const f=Object.freeze,owned=new WeakMap(),forms=f({rukia:[2,499,936,997],rukia_shijie:[3,952,1035,1096]});
export const isOriginalRukiaTeamIntro=(pack,id)=>owned.get(pack)===id&&Object.hasOwn(forms,id);
const transform=(ctx,[a,b,c,d,x,y])=>ctx.transform(a/65536,b/65536,c/65536,d/65536,x/20,y/20);
export async function loadOriginalRukiaTeamIntro({id,signal}={}){
 if(!Object.hasOwn(forms,id)||signal?.aborted||base.origin!==globalThis.location?.origin)return null;
 let image,voices=new Map();
 const read=async(path,type,limit,hash)=>{
  const b=await readWinnerAssetBytes(new URL(path,base),type,limit,{signal});
  if(await winnerDigest(b)!==hash)throw Error("Unverified original Rukia team introduction");return b;
 };
 try{
  const m=JSON.parse(new TextDecoder("utf8",{fatal:true}).decode(await read("manifest.json","application/json",12000,"b389423ba44b0852233598843674281a1d7f5a3a481f2c955525b14ec76d8573")));
  const p=m.forms[id],profile=forms[id],source=[p.root,p.actor,p.first,p.idle];
  if(m.schema!=="bvn33-rukia-team-intro/v1"||m.source!=="2989b595111317dbbb08d9e7c587f9950f6d6a87be6988ca0ea6158fd39fcd0a"||m.outer.join()!=="65536,0,0,65536,-11,-474"||source.join()!==profile.join()||
     Object.keys(p.frames).length!==p.idle-p.first)throw Error("Original independent form");
  const [w,h,len,pin]=m.atlas,b=await read("actor.png","image/png",len,pin);
  image=await createImageBitmap(new Blob([b],{type:"image/png"}));if(image.width!==w||image.height!==h)throw Error("Original intro atlas dimensions");
  for(const [n,c] of Object.entries(p.cues)){
   if(+n!==1037||id!=="rukia_shijie"||c.length!==2)throw Error("Original exact cue frame");
   for(const [sid,a,z] of c){
    const v=m.audio[sid],raw=await read(v.path,"audio/wav",v.bytes,v.sha256),
      buf=await new OfflineAudioContext(1,1,v.rate).decodeAudioData(raw.buffer);
    if(buf.sampleRate!==v.rate||buf.length!==v.count||buf.numberOfChannels!==1||a<0||z!==null&&(z<=a||z/44100>buf.duration))throw Error("Invalid source intro cue");
    voices.set(sid,f({soundId:sid,buffer:buf,offset:a/44100,duration:z===null?null:(z-a)/44100}));
   }
  }
  if(signal?.aborted||id==="rukia_shijie"&&voices.size!==2)throw Error("Incomplete original opening");
  const pack=f({id,actor:p.actor,start:p.first,idle:p.idle,
   cues(frame){return owned.has(pack)?f((p.cues[frame]??[]).map(([sid])=>voices.get(sid))):f([]);},
   draw(ctx,{frame,x,y,facing}){
    const rows=p.frames[frame];if(!owned.has(pack)||!image||!rows||![x,y].every(Number.isFinite)||![1,-1].includes(facing))return false;
    ctx.save();try{ctx.translate(x,y);ctx.scale(facing,1);transform(ctx,m.outer);
     for(const [sid,...matrix] of rows){
      const [sx,sy,sw,sh,ox,oy]=m.cells[sid];
      ctx.save();try{transform(ctx,matrix);ctx.drawImage(image,sx,sy,sw,sh,ox,oy,sw,sh);}finally{ctx.restore();}
     }
    }finally{ctx.restore();}return true;
   },
   dispose(){if(owned.delete(pack)){image.close();image=null;voices.clear();}}
  });owned.set(pack,id);return pack;
 }catch{image?.close();voices.clear();return null;}
}
