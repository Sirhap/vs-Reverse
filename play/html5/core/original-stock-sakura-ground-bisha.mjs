// Exact #629 actor, non-damaging checker, authored follow-up rects and cues.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {stockSecondJWorldRect} from "./stock-second-j.mjs";
const root=new URL("../assets/stock-sakura-ground-bisha/",import.meta.url),owners=new WeakSet(),f=Object.freeze;
export const isOriginalSakuraGroundBisha=p=>owners.has(p);
export async function loadOriginalSakuraGroundBisha({signal}={}){
 let image=null;
 try{
  const read=async(file,mime,len,pin)=>{const b=await readWinnerAssetBytes(new URL(file,root),mime,len,{signal});if(b.length!==len||await winnerDigest(b)!==pin)throw Error("Sakura ground I signature");return b;};
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",6961,"4ebf4c683781399171b2a8678414b74dd64b338e7b51efee95dd3553d22d18ef")));
  if(m.actor!==629||m.schema!=="bvn33-sakura-ground-bisha/v1"||Object.keys(m.rows).length!==76||m.source!=="8e8c07a5ac4a2fb9ba2f516e792d4993456cd0f66cb52361498da8c8c8a22099")throw Error("Sakura ground I layout");
  const a=m.atlas;image=await createImageBitmap(new Blob([await read(a.path,"image/png",a.bytes,a.sha256)],{type:"image/png"}));
  if(image.width!==a.width||image.height!==a.height)throw Error("Sakura ground I cells");
  const audio={};
  for(const [key,v] of Object.entries(m.audio)){
   const b=await read(v.path,"audio/wav",v.bytes,v.sha256),pcm=await new OfflineAudioContext(v.channels,1,v.rate).decodeAudioData(b.buffer);
   if(pcm.sampleRate!==v.rate||pcm.numberOfChannels!==v.channels||pcm.length!==v.samples)throw Error("Sakura ground I PCM");
   audio[key]=pcm;
  }
  if(signal?.aborted)throw Error("Aborted");
  const sy=m.outer[3]/65536,valid=a=>owners.has(pack)&&!!m.rows[a?.frame]&&[a.x,a.y].every(Number.isFinite)&&[1,-1].includes(a.facing);
  const rect=([a,,,d,x,y])=>f({x:(m.outer[4]+x)/20,y:(m.outer[5]+sy*y)/20,width:a*1319/65536/20,height:sy*d*810/65536/20});
  const body=rect(m.body);
  const pack=f({
   body:a=>valid(a)?stockSecondJWorldRect(body,a):null,
   marker:(a,name)=>valid(a)&&m.markers[a.frame]?.[0]===name?stockSecondJWorldRect(rect(m.markers[a.frame][1]),a):null,
   cue:frame=>owners.has(pack)?audio[m.cues[frame]]??null:null,
   draw(ctx,a){if(!valid(a))return false;ctx.save();try{
    ctx.translate(a.x,a.y);ctx.scale(a.facing,1);ctx.translate(m.outer[4]/20,m.outer[5]/20);ctx.scale(1,sy);
    for(const [sid,[aa,b,c,d,x,y]] of m.rows[a.frame]){const [sx,top,sw,sh,l,t,w,h]=m.cells[sid];ctx.save();try{
     ctx.transform(aa/65536,b/65536,c/65536,d/65536,x/20,y/20);ctx.drawImage(image,sx,top,sw,sh,l/20,t/20,w/20,h/20);
    }finally{ctx.restore();}}
   }finally{ctx.restore();}return true;},
   dispose(){if(owners.delete(pack))image.close();}
  });owners.add(pack);return pack;
 }catch{image?.close();return null;}
}
