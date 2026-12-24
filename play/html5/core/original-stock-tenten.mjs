// Tenten's own SWF, not the Naruto-family portal or the common bisha sprite.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {loadOriginalTentenType6,isOriginalTentenType6} from "./original-tenten-type6.mjs";
const pin="0192dc3cf81151641cd34413a49403afe058cd9e6650ab8fb58b9ec41e7c7e35",base=new URL("../assets/stock-tenten/",import.meta.url),owners=new WeakSet();
export const isOriginalTenten=p=>owners.has(p);
export const isOriginalTrainingTenten=p=>isOriginalTenten(p)&&isOriginalTentenType6(p.heavy);
export async function loadOriginalTenten({signal,training=false}={}){
 let heavy=null;const images=new Map(),sounds=new Map();
 async function bytes(path,type,max,sha){const raw=await readWinnerAssetBytes(new URL(path,base),type,max,{signal});if(await winnerDigest(raw)!==sha)throw Error("Tenten pin");return raw;}
 try{
  const m=JSON.parse(new TextDecoder().decode(await bytes("manifest.json","application/json",20000,pin)));
  if(m.schema!=="tenten/v1")throw Error("Tenten table");
  for(const [k,p] of Object.entries({actor:m.atlas,...m.faces})){
   const im=await createImageBitmap(new Blob([await bytes(p.path,"image/png",100000,p.sha256)],{type:"image/png"}));
   images.set(k,im);if(im.width!==p.width||im.height!==p.height)throw Error("Tenten size");
  }
  for(const [id,p] of Object.entries(m.audio)){
   const s=await new OfflineAudioContext(1,1,p.hz).decodeAudioData((await bytes(p.path,"audio/wav",44+2*p.count,p.sha256)).buffer);
   if(s.sampleRate!==p.hz||s.length!==p.count||s.numberOfChannels!==1)throw Error("Tenten cue");sounds.set(+id,s);
  }
  if(training){heavy=await loadOriginalTentenType6({signal});if(!isOriginalTentenType6(heavy))throw Error("Training Type6");}
  if(signal?.aborted)throw Error("cancelled");
  for(const [key,b] of Object.entries(m.bullets))m.bullets[key]=Object.freeze({...b,poses:Object.freeze(b.poses),box:Object.freeze(b.box)});
  for(const [key,s] of Object.entries(m.spawn))m.spawn[key]=Object.freeze({kind:s[0],dx:s[1],dy:s[2]});
  function draw(ctx,id,dx,dy,x,y,facing){
   if(!images.size||!Number.isFinite(x)||!Number.isFinite(y)||![1,-1].includes(facing)||!m.cells[id])return false;
   const [sx,sy,w,h,l,t]=m.cells[id];ctx.save();ctx.translate(x,y);ctx.scale(facing,1);ctx.drawImage(images.get("actor"),sx,sy,w,h,l+dx,t+dy,w,h);ctx.restore();return true;
  }
  const pack=Object.freeze({
   ...(training?{heavy}:{}),face:role=>Object.hasOwn(m.faces,role)?images.get(role)??null:null,
   sound:frame=>Number.isInteger(frame)?sounds.get(m.cues[frame])??null:null,
   spawn:frame=>images.size&&Number.isInteger(frame)?m.spawn[frame]??null:null,
   bullet:kind=>images.size&&Object.hasOwn(m.bullets,kind)?m.bullets[kind]:null,
   drawActor(ctx,frame,x,y,facing){const r=Number.isInteger(frame)&&m.actor[frame];return r?draw(ctx,...r,x,y,facing):false;},
   drawBullet(ctx,kind,frame,x,y,facing){const b=pack.bullet(kind);if(!b||!Number.isInteger(frame)||frame<1||frame>b.poses.length)return false;
    const id=b.poses[frame-1];return id===null?false:draw(ctx,id,0,0,x,y,facing);},
   dispose(){if(owners.delete(pack)){heavy?.dispose();for(const im of images.values())im.close();images.clear();sounds.clear();}}
  });owners.add(pack);return pack;
 }catch{heavy?.dispose();for(const im of images.values())im.close();return null;}
}
