// Original first-form #737 S+J. The checker rectangle has no damage VO.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {tintStockGroundDashShadowPixels} from "./stock-ground-dash-shadow-paint.mjs";
const root=new URL("../assets/naruto-down-j/",import.meta.url),owns=new WeakSet(),pin="cfc9823e0f15c7e5908a3080c92d9bbe68262eee0cb91dbf2d8c0acf2d3ed9a4";
export const isOriginalNarutoDownJ=p=>owns.has(p);
export async function loadOriginalNarutoDownJ({signal}={}){
 if(signal?.aborted||root.origin!==globalThis.location?.origin)return null;
 async function read(file,mime,max,hash){const b=await readWinnerAssetBytes(new URL(file,root),mime,max,{signal});if(await winnerDigest(b)!==hash)throw Error("Naruto S+J source mismatch");return b;}
 let image;
 try{
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",12288,pin)));
  image=await createImageBitmap(new Blob([await read("move.png","image/png",100000,m.atlas.sha256)],{type:"image/png"}));if(image.width!==m.atlas.width||image.height!==m.atlas.height)throw Error("Wrong S+J source atlas");
  const shadowCanvas=new OffscreenCanvas(image.width,image.height),shadowCtx=shadowCanvas.getContext("2d",{willReadFrequently:true});shadowCtx.drawImage(image,0,0);
  const pixels=shadowCtx.getImageData(0,0,image.width,image.height);
  const steelCanvas=new OffscreenCanvas(image.width,image.height),steelCtx=steelCanvas.getContext("2d",{willReadFrequently:true});
  const steelPixels=steelCtx.createImageData(image.width,image.height);steelPixels.data.set(tintStockGroundDashShadowPixels(pixels.data,[150,150,150]));steelCtx.putImageData(steelPixels,0,0);
  pixels.data.set(tintStockGroundDashShadowPixels(pixels.data,[255,0,0]));shadowCtx.putImageData(pixels,0,0);
  const audio={};
  for(const [id,s] of Object.entries(m.audio)){
   const b=await read(s.file,"audio/wav",44+2*s.samples*s.channels,s.sha256),ctx=new OfflineAudioContext(s.channels,1,s.rate),pcm=await ctx.decodeAudioData(b.buffer);
   if(pcm.sampleRate!==s.rate||pcm.length!==s.samples||pcm.numberOfChannels!==s.channels)throw Error("Wrong S+J source cue");
   if(s.envelope){
    const out=ctx.createBuffer(2,s.samples,s.rate),mono=pcm.getChannelData(0),points=s.envelope;
    for(let c=0;c<2;c++){const dst=out.getChannelData(c);for(let i=0;i<s.samples;i++){
     const t=i*44100/s.rate,first=points[0],last=points.at(-1),fraction=last[0]===first[0]?0:Math.max(0,Math.min(1,(t-first[0])/(last[0]-first[0])));
     dst[i]=mono[i]*(first[c+1]+(last[c+1]-first[c+1])*fraction)/32768;
    }}audio[id]=out;
   }else audio[id]=pcm;
  }
  if(signal?.aborted)throw Error("Aborted");
  const f=Object.freeze,sy=m.outer[3]/65536,ox=m.outer[4]/20,oy=m.outer[5]/20;
  const rect=v=>v?f({x:ox+v[4]/20,y:oy+sy*v[5]/20,width:1319/20*v[0]/65536,height:810/20*v[3]/65536*sy}):null;
  const hitVO=f({id:"kj1",...m.hitVO}),rows={};
  for(const [n,row] of Object.entries(m.rows))rows[n]=f({body:rect(row.body),checker:rect(row.checker),hit:row.hit?f({rect:rect(row.hit),vo:hitVO}):null});
  const pack=f({frame:n=>owns.has(pack)&&Number.isInteger(n)?rows[n]??null:null,
   sounds:n=>owns.has(pack)?({228:[audio[152]],231:[audio[159]],244:[audio[75]],250:[audio[84],audio[115]]}[n]??[]):[],
   draw(ctx,n,x,y,d,{shadow=false,steel=false}={}){
    if(!pack.frame(n)||![x,y].every(Number.isFinite)||![1,-1].includes(d)||shadow&&steel||shadow&&(n<234||n>=252)||steel&&(n<234||n>252))return false;
    ctx.save();try{ctx.translate(x,y);ctx.scale(d,1);ctx.translate(ox,oy);ctx.scale(1,sy);
     for(const [depth,sid,a,b,c,e,tx,ty] of m.rows[n].paint){const [sx,acy,w,h,l,t]=m.cells[sid];ctx.save();try{ctx.transform(a/65536,b/65536,c/65536,e/65536,tx/20,ty/20);ctx.drawImage(steel?steelCanvas:shadow?shadowCanvas:image,sx,acy,w,h,l,t,w,h);}finally{ctx.restore();}}
    }finally{ctx.restore();}return true;
   },dispose(){if(owns.delete(pack)){image.close();shadowCanvas.width=0;steelCanvas.width=0;shadowCanvas.height=0;}}
  });owns.add(pack);return pack;
 }catch{image?.close();return null;}
}

// Reuse exact former common/original projectile impact and normal dash
// effect. No new synthetic impact or audio.
import {loadOriginalType5Impact} from "./original-garra-effects.mjs";
import {loadOriginalGarraHitAudio,isVerifiedOriginalGarraHitAudio,getOriginalGarraHitAudioBuffer} from "./original-garra-hit-audio.mjs";
import {loadOriginalRukiaSteelHitAudio,isOriginalRukiaSteelHitAudio} from "./original-stock-rukia-steel-hit.mjs";
import {loadOriginalStockGroundDashFx,isVerifiedStockGroundDashFx} from "./stock-ground-dash-fx.mjs";
const combatOwned=new WeakSet();
export const isOriginalNarutoDownJCombat=p=>combatOwned.has(p);
export async function loadOriginalNarutoDownJCombat({signal}={}){
 if(signal?.aborted)return null;
 const [action,impact,hit,dash,steel]=await Promise.all([loadOriginalNarutoDownJ({signal}),loadOriginalType5Impact({signal}),loadOriginalGarraHitAudio(),loadOriginalStockGroundDashFx(),loadOriginalRukiaSteelHitAudio({signal})]);
 const close=()=>{action?.dispose();impact?.dispose();hit?.dispose?.();dash?.dispose();steel?.dispose();};
 if(signal?.aborted||!isOriginalNarutoDownJ(action)||!impact||!isVerifiedOriginalGarraHitAudio(hit)||!isVerifiedStockGroundDashFx(dash)||!isOriginalRukiaSteelHitAudio(steel)){close();return null;}
 const p=Object.freeze({action,impact,dash,steelAudio:steel.audio,audio:getOriginalGarraHitAudioBuffer(hit),dispose(){if(combatOwned.delete(p))close();}});combatOwned.add(p);return p;
}
