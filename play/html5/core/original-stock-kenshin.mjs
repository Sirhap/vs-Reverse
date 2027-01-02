import {loadOriginalKenshinWankai,isOriginalKenshinWankai} from "./original-stock-kenshin-wankai.mjs";
import {loadOriginalStockSuperBishaFlash,isOriginalStockSuperBishaFlash} from "./original-stock-super-bisha-flash.mjs";
import {loadOriginalKonAudio,isVerifiedOriginalKonAudio} from "./original-kon-audio.mjs";
import {loadOriginalKonEffects,isVerifiedOriginalKonEffects} from "./original-kon-effects.mjs";
import {loadOriginalNarutoThrow1Contact,isOriginalNarutoThrow1Contact} from "./original-naruto-throw1.mjs";
import {loadOriginalStockLightMagicHit} from "./original-stock-light-magic-hit.mjs";
import {loadOriginalChadGuard,isOriginalChadGuard} from "./original-stock-chad-guard.mjs";
import {loadOriginalStockLightSlashGuard,isOriginalStockLightSlashGuard} from "./original-stock-light-slash-guard.mjs";
import {loadOriginalStockHeavySlashGuard,isOriginalStockHeavySlashGuard} from "./original-stock-heavy-slash-guard.mjs";
import {loadOriginalFireGuard,isOriginalFireGuard} from "./original-stock-fire-guard.mjs";
import {loadOriginalStockGuardBreakEffects,isOriginalStockGuardBreakEffects} from "./original-stock-guard-break-effects.mjs";
import {loadOriginalStockHeavyContact,isOriginalStockHeavyContact} from "./original-stock-heavy-hit.mjs";
import {loadOriginalTentenType6,isOriginalTentenType6} from "./original-tenten-type6.mjs";
import {loadOriginalIchigoHurtVoice,isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
import {makeStockShadowAtlas} from "./stock-ground-dash-shadow-paint.mjs";
import {loadOriginalAirDashClip,isOriginalAirDashClip} from "./stock-ground-dash-fx.mjs";
// Original ordinary Kenshin outer F2 #618; Battousai F3 #1411 is not the selectable entry.
import {loadOriginalLaunchImpactMedia,isOriginalLaunchImpactMedia} from "./original-stock-renji-direction-media.mjs";
import {loadOriginalStockFireImpact,isOriginalStockFireImpact} from "./original-stock-fire-impact.mjs";
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const pins=Object.freeze({"super-bisha":"48bf725f955fb63eb12af9bfca2b677a6875609baee5aa156539f132b6b245e0","upper-bisha":"0d0183d5e834c6f9ecb2cd9f558339e884db148b1e0e7ab4d6477c84cb2066c5",bisha:"18d4264e5e5bc9891240ecd7596df16add349ec8a8ab0094c86fd44b6f580182",throw2:"d78be0e08808555157bb103061b97e1102731456aaabc9e2c660e4bfbaeb30e4",throw1:"5858113e3a286ae1bf517ecc4dd8f971fb393d8737d50ea26974675225f1ea36","up-u":"b6146a68f88d3bc2750e2acf508624de21776cea2aa3b1d26f75d838e6adc715","down-u":"51374cd836b84c7afe36f7760a359033abbcac4b61e05faa10a4d831835ffeed","ground-u":"1cdc5bd96e3318a5f6b8711f136f414aa8a5487c1e06909462646f593400a418","up-j":"6404eab4fbd0421b891e32914a37dde14e0ebb198480af11aeb5a8a0c784440d","down-j":"8cfec457a29302c5ac31bf2a72455ca1f9485d878fd277619861e2b2922ecaae",chain:"1ce84d3fa13e8852457773f6c105ea0e3fc2d0591f97d8f4a3a45d48d74773ed",air:"971ecb478290245bc32caf05f42b9ae44d0a2df5e6bcdf79f65e854d38138b16",
 motion:"5b982a81f849541a66423e528907357d527bec8efdbd0aa6d5a1beb14219a605",
 dash:"9e78ecf371bb6cdf52fdd8f419d80afd3130291aabb71d9333d7161458004129",
 j1:"22329b50e72125ba1cd35d8334172e0d838c023b2a19fa248c82547acb0ff1c7",
 encounter:"4daf6207ddfc0a95a9023f4b890fbcc885f45afa42b6a84519f3484ef6a075ec"});
const own=new WeakMap(),F=Object.freeze;
export const KENSHIN_SOURCE=F({id:"kenshin",actor:618,outerFrame:2,speed:12,jumpPower:17,heavy:2,bgm:F({id:"kenshin",url:"assets/bgm/bleachboss.mp3",rate:1}),
 idleChildren:12,walk:F({first:10,last:20,stop:20,footsteps:F([]),shadow:F([255,50,-255])}),
 jump:F({windup:43,launch:48,midair:53,fall:58,land:63,idle:68}),dash:F({start:27,dust:28,launch:29,brake:32,idle:38,multiplier:4.5,shadow:null}),
 opening:F({start:932,idle:993,shine:936}),hurt:F({guard:828,guardRecover:837,first:845,fly:858,flyChildren:8,land:863,bounce:873,down:882,getup:891,idle:897}),
 breakfall:F({start:912,idle:923}),win:F({start:1012,stop:1036}),lose:F({start:1042,stop:1062})});
const transform=(ctx,[a,b,c,d,x,y])=>ctx.transform(a/65536,b/65536,c/65536,d/65536,x/20,y/20);
const point=([a,b,c,d,x,y],u,v)=>[(a*u+c*v)/65536+x/20,(b*u+d*v)/65536+y/20];
const valid=(x,y,d)=>Number.isFinite(x)&&Number.isFinite(y)&&[1,-1].includes(d);
// SWF SoundInfo positions are integer 44.1kHz ticks, even for an
// 11.025kHz MP3. Render stereo gain envelopes on that exact timeline.
async function soundInfoEnvelope(pcm,p){
 const total=pcm.length*44100/pcm.sampleRate,start=p.in44??0,end=p.out44??total,points=p.envelopePoints;
 if(!Number.isInteger(start)||!Number.isInteger(end)||start<0||start>=end||end>total||!Array.isArray(points)||!points.length||points[0][0]!==0||
   points.some((q,i)=>q.length!==3||!q.every(Number.isInteger)||q[0]<0||q[0]>total||i&&q[0]<=points[i-1][0]||q.slice(1).some(v=>v<0||v>32768)))throw Error("Kenshin SoundInfo envelope");
 const ctx=new OfflineAudioContext(2,end-start,44100),src=ctx.createBufferSource(),split=ctx.createChannelSplitter(pcm.numberOfChannels),merge=ctx.createChannelMerger(2);
 src.buffer=pcm;src.connect(split);merge.connect(ctx.destination);
 for(let ch=0;ch<2;ch++){
  const gain=ctx.createGain(),v=ch+1;
  let before=points[0],after=points.find(q=>q[0]>start);
  for(const q of points){if(q[0]<=start)before=q;else break;}
  const atStart=after?before[v]+(after[v]-before[v])*(start-before[0])/(after[0]-before[0]):before[v];
  gain.gain.setValueAtTime(atStart/32768,0);
  for(const q of points)if(q[0]>start)gain.gain.linearRampToValueAtTime(q[v]/32768,(q[0]-start)/44100);
  split.connect(gain,pcm.numberOfChannels===1?0:ch);gain.connect(merge,0,ch);
 }
 src.start(0,start/44100);return ctx.startRendering();
}
async function load(group,{signal}={}){
 const dir=new URL("../assets/stock-kenshin-"+group+"/",import.meta.url),images=new Map(),sounds=new Map();
 const close=()=>{for(const i of images.values())i.close?.();images.clear();sounds.clear();};
 const bytes=async(path,type,max,pin)=>{
  const raw=await readWinnerAssetBytes(new URL(path,dir),type,max,{signal});
  if(await winnerDigest(raw)!==pin)throw Error("Kenshin source digest");return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",32768,pins[group])));
  if(m.schema!=="kenshin-"+group+"/v1"||m.actor!==618||m.source!=="2dbcc860bc70c17b208eb560abbc0de9d83c2cff954e9110e592d1e87ef4a899"||
   m.outer.join()!=="65536,0,0,65582,-10,-469")throw Error("Wrong Kenshin form");
  for(const [key,p] of Object.entries({actor:m.atlas,...m.faces})){
   const im=await createImageBitmap(new Blob([await bytes(p.path,"image/png",group==="super-bisha"?256217:131072,p.sha256)],{type:"image/png"}));images.set(key,im);
   if(im.width!==p.width||im.height!==p.height)throw Error("Kenshin dimensions");
  }
  if(group==="down-j"||group==="up-u"||group==="bisha")images.set("shadow",await createImageBitmap(makeStockShadowAtlas(images.get("actor"),[255,50,-255],{allowPartialAlpha:true})));
  if(group==="motion"){
   // The walk F10 callback uses ShadowEffectView RGB offsets (+255,+50,-255) to the
   // original actor's bitmap; its transparency and source cels remain intact.
   const actor=images.get("actor"),canvas=new OffscreenCanvas(actor.width,actor.height),c=canvas.getContext("2d",{willReadFrequently:true});
   c.drawImage(actor,0,0);const pixels=c.getImageData(0,0,actor.width,actor.height),v=pixels.data;
   for(let i=0;i<v.length;i+=4){v[i]=Math.min(255,v[i]+255);v[i+1]=Math.min(255,v[i+1]+50);v[i+2]=Math.max(0,v[i+2]-255);}
   c.putImageData(pixels,0,0);images.set("shadow",await createImageBitmap(canvas));
  }
  for(const [f,p] of Object.entries(m.audio)){
   const raw=await bytes(p.path,"audio/wav",44+2*p.channels*p.count,p.sha256);
   const pcm=await new OfflineAudioContext(p.channels,1,p.hz).decodeAudioData(raw.buffer);
   if(pcm.sampleRate!==p.hz||pcm.numberOfChannels!==p.channels||pcm.length!==p.count)throw Error("Kenshin original PCM");
   const key=f.includes("-")?f:Number(f);
   if(p.envelopePoints){sounds.set(key,await soundInfoEnvelope(pcm,p));}
   else if(p.envelope){
    const b=new AudioBuffer({numberOfChannels:2,sampleRate:p.hz,length:p.out44===undefined?p.count:p.out44*p.hz/44100});
    p.envelope.forEach((level,i)=>{const out=b.getChannelData(i),data=pcm.getChannelData(0);for(let n=0;n<out.length;n++)out[n]=data[n]*level/32768;});sounds.set(key,b);
   }else if(p.in44!==undefined||p.out44!==undefined){
    const first=(p.in44??0)*p.hz/44100,last=p.out44===undefined?p.count:p.out44*p.hz/44100;
    if(!Number.isInteger(first)||!Number.isInteger(last)||first>=last||last>p.count)throw Error("Kenshin SoundInfo");
    const loops=p.loopCount??1;
    if(!Number.isInteger(loops)||loops<1||loops>64)throw Error("Kenshin SoundInfo loop count");
    const size=last-first,b=new AudioBuffer({numberOfChannels:p.channels,sampleRate:p.hz,length:size*loops});
    for(let ch=0;ch<p.channels;ch++)for(let n=0;n<loops;n++)b.copyToChannel(pcm.getChannelData(ch).subarray(first,last),ch,n*size);
    sounds.set(key,b);
   }else sounds.set(key,pcm);
  }
  signal?.throwIfAborted();
  const row=f=>own.has(pack)&&Number.isInteger(f)?m.rows[f]??null:null;
  function box(i,f,x,y,d){
   const mark=row(f)?.[i];if(!mark||!valid(x,y,d))return null;
   const corners=[[0,0],[1319/20,0],[0,810/20],[1319/20,810/20]].map(p=>point(m.outer,...point(mark,...p)));
   const xx=corners.map(p=>x+d*p[0]),yy=corners.map(p=>y+p[1]);
   return {x:Math.min(...xx),y:Math.min(...yy),width:Math.max(...xx)-Math.min(...xx),height:Math.max(...yy)-Math.min(...yy)};
  }
  const pack=F({face:r=>own.has(pack)&&Object.hasOwn(m.faces,r)?images.get(r)??null:null,sound:f=>own.has(pack)&&Number.isInteger(f)?sounds.get(f)??null:null,
   sounds:f=>own.has(pack)&&Number.isInteger(f)?(f===937?[sounds.get("937-57"),sounds.get("937-572")].filter(Boolean):f===316?[sounds.get("316-262"),sounds.get("316-263")].filter(Boolean):f===386?[sounds.get("386-318"),sounds.get("386-39")].filter(Boolean):f===542?[sounds.get("542-147"),sounds.get("542-184")].filter(Boolean):f===776?[sounds.get("776-237"),sounds.get("776-154")].filter(Boolean):[sounds.get(f)].filter(Boolean)):[],
   voice(role,{busy=false,rate=1,random=Math.random}={}){
    if(!own.has(pack)||!m.voiceRoles||busy||!Object.hasOwn(m.voiceRoles,role)||!Number.isFinite(rate)||rate<0||rate>1||typeof random!=="function")return null;
    const chance=random(),choices=m.voiceRoles[role];if(!Number.isFinite(chance)||chance<0||chance>=1||chance>rate)return null;
    const pick=choices.length===1?0:random();return Number.isFinite(pick)&&pick>=0&&pick<1?sounds.get(choices[Math.floor(pick*choices.length)])??null:null;
   },
   bodyArea:(f,x,y,d)=>box(1,f,x,y,d),attackArea:(f,x,y,d)=>box(2,f,x,y,d),checkerArea:(f,x,y,d)=>box(3,f,x,y,d),
   draw(ctx,f,x,y,d,childTick=0,shadow=false){
    if(shadow==="ghost"&&group==="motion"&&own.has(pack)&&!images.has("ghost"))
      images.set("ghost",makeStockShadowAtlas(images.get("actor"),[0,0,255],{allowPartialAlpha:true}));
    const layers=row(f)?.[0],image=images.get(shadow==="ghost"?"ghost":shadow?"shadow":"actor");if(!layers||!image||!valid(x,y,d)||!Number.isSafeInteger(childTick)||childTick<0)return false;
    ctx.save();try{ctx.translate(x,y);ctx.scale(d,1);transform(ctx,m.outer);
     for(const [sym,mat,alpha=1] of layers){
      const tick=childTick;
      const bank=m.children[sym],index=sym===569?Math.max(0,f-936):sym===615?Math.max(0,f-1012):group==="bisha"&&sym===408?Math.max(0,f-542):group==="bisha"&&sym===417?Math.min(6,tick):tick,cell=bank[index%bank.length];
      if(!cell)continue;const [leaf,child]=cell,[sx,sy,w,h,l,t]=m.cells[leaf];
      ctx.save();try{if(m.blends?.[sym])ctx.globalCompositeOperation=m.blends[sym];ctx.globalAlpha*=alpha;transform(ctx,mat);transform(ctx,child);ctx.drawImage(image,sx,sy,w,h,l,t,w,h);}finally{ctx.restore();}
     }
    }finally{ctx.restore();}return true;
   },dispose(){if(own.delete(pack))close();}
  });own.set(pack,group);return pack;
 }catch{close();return null;}
}
export const loadOriginalKenshinMotion=o=>load("motion",o),isOriginalKenshinMotion=p=>own.get(p)==="motion";
export const loadOriginalKenshinDash=o=>load("dash",o),isOriginalKenshinDash=p=>own.get(p)==="dash";
export const loadOriginalKenshinFirstJ=o=>load("j1",o),isOriginalKenshinFirstJ=p=>own.get(p)==="j1";
export const loadOriginalKenshinEncounter=o=>load("encounter",o),isOriginalKenshinEncounter=p=>own.get(p)==="encounter";
export const loadOriginalKenshinChain=o=>load("chain",o),isOriginalKenshinChain=p=>own.get(p)==="chain";
export const loadOriginalKenshinDownJ=o=>load("down-j",o),isOriginalKenshinDownJ=p=>own.get(p)==="down-j";
export const loadOriginalKenshinDownU=o=>load("down-u",o),isOriginalKenshinDownU=p=>own.get(p)==="down-u";
export const loadOriginalKenshinGroundU=o=>load("ground-u",o),isOriginalKenshinGroundU=p=>own.get(p)==="ground-u";
export const loadOriginalKenshinUpJ=o=>load("up-j",o),isOriginalKenshinUpJ=p=>own.get(p)==="up-j";
// All effects and the defending #642 actor are already signed shared assets.
// The common Chad-named loader contains only the Ichigo target and shared
// defense effects; it does not supply Chad's actor or move simulation.
export function isOriginalKenshinGuardMedia(e){
 return isOriginalChadGuard(e?.fist)&&isOriginalStockLightSlashGuard(e?.slash)&&isOriginalStockHeavySlashGuard(e?.heavySlash)&&
  isOriginalFireGuard(e?.fire)&&isOriginalStockGuardBreakEffects(e?.breakDef)&&isOriginalStockHeavyContact(e?.impact);
}
async function loadKenshinGuardMedia(signal){
 const [fist,slash,heavySlash,fire,breakDef,impact]=await Promise.all([
 loadOriginalChadGuard({signal}),loadOriginalStockLightSlashGuard({signal}),loadOriginalStockHeavySlashGuard({signal}),
 loadOriginalFireGuard({signal}),loadOriginalStockGuardBreakEffects({signal}),loadOriginalStockHeavyContact({signal})]);
 const p={fist,slash,heavySlash,fire,breakDef,impact,dispose(){for(const q of [fist,slash,heavySlash,fire,breakDef,impact])q?.dispose();}};
 if(!isOriginalKenshinGuardMedia(p)){p.dispose();return null;}return F(p);
}
export const loadOriginalKenshinSuperBisha=o=>load("super-bisha",o),isOriginalKenshinSuperBisha=p=>own.get(p)==="super-bisha";
export const loadOriginalKenshinUpperBisha=o=>load("upper-bisha",o),isOriginalKenshinUpperBisha=p=>own.get(p)==="upper-bisha";
export const loadOriginalKenshinNeutralBisha=o=>load("bisha",o),isOriginalKenshinNeutralBisha=p=>own.get(p)==="bisha";
export const loadOriginalKenshinThrow2=o=>load("throw2",o),isOriginalKenshinThrow2=p=>own.get(p)==="throw2";
export const loadOriginalKenshinThrow1=o=>load("throw1",o),isOriginalKenshinThrow1=p=>own.get(p)==="throw1";
export const loadOriginalKenshinUpU=o=>load("up-u",o),isOriginalKenshinUpU=p=>own.get(p)==="up-u";
export const isOriginalKenshinAir=p=>own.get(p)==="air";
export async function loadKenshinTrainingExtras(signal){
 const [kenshinWankai,kenshinSuperBisha,kenshinSuperFlash,kenshinUpperBisha,kenshinBisha,kenshinBishaAudio,kenshinBishaFx,kenshinThrow2,kenshinThrow1,kenshinCatchFx,kenshinAir,kenshinLaunch,kenshinFire,kenshinAirDashClip,kenshinChain,kenshinType6,kenshinHurtVoice,kenshinDownJ,kenshinUpJ,kenshinGuard,kenshinGroundU,kenshinMagic,kenshinDownU,kenshinUpU]=await Promise.all([
  loadOriginalKenshinWankai({signal}),loadOriginalKenshinSuperBisha({signal}),loadOriginalStockSuperBishaFlash({signal}),loadOriginalKenshinUpperBisha({signal}),loadOriginalKenshinNeutralBisha({signal}),loadOriginalKonAudio({signal}),loadOriginalKonEffects({signal}),loadOriginalKenshinThrow2({signal}),loadOriginalKenshinThrow1({signal}),loadOriginalNarutoThrow1Contact({signal}),load("air",{signal}),loadOriginalLaunchImpactMedia({signal}),loadOriginalStockFireImpact({signal}),loadOriginalAirDashClip({signal}),loadOriginalKenshinChain({signal}),loadOriginalTentenType6({signal}),loadOriginalIchigoHurtVoice({signal}),loadOriginalKenshinDownJ({signal}),loadOriginalKenshinUpJ({signal}),loadKenshinGuardMedia(signal),loadOriginalKenshinGroundU({signal}),loadOriginalStockLightMagicHit(),loadOriginalKenshinDownU({signal}),loadOriginalKenshinUpU({signal})]);
 return {ready:isOriginalKenshinWankai(kenshinWankai)&&isOriginalKenshinSuperBisha(kenshinSuperBisha)&&isOriginalStockSuperBishaFlash(kenshinSuperFlash)&&isOriginalKenshinUpperBisha(kenshinUpperBisha)&&isOriginalKenshinNeutralBisha(kenshinBisha)&&isVerifiedOriginalKonAudio(kenshinBishaAudio)&&isVerifiedOriginalKonEffects(kenshinBishaFx)&&isOriginalKenshinThrow2(kenshinThrow2)&&isOriginalKenshinThrow1(kenshinThrow1)&&isOriginalNarutoThrow1Contact(kenshinCatchFx)&&isOriginalKenshinUpU(kenshinUpU)&&isOriginalKenshinDownU(kenshinDownU)&&isOriginalKenshinGroundU(kenshinGroundU)&&!!kenshinMagic&&isOriginalKenshinUpJ(kenshinUpJ)&&isOriginalKenshinGuardMedia(kenshinGuard)&&isOriginalKenshinDownJ(kenshinDownJ)&&isOriginalTentenType6(kenshinType6)&&isOriginalIchigoHurtVoice(kenshinHurtVoice)&&isOriginalKenshinChain(kenshinChain)&&isOriginalAirDashClip(kenshinAirDashClip)&&isOriginalKenshinAir(kenshinAir)&&isOriginalLaunchImpactMedia(kenshinLaunch)&&isOriginalStockFireImpact(kenshinFire),
  fields:{kenshinWankai,kenshinSuperBisha,kenshinSuperFlash,kenshinUpperBisha,kenshinBisha,kenshinBishaAudio,kenshinBishaFx,kenshinThrow2,kenshinThrow1,kenshinCatchFx,kenshinAir,kenshinLaunch,kenshinFire,kenshinAirDashClip,kenshinChain,kenshinType6,kenshinHurtVoice,kenshinDownJ,kenshinUpJ,kenshinGuard,kenshinGroundU,kenshinMagic,kenshinDownU,kenshinUpU,ichigoGuard:kenshinGuard?.fist.actor},dispose(){kenshinWankai?.dispose();kenshinSuperBisha?.dispose();kenshinSuperFlash?.dispose();kenshinUpperBisha?.dispose();kenshinBisha?.dispose();kenshinBishaAudio?.dispose?.();kenshinBishaFx?.dispose?.();kenshinThrow2?.dispose();kenshinThrow1?.dispose();kenshinCatchFx?.dispose();kenshinUpU?.dispose();kenshinDownU?.dispose();kenshinGroundU?.dispose();kenshinMagic?.dispose();kenshinUpJ?.dispose();kenshinGuard?.dispose();kenshinDownJ?.dispose();kenshinType6?.dispose();kenshinHurtVoice?.dispose();kenshinChain?.dispose();kenshinAir?.dispose();kenshinLaunch?.dispose();kenshinFire?.dispose();kenshinAirDashClip?.dispose();}};
}
