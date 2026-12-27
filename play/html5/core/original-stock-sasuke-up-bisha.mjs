// Source F611–650, the authored art is itself horizontally reflected.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const own=new WeakSet(),base=new URL("../assets/stock-sasuke-up-bisha/",import.meta.url),F=Object.freeze;
export const isOriginalSasukeUpBisha=p=>own.has(p);
export async function loadOriginalSasukeUpBisha({signal}={}){
 let image;const sound=new Map();
 const read=async(path,mime,max,hash)=>{const b=await readWinnerAssetBytes(new URL(path,base),mime,max,{signal});if(await winnerDigest(b)!==hash)throw Error("Sasuke W+I digest");return b;};
 try{
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",8192,"5cb31f0254802f4bc8cc5d5049500fab0674d33e40fcf1825c5906f5745aaa3e")));
  const a=m.atlas,png=await read(a.path,"image/png",65536,a.sha256);image=await createImageBitmap(new Blob([png],{type:"image/png"}));
  if(image.width!==182||image.height!==1947)throw Error("Sasuke W+I size");
  for(const [id,s] of Object.entries(m.sounds)){const b=await read(s.path,"audio/wav",44+2*s.count*s.channels,s.sha256),pcm=await new OfflineAudioContext(s.channels,1,s.rate).decodeAudioData(b.buffer);if(pcm.length!==s.count||pcm.sampleRate!==s.rate||pcm.numberOfChannels!==s.channels)throw Error("Sasuke W+I PCM");sound.set(+id,pcm);}
  if(signal?.aborted)throw Error("Aborted");
  const frame=f=>own.has(pack)&&Number.isInteger(f)&&f>=611&&f<=650;
  const valid=(f,x,y,d)=>frame(f)&&[x,y].every(Number.isFinite)&&[1,-1].includes(d);
  const pack=F({draw(ctx,f,x,y,d){if(!valid(f,x,y,d))return false;const c=m.cells[m.frames[f-611]];ctx.save();try{ctx.translate(x,y);ctx.scale(d,1);ctx.translate(c.x,c.y);ctx.scale(-1,1);ctx.drawImage(image,...c.crop,0,0,c.width,c.height);}finally{ctx.restore();}return true;},
   soundAt:f=>frame(f)?sound.get(f===625?118:f===626?312:0)??null:null,
   area(f,x,y,d,name){if(!valid(f,x,y,d))return null;const row=m.markers[f],v=name==="bdmn"?(f<=612||f>=636?m.body:null):row?.[0]===name?row[1]:null;if(!v)return null;
    const [a,b,c,e,tx,ty]=v,points=[[0,0],[1319,0],[0,810],[1319,810]].map(([u,v])=>[x+d*(-11+tx+(a*u+c*v)/65536)/20,y+(-454+(ty+(b*u+e*v)/65536)*65582/65536)/20]),xs=points.map(q=>q[0]),ys=points.map(q=>q[1]),left=Math.min(...xs),top=Math.min(...ys);return F({x:left,y:top,width:Math.max(...xs)-left,height:Math.max(...ys)-top});},
   dispose(){if(own.delete(pack)){image.close();sound.clear();}}});own.add(pack);return pack;
 }catch{image?.close();sound.clear();return null;}
}
