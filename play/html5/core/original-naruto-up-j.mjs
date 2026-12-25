// Original #737 砍技2 and detached #236/#249; no borrowed attack rectangles.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const root=new URL("../assets/naruto-up-j/",import.meta.url),owned=new WeakSet();
const pin="c16cd171285f5a86d5a2529c106c654f9e2e437923d0e2244fcfb7b9b2bd1fbb";
export const isOriginalNarutoUpJ=p=>owned.has(p);
export async function loadOriginalNarutoUpJ({signal}={}){
 if(signal?.aborted||root.origin!==globalThis.location?.origin)return null;
 async function read(file,mime,max,hash){const b=await readWinnerAssetBytes(new URL(file,root),mime,max,{signal});if(await winnerDigest(b)!==hash)throw Error("Naruto W+J source mismatch");return b;}
 let image;
 try{
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",16384,pin)));
  image=await createImageBitmap(new Blob([await read("move.png","image/png",32768,m.atlas.sha256)],{type:"image/png"}));
  if(image.width!==m.atlas.width||image.height!==m.atlas.height)throw Error("Wrong W+J source atlas");
  const audio={};
  for(const [id,s] of Object.entries(m.audio)){
   const raw=await read(s.file,"audio/wav",44+2*s.samples*s.channels,s.sha256),ctx=new OfflineAudioContext(s.channels,1,s.rate),pcm=await ctx.decodeAudioData(raw.buffer);
   if(pcm.sampleRate!==s.rate||pcm.length!==s.samples||pcm.numberOfChannels!==s.channels)throw Error("Wrong W+J source sound");
   if(s.inPoint44){const n=s.inPoint44*s.rate/44100,out=ctx.createBuffer(s.channels,s.samples-n,s.rate);for(let c=0;c<s.channels;c++)out.copyToChannel(pcm.getChannelData(c).subarray(n),c);audio[id]=out;}
   else if(s.envelope){const out=ctx.createBuffer(2,s.samples,s.rate),mono=pcm.getChannelData(0),[first,last]=s.envelope;
    for(let c=0;c<2;c++){const dst=out.getChannelData(c);for(let i=0;i<s.samples;i++){const t=i*44100/s.rate,fraction=Math.min(1,t/last[0]);dst[i]=mono[i]*(first[c+1]+(last[c+1]-first[c+1])*fraction)/32768;}}audio[id]=out;
   }else audio[id]=pcm;
  }
  if(signal?.aborted)throw Error("Aborted");
  const f=Object.freeze,sy=m.outer[3]/65536,ox=m.outer[4]/20,oy=m.outer[5]/20,rows={},vos={};
  for(const [id,vo] of Object.entries(m.hits))vos[id]=f({id,...vo});
  for(const [symbol,frames] of Object.entries(m.rows)){
   const main=Number(symbol)===737,scale=main?sy:1,dx=main?ox:0,dy=main?oy:0;
   const rect=v=>v?f({x:dx+v[4]/20,y:dy+scale*v[5]/20,width:1319/20*v[0]/65536,height:810/20*v[3]/65536*scale}):null;
   rows[symbol]={};
   for(const [n,row] of Object.entries(frames))rows[symbol][n]=f({body:rect(row.body),hit:row.hit?f({rect:rect(row.hit.slice(1)),vo:vos[row.hit[0]]}):null,visible:row.paint.length>0});
  }
  const p=f({
   frame:(symbol,n)=>owned.has(p)&&Number.isInteger(symbol)&&Number.isInteger(n)?rows[symbol]?.[n]??null:null,
   sounds:(symbol,n)=>p.frame(symbol,n)?(m.frameSounds[symbol]?.[n]??[]).map(s=>audio[s]):[],
   spawn(n,x,y,d){
    if(!p.frame(737,n)||![x,y].every(Number.isFinite)||![1,-1].includes(d)||!m.spawns[n])return null;
    const [symbol,dx,dy]=m.spawns[n];
    // FighterAttacker.init: mirror its own starting X, then add FighterMC local X/Y.
    return f({symbol,x:x+d*dx/20+ox,y:y+dy/20+oy,d,frame:1});
   },
   draw(ctx,symbol,n,x,y,d){
    if(!p.frame(symbol,n)||![x,y].every(Number.isFinite)||![1,-1].includes(d))return false;
    ctx.save();try{ctx.translate(x,y);ctx.scale(d,1);if(symbol===737){ctx.translate(ox,oy);ctx.scale(1,sy);}
     for(const [,sid,a,b,c,e,tx,ty] of m.rows[symbol][n].paint){const [sx,acy,w,h,l,t]=m.cells[sid];ctx.save();try{ctx.transform(a/65536,b/65536,c/65536,e/65536,tx/20,ty/20);ctx.drawImage(image,sx,acy,w,h,l,t,w,h);}finally{ctx.restore();}}
    }finally{ctx.restore();}return true;
   },dispose(){if(owned.delete(p))image.close();}
  });owned.add(p);return p;
 }catch{image?.close();return null;}
}
