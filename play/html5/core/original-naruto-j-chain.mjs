// Same SWF, distinct original action movies: F2 #737 vs transformed F3 #1302.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const owned=new WeakMap();
const profiles={
 chain:{dir:"naruto-j-chain",sha:"c23f1090c0957726e5752406ec0f21e375cb13340d58d286a0e23be809ae1e21",cue:{149:[58],167:[84,115]}},
 j4:{dir:"naruto-j4",sha:"5af6e7ec4fdfb92e915571b35bebae403e012fc7cff5678d7fb259383ec67eff",cue:{200:[84,115]}},
 oneTail:{dir:"naruto-one-tail-j-chain",sha:"5e4393da687eecfd71707ea9a6154785be19b4f0ceba0346f1a5f17bce35c943",cue:{155:[58],173:[84,115],206:[84,115]}}
};
export const loadOriginalNarutoOneTailChain=o=>load("oneTail",o),isOriginalNarutoOneTailChain=p=>owned.get(p)==="oneTail";
export const isOriginalNarutoJChain=p=>owned.get(p)==="chain",isOriginalNarutoJ4=p=>owned.get(p)==="j4";
export const loadOriginalNarutoJChain=o=>load("chain",o),loadOriginalNarutoJ4=o=>load("j4",o);
async function load(group,{signal}={}){
 const profile=profiles[group],root=new URL("../assets/"+profile.dir+"/",import.meta.url),pin=profile.sha;
 if(signal?.aborted||root.origin!==globalThis.location?.origin)return null;
 async function read(path,mime,max,digest){const b=await readWinnerAssetBytes(new URL(path,root),mime,max,{signal});if(await winnerDigest(b)!==digest)throw Error("Naruto J chain source mismatch");return b;}
 let image;
 try{
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",group==="oneTail"?9359:8192,pin)));
  image=await createImageBitmap(new Blob([await read("move.png","image/png",group==="oneTail"?21453:8192,m.atlas.sha256)],{type:"image/png"}));
  if(image.width!==m.atlas.width||image.height!==m.atlas.height)throw Error("Wrong Naruto chain atlas");
  const audio={};
  for(const [id,s] of Object.entries(m.audio)){
   const raw=await read(s.file,"audio/wav",44+2*s.samples*s.channels,s.sha256),ctx=new OfflineAudioContext(s.channels,1,s.rate),pcm=await ctx.decodeAudioData(raw.buffer);
   if(pcm.length!==s.samples||pcm.sampleRate!==s.rate||pcm.numberOfChannels!==s.channels)throw Error("Wrong source cue");
   if(s.inPoint44){const n=s.inPoint44*s.rate/44100;const clip=ctx.createBuffer(s.channels,s.samples-n,s.rate);for(let i=0;i<s.channels;i++)clip.copyToChannel(pcm.getChannelData(i).subarray(n),i);audio[id]=clip;}
   else if(s.envelope){const clip=ctx.createBuffer(2,s.samples,s.rate),mono=pcm.getChannelData(0);for(let i=0;i<2;i++){const gain=s.envelope[i]/32768;clip.getChannelData(i).set(mono.map(x=>x*gain));}audio[id]=clip;}
   else audio[id]=pcm;
  }
  if(signal?.aborted)throw Error("Aborted");
  const f=Object.freeze,sy=m.outer[3]/65536,ox=m.outer[4]/20,oy=m.outer[5]/20;
  const marker=v=>f({x:ox+v[4]/20,y:oy+sy*v[5]/20,width:1319/20*v[0]/65536,height:810/20*v[3]/65536*sy});
  const rows={};
  for(const [n,r] of Object.entries(m.rows)){const cell=m.cells[r.shape];rows[n]=f({body:marker(r.body),hit:r.hit?f({rect:marker(r.hit),vo:f({id:r.id,...m.hits[r.id]})}):null,cel:f({sx:cell[0],sy:cell[1],w:cell[2],h:cell[3],x:ox+r.place[0]/20+cell[4],y:oy+sy*(r.place[1]/20+cell[5]),scaleY:sy})});}
  const pack=f({frame:n=>owned.has(pack)&&Number.isInteger(n)?rows[n]??null:null,sounds:n=>owned.has(pack)&&Number.isInteger(n)?(profile.cue[n]??[]).map(id=>audio[id]):[],
   draw(ctx,n,x,y,d){const r=pack.frame(n);if(!r||![x,y].every(Number.isFinite)||![1,-1].includes(d))return false;const c=r.cel;ctx.save();try{ctx.translate(x,y);ctx.scale(d,1);ctx.drawImage(image,c.sx,c.sy,c.w,c.h,c.x,c.y,c.w,c.h*c.scaleY);}finally{ctx.restore();}return true;},
   dispose(){if(owned.delete(pack))image.close();}
  });owned.set(pack,group);return pack;
 }catch{image?.close();return null;}
}

// Fatal fourth strike uses original normal and low floor effects, independent
// of the authored hitType3 sprite and the initial KO card.
import {loadOriginalGroundKoLowFloorArt} from "./original-ground-ko-fx.mjs";
import {loadOriginalStockGroundUNormalFloor,readOriginalStockGroundUNormalFloorFrame} from "./original-stock-ground-u-normal-floor.mjs";
import {loadOriginalStockNormalFloorAudio} from "./original-stock-normal-floor-audio.mjs";
export const isOriginalNarutoJ4Floor=p=>owned.get(p)==="j4-floor";
export async function loadOriginalNarutoJ4Floor({signal}={}){
 if(signal?.aborted)return null;
 const [normal,low,sounds]=await Promise.all([loadOriginalStockGroundUNormalFloor({signal}),loadOriginalGroundKoLowFloorArt({signal}),loadOriginalStockNormalFloorAudio({signal})]);
 const dispose=()=>{normal?.dispose();low?.image.close();};
 if(signal?.aborted||!normal||!low||!sounds){dispose();return null;}
 const p=Object.freeze({audio:sounds.audio,readFloor(symbol,age){if(!isOriginalNarutoJ4Floor(p)||!Number.isSafeInteger(age)||age<0)return null;
  if(symbol===543)return readOriginalStockGroundUNormalFloorFrame(normal,age);
  if(symbol!==261||age>low.layout.frameCells.length)return null;
  const frame=Math.max(1,age),cell=low.layout.cells[low.layout.frameCells[frame-1]];return {symbol:261,frame,cell,image:low.image,blendMode:"normal"};
 },dispose(){if(owned.delete(p))dispose();}});owned.set(p,"j4-floor");return p;
}
