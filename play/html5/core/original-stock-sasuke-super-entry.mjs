import {stockSteelGlow as createStockKnockoutGlow} from "./stock-steel-glow.mjs";
// Source F653–683, pre-branch only; no filtered F684 or detached huo is manufactured.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const own=new WeakSet(),base=new URL("../assets/stock-sasuke-super-entry/",import.meta.url),F=Object.freeze;
export const isOriginalSasukeSuperEntry=p=>own.has(p);
export async function loadOriginalSasukeSuperEntry({signal}={}){
 let image;const glows=new Map(),sound=new Map();
 const read=async(path,mime,max,hash)=>{const b=await readWinnerAssetBytes(new URL(path,base),mime,max,{signal});if(await winnerDigest(b)!==hash)throw Error("Sasuke S+I digest");return b;};
 try{
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",8192,"461944b1c91ae260f9214fadf36e10911d80acafc579d9126677cbd69136621b")));
  const a=m.atlas,png=await read(a.path,"image/png",65536,a.sha256);image=await createImageBitmap(new Blob([png],{type:"image/png"}));
  if(image.width!==102||image.height!==847)throw Error("Sasuke S+I size");
  for(const [id,s] of Object.entries(m.sounds)){const b=await read(s.path,"audio/wav",44+2*s.count*s.channels,s.sha256),pcm=await new OfflineAudioContext(s.channels,1,s.rate).decodeAudioData(b.buffer);if(pcm.length!==s.count||pcm.sampleRate!==s.rate||pcm.numberOfChannels!==s.channels)throw Error("Sasuke S+I PCM");sound.set(+id,pcm);}
  if(signal?.aborted)throw Error("Aborted");
  const frame=f=>own.has(pack)&&Number.isInteger(f)&&f>=653&&f<=683;
  const valid=(f,x,y,d)=>frame(f)&&[x,y].every(Number.isFinite)&&[1,-1].includes(d);
  const pack=F({draw(ctx,f,x,y,d,{steel=false}={}){if(!valid(f,x,y,d))return false;const c=m.cells[m.frames[f-653]];ctx.save();try{ctx.translate(x,y);ctx.scale(d,1);if(steel){let g=glows.get(c);if(!g){const [sx,sy,sw,sh]=c.crop;g=createStockKnockoutGlow(image,{sx,sy,sw,sh},0xffff00);glows.set(c,g);}ctx.drawImage(g,c.x-10,c.y-10);}ctx.drawImage(image,...c.crop,c.x,c.y,c.width,c.height);}finally{ctx.restore();}return true;},
   soundsAt:f=>frame(f)&&f===667?F([sound.get(62),sound.get(118)]):F([]),
   area(f,x,y,d,name){if(!valid(f,x,y,d))return null;const row=m.markers[f],v=name==="bdmn"?(f>=667?m.body:null):name==="cbs1atm"?row:null;if(!v)return null;
    const [a,b,c,e,tx,ty]=v,points=[[0,0],[1319,0],[0,810],[1319,810]].map(([u,v])=>[x+d*(-11+tx+(a*u+c*v)/65536)/20,y+(-454+(ty+(b*u+e*v)/65536)*65582/65536)/20]),xs=points.map(q=>q[0]),ys=points.map(q=>q[1]),left=Math.min(...xs),top=Math.min(...ys);return F({x:left,y:top,width:Math.max(...xs)-left,height:Math.max(...ys)-top});},
   dispose(){if(own.delete(pack)){image.close();sound.clear();}}});own.add(pack);return pack;
 }catch{image?.close();sound.clear();return null;}
}
