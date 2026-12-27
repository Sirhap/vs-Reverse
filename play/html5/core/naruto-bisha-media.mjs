// Shared decoding and raster placement; source identity is checked by the calling pack.
export async function narutoBishaAudio(spec,read){
  const audio={};
  for(const [id,s] of Object.entries(spec)){
   const raw=await read(s.file,"audio/wav",44+2*s.samples*s.channels,s.sha256),ctx=new OfflineAudioContext(s.channels,1,s.rate),pcm=await ctx.decodeAudioData(raw.buffer);
   if(pcm.length!==s.samples||pcm.sampleRate!==s.rate||pcm.numberOfChannels!==s.channels)throw Error("Naruto bisha PCM");
   const from=(s.inPoint44??0)*s.rate/44100,to=s.outPoint44===undefined?s.samples:s.outPoint44*s.rate/44100;
   if(s.envelope){
    const [first,last]=s.envelope,clip=ctx.createBuffer(2,to-from,s.rate),mono=pcm.getChannelData(0);
    for(let c=0;c<2;c++){const dst=clip.getChannelData(c);for(let j=0;j<dst.length;j++){const t=(j+from)*44100/s.rate,ratio=last?Math.min(1,Math.max(0,(t-first[0])/(last[0]-first[0]))):0;dst[j]=mono[j+from]*(first[c+1]+(last?last[c+1]-first[c+1]:0)*ratio)/32768;}}audio[id]=clip;
   }else if(from||to!==s.samples){const clip=ctx.createBuffer(s.channels,to-from,s.rate);for(let c=0;c<s.channels;c++)clip.copyToChannel(pcm.getChannelData(c).subarray(from,to),c);audio[id]=clip;}
   else audio[id]=pcm;
  }
  return audio;
}
export function drawNarutoBishaLayers(ctx,image,cells,layers,x,y,d,ox=0,oy=0,sy=1){
 ctx.save();try{ctx.translate(x,y);ctx.scale(d,1);ctx.translate(ox,oy);ctx.scale(1,sy);
  for(const [,sid,a,b,c,e,tx,ty,opacity=256] of layers){const [sx,acy,w,h,l,t]=cells[sid];ctx.save();try{if(opacity!==256)ctx.globalAlpha*=opacity/256;ctx.transform(a/65536,b/65536,c/65536,e/65536,tx/20,ty/20);ctx.drawImage(image,sx,acy,w,h,l,t,w,h);}finally{ctx.restore();}}
 }finally{ctx.restore();}return true;
}
