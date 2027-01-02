import {makeStockShadowAtlas} from "./stock-ground-dash-shadow-paint.mjs";
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-sakura-skill2/",import.meta.url),live=new WeakSet();
export const SAKURA_SKILL2_PIN="d4ade538ec400698a81073c16db46c0e8bdc134397a0bdc2614aff15ff320f79";
const pngPin="7093d1cfe9ecebfba24426de29e798fb058662fcce63dae2c536ddc69b9ee06c";
export const isOriginalStockSakuraSkill2=p=>live.has(p);
export async function loadOriginalStockSakuraSkill2({signal}={}){
 let image=null,shadow=null;try{
  const read=async(file,mime,bytes,pin)=>{const b=await readWinnerAssetBytes(new URL(file,base),mime,bytes,{signal});if(b.length!==bytes||await winnerDigest(b)!==pin)throw Error("Sakura skill2 source");return b;};
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await read("manifest.json","application/json",9558,SAKURA_SKILL2_PIN)));
  if(m.actor!==629||m.schema!=="bvn33-sakura-skill2/v1"||m.cells.length!==38||m.image.sha256!==pngPin)throw Error("Sakura skill2 layout");
  const png=await read("skill2.png","image/png",11191,pngPin);image=await createImageBitmap(new Blob([png],{type:"image/png"}));
  if(signal?.aborted||image.width!==161||image.height!==1471)throw Error("Sakura skill2 atlas");
  shadow=makeStockShadowAtlas(image,[150,0,150],{allowPartialAlpha:true});
  const audio={};
  for(const [id,s] of Object.entries(m.sounds)){
   const raw=await read(s.path,"audio/wav",s.bytes,s.sha256);
   const b=await new OfflineAudioContext(s.channels,1,s.rate).decodeAudioData(raw.buffer);
   if(b.numberOfChannels!==s.channels||b.sampleRate!==s.rate||b.length!==s.frames)throw Error("Sakura skill2 PCM");
   audio[id]=b;
  }
  if(signal?.aborted)throw Error("Sakura skill2 aborted");
  const cell=f=>Number.isInteger(f)&&f>=309&&f<347?m.cells[f-309]:null;
  const pack=Object.freeze({draw(ctx,{frame,x,y,facing,shadowed=false}){const r=cell(frame);if(!live.has(pack)||!r||![x,y].every(Number.isFinite)||![1,-1].includes(facing))return false;ctx.save();try{ctx.translate(x,y);ctx.scale(facing,1);ctx.drawImage(shadowed?shadow:image,...r.src,...r.dest);}finally{ctx.restore();}return true;},
   body({frame,x,y,facing}){if(!live.has(pack)||!cell(frame)?.body||![x,y].every(Number.isFinite)||![1,-1].includes(facing))return null;const [l,t,w,h]=m.body;return {left:x+(facing===1?l:-l-w),top:y+t,right:x+(facing===1?l+w:-l),bottom:y+t+h};},
   audio:Object.freeze(audio),dispose(){if(live.delete(pack)){image?.close();shadow.width=0;shadow.height=0;}image=null;}});
  live.add(pack);return pack;
 }catch{image?.close();if(shadow){shadow.width=0;shadow.height=0;}return null;}
}
