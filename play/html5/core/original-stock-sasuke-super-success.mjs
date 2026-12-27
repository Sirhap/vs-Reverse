// #548 F684–753. Authored depth-23 pixels include both filtered #333
// placements. The #401 child is intentionally not painted as part of the actor.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const own=new WeakSet(),base=new URL("../assets/stock-sasuke-super-success/",import.meta.url),F=Object.freeze;
export const isOriginalSasukeSuperSuccess=p=>own.has(p);
export async function loadOriginalSasukeSuperSuccess({signal}={}){
 let image,shade;const sounds=new Map();
 async function read(path,mime,max,hash){const raw=await readWinnerAssetBytes(new URL(path,base),mime,max,{signal});if(await winnerDigest(raw)!==hash)throw Error("Sasuke super branch digest");return raw;}
 try{
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",8192,"a6b2d8b3da63375e73c1826188af8bc8d941ffd4591ac7a92d4e03f98d324d75")));
  const a=m.atlas;image=await createImageBitmap(new Blob([await read(a.path,"image/png",65536,a.sha256)],{type:"image/png"}));if(image.width!==87||image.height!==1438)throw Error("Sasuke branch atlas");
  shade=await createImageBitmap(new Blob([await read("shadow.png","image/png",131072,"5f7d43d65caedc33f21ecc2cb8c92ca947720286190a1dfedb1ec1a7a0d6d475")],{type:"image/png"}));if(shade.width!==87||shade.height!==1438)throw Error("Sasuke shadow atlas");
  for(const [key,s] of Object.entries(m.sounds)){
   const b=await read(s.path,"audio/wav",44+2*s.count*s.channels,s.sha256),pcm=await new OfflineAudioContext(s.channels,1,s.rate).decodeAudioData(b.buffer);
   if(pcm.length!==s.count||pcm.numberOfChannels!==s.channels||pcm.sampleRate!==s.rate)throw Error("Sasuke branch PCM");sounds.set(key,pcm);
  }
  if(signal?.aborted)throw Error("Aborted");
  const active=f=>own.has(p)&&Number.isInteger(f)&&f>=684&&f<=753,valid=(f,x,y,d)=>active(f)&&[x,y].every(Number.isFinite)&&[1,-1].includes(d);
  const p=F({draw(ctx,f,x,y,d,{shadow=false}={}){
   if(!valid(f,x,y,d))return false;const c=m.cells[m.frames[f-684]];if(!c)return false;
   ctx.save();try{ctx.translate(x,y);ctx.scale(d,1);ctx.translate(-11/20,-454/20);ctx.scale(1,65582/65536);ctx.drawImage(shadow?shade:image,...c.crop,c.x,c.y,c.crop[2],c.crop[3]);}finally{ctx.restore();}return true;
  },soundsAt:f=>F((active(f)?m.cues[f]??[]:[]).map(k=>sounds.get(k))),childAt:f=>active(f)&&m.child.includes(f)?401:null,
  area(f,x,y,d,name){
   if(!valid(f,x,y,d))return null;const row=m.markers[f],v=name==="bdmn"&&f>=691?m.body:row?.[0]===name?row[1]:null;if(!v)return null;
   const [a,b,c,e,tx,ty]=v,points=[[0,0],[1319,0],[0,810],[1319,810]].map(([u,v])=>[x+d*(-11+tx+(a*u+c*v)/65536)/20,y+(-454+(ty+(b*u+e*v)/65536)*65582/65536)/20]),xs=points.map(q=>q[0]),ys=points.map(q=>q[1]),left=Math.min(...xs),top=Math.min(...ys);return F({x:left,y:top,width:Math.max(...xs)-left,height:Math.max(...ys)-top});
  },dispose(){if(own.delete(p)){image.close();shade.close();sounds.clear();}}});own.add(p);return p;
 }catch{image?.close();shade?.close();sounds.clear();return null;}
}
