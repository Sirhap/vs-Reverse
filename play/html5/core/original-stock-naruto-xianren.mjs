// Original naruto_xianren, outer F2 #539 from naruto_xr.swf only;
// outer F3 #1256 and ordinary Naruto #737 never enter this registry.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const root=new URL("../assets/",import.meta.url),owned=new WeakMap(),pins=Object.freeze({
 motion:"35aa18ed56315d0e35ce3b22877b13658a38ddeccb19bbed375861db1fec2120",
 j1:"7e87db10fc21b92ddb3615d8d39539ade29604759d470b73708bb4c48ed4d09a",
 encounter:"79b218ae593c2233a4b722c6233b421be1f1b949a191382baf69034b46d5de08",
});
const source="906766771c17e67a497080469317e3dcd2a50c606b1b7aaa662156d14c98b532";
const deepFreeze=v=>{if(v&&typeof v==="object"){for(const child of Object.values(v))deepFreeze(child);Object.freeze(v);}return v;};
async function load(group,{signal}={}){
 if(signal?.aborted||root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||
    !globalThis.createImageBitmap||!globalThis.OfflineAudioContext)return null;
 const dir="stock-naruto-xianren-"+group+"/",images=new Map(),sounds=new Map();
 const close=()=>{for(const i of images.values())i.close();images.clear();sounds.clear();};
 async function bytes(path,mime,hash,max=300000){
  const b=await readWinnerAssetBytes(new URL(dir+path,root),mime,max,{signal});
  if(await winnerDigest(b)!==hash)throw Error("Sage Naruto digest");return b;
 }
 try{
  const m=deepFreeze(JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",pins[group],64000))));
  if(m.schema!=="naruto_xianren-"+group+"/v1"||m.actor!==539||m.source!==source)throw Error("wrong original Sage Naruto form");
  for(const [key,p] of Object.entries({actor:m.atlas,...m.faces})){
   const i=await createImageBitmap(new Blob([await bytes(p.path,"image/png",p.sha256)],{type:"image/png"}));
   images.set(key,i);if(i.width!==p.width||i.height!==p.height)throw Error("source dimensions");
  }
  for(const [f,p] of Object.entries(m.audio)){
   const data=await bytes(p.path,"audio/wav",p.sha256,44+p.count*2),
    raw=await new OfflineAudioContext(1,1,p.hz).decodeAudioData(data.buffer);
   if(raw.numberOfChannels!==1||raw.sampleRate!==p.hz||raw.length!==p.count)throw Error("source sound");
   if(p.envelope){
    // SOUNDENVELOPE positions are source sample units at 44100Hz even
    // for a 11025Hz sound. Preserve both channels, linear fade and tail.
    const [first,last]=p.envelope;
    if(first[0]!==0||last[0]<=0)throw Error("bad source envelope");
    const stereo=new AudioBuffer({numberOfChannels:2,sampleRate:p.hz,length:p.count}),input=raw.getChannelData(0);
    for(let chan=0;chan<2;chan++){
     const dest=stereo.getChannelData(chan);
     for(let n=0;n<dest.length;n++){
      const mix=Math.min(1,n*44100/p.hz/last[0]);
      dest[n]=input[n]*(first[chan+1]+mix*(last[chan+1]-first[chan+1]))/32768;
     }
    }sounds.set(+f,stereo);
   }else sounds.set(+f,raw);
  }
  signal?.throwIfAborted();
  const [oa,,,od,ox,oy]=m.outer,valid=(x,y,facing)=>[x,y].every(Number.isFinite)&&[1,-1].includes(facing);
  const row=f=>owned.has(pack)&&Number.isInteger(f)?m.rows[f]??null:null;
  const box=(field,f,x,y,facing)=>{
   const b=row(f)?.[field];if(!b||!valid(x,y,facing))return null;
   const left=(ox+oa*b[4]/65536)/20,top=(oy+od*b[5]/65536)/20,
    width=oa*b[0]*1319/(65536**2*20),height=od*b[3]*810/(65536**2*20);
   return {x:x+(facing===1?left:-left-width),y:y+top,width,height};
  };
  const pack=Object.freeze({row,face:r=>owned.has(pack)&&Object.hasOwn(m.faces,r)?images.get(r)??null:null,
   sound:f=>owned.has(pack)?sounds.get(f)??null:null,
   voice:()=>null, // the original F2 registers no dedicated hurt/fly/death voice
   bodyArea:(f,x,y,d)=>box("body",f,x,y,d),attackArea:(f,x,y,d)=>box("hit",f,x,y,d),
   draw(ctx,f,x,y,d,childTick=0){
    const r=row(f),image=images.get("actor");if(!r||!image||!valid(x,y,d)||!Number.isSafeInteger(childTick)||childTick<0)return false;
    ctx.save();try{
     ctx.translate(x,y);ctx.scale(d,1);ctx.translate(ox/20,oy/20);ctx.scale(oa/65536,od/65536);
     for(const [,id,sx,sy,dx,dy,alpha] of r.paint){
      const bank=m.children[id],layers=bank?bank[childTick%bank.length]:[[1,id]];
      ctx.save();try{
       ctx.translate(dx,dy);ctx.scale(sx,sy);ctx.globalAlpha*=alpha;
       // #51 consists of three simultaneous authored children, never one
       // flattened guessed frame. All selected child transforms are identity.
       for(const [,leaf] of layers){
        const cell=m.cells[leaf];if(!cell)throw Error("source leaf missing");
        const [cx,cy,w,h,l,t]=cell;ctx.drawImage(image,cx,cy,w,h,l,t,w,h);
       }
      }finally{ctx.restore();}
     }
    }finally{ctx.restore();}
    return true;
   },
   dispose(){if(owned.delete(pack))close();}
  });owned.set(pack,group);return pack;
 }catch{close();return null;}
}
export const loadOriginalNarutoXianrenMotion=o=>load("motion",o),isOriginalNarutoXianrenMotion=p=>owned.get(p)==="motion";
export const loadOriginalNarutoXianrenFirstJ=o=>load("j1",o),isOriginalNarutoXianrenFirstJ=p=>owned.get(p)==="j1";
export const loadOriginalNarutoXianrenEncounter=o=>load("encounter",o),isOriginalNarutoXianrenEncounter=p=>owned.get(p)==="encounter";
