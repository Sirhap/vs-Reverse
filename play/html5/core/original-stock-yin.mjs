import {loadOriginalAirDashClip,isOriginalAirDashClip} from "./stock-ground-dash-fx.mjs";
import {loadOriginalNarutoAirUFloor,isOriginalNarutoAirUFloor} from "./original-naruto-air-u.mjs";
import {loadOriginalChadGuard,isOriginalChadGuard} from "./original-stock-chad-guard.mjs";
import {loadOriginalStockHeavySlashGuard,isOriginalStockHeavySlashGuard} from "./original-stock-heavy-slash-guard.mjs";
import {loadOriginalStockLightSlashGuard,isOriginalStockLightSlashGuard} from "./original-stock-light-slash-guard.mjs";
import {loadOriginalStockSuperBishaFlash,isOriginalStockSuperBishaFlash} from "./original-stock-super-bisha-flash.mjs";
import {loadOriginalStockBishaCutIn,isOriginalStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {loadOriginalKonAudio,isVerifiedOriginalKonAudio} from "./original-kon-audio.mjs";
import {loadOriginalKonEffects,isVerifiedOriginalKonEffects} from "./original-kon-effects.mjs";
import {loadOriginalStockHeavyContact,isOriginalStockHeavyContact} from "./original-stock-heavy-hit.mjs";
import {loadOriginalNarutoThrow1Contact,isOriginalNarutoThrow1Contact} from "./original-naruto-throw1.mjs";
import {loadOriginalIchigoHurtVoice,isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
// Ordinary Yin F2 #435: exact affine source cels and native mono/stereo audio.
import {loadOriginalStockLightMagicHit} from "./original-stock-light-magic-hit.mjs";
import {loadOriginalTentenType6,isOriginalTentenType6} from "./original-tenten-type6.mjs";
import {loadOriginalLaunchImpactMedia,isOriginalLaunchImpactMedia} from "./original-stock-renji-direction-media.mjs";
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const pins=Object.freeze({
 "air": "8984aff974623dcf375c4a5b25d6461636ce7940f2fec74773d324eb6fec0750",
 "dash": "0d524602749e344c55c6751c9a212ad6496a21d2bf208aabd33ef3c3ceb688b3",
 "motion": "fb3aa696159ce4ac0ea65e332c6ac825d228020cb36b30c29cdfd27df6aee1a4",
 "j1": "87531e00f8bc195b6a0cc7da9d6a18f4f46ca460d83bfb41d0601f0795a206c9",
 "reactions": "1d74b1f8bc73feeec45bd1a9b1937bce181e5adda57103042e41a73b90d5b98b",
 "chain": "4bd578e7f8bc017a09a02758585f522e2031c7c7c59e2a4885872a3fb5b9b8fb",
 "direction-j": "0a0e37f213c544500c82a4c96d36db97487040d03c1fd377c117a3cc8a231940",
 "direction-u": "b5cbdb41d5c8f496c01d3930382be6679b8959dd20dd4c53af98c8c9157554f3",
 "throws": "730b0485c170bcc6979647d7c4a2f0c52a6db41cc71e3fbbfa53db0eb33f0134",
 "neutral-bisha": "80f180d6942ade4e5e4c6b1425271239469ec4773bf15fd4f8b3e9e32da7ebae",
 "upper-bisha": "7daeae9274cd69378df3251b7105bb423e5beb310a4ddb7b1d4a7524a9460ac2",
 "super-bisha": "f729437587229df8c3b721b72673a170d7d9e42b8d6dfcae4e571fd68c9db825"
});
const own=new WeakMap();
export const loadOriginalYinAir=o=>load("air",o),isOriginalYinAir=p=>own.get(p)==="air";
export const loadOriginalYinDash=o=>load("dash",o);
export const loadOriginalYinMotion=o=>load("motion",o),loadOriginalYinFirstJ=o=>load("j1",o),loadOriginalYinReactions=o=>load("reactions",o);
const bishaGroups=Object.freeze(["neutral-bisha","upper-bisha","super-bisha"]);
export const loadOriginalYinBisha=(group,o)=>bishaGroups.includes(group)&&Object.hasOwn(pins,group)?load(group,o):Promise.resolve(null);
export const isOriginalYinBisha=(p,group)=>bishaGroups.includes(own.get(p))&&(group===undefined||own.get(p)===group);
export const loadOriginalYinThrows=o=>load("throws",o),isOriginalYinThrows=p=>own.get(p)==="throws";
export const loadOriginalYinChain=o=>load("chain",o),isOriginalYinChain=p=>own.get(p)==="chain";
export const loadOriginalYinDirection=(group,o)=>["direction-j","direction-u"].includes(group)&&Object.hasOwn(pins,group)?load(group,o):Promise.resolve(null);
export const isOriginalYinDirection=(p,group)=>["direction-j","direction-u"].includes(own.get(p))&&(group===undefined||own.get(p)===group);
export const isOriginalYinMotion=p=>own.get(p)==="motion",isOriginalYinDash=p=>own.get(p)==="dash",isOriginalYinFirstJ=p=>own.get(p)==="j1",isOriginalYinReactions=p=>own.get(p)==="reactions";
const transform=(ctx,[a,b,c,d,tx,ty])=>ctx.transform(a/65536,b/65536,c/65536,d/65536,tx/20,ty/20);
const point=([a,b,c,d,tx,ty],x,y)=>[(a*x+c*y)/65536+tx/20,(b*x+d*y)/65536+ty/20];
const valid=(x,y,face)=>Number.isFinite(x)&&Number.isFinite(y)&&[1,-1].includes(face);
async function load(group,{signal}={}){
 const url=new URL("../assets/stock-yin-"+group+"/",import.meta.url),image=new Map(),audio=new Map(),voices=new Map(),bisha=bishaGroups.includes(group);
 const bytes=async(path,type,limit,pin)=>{
   const raw=await readWinnerAssetBytes(new URL(path,url),type,limit,{signal});
   if(await winnerDigest(raw)!==pin)throw Error("Yin source pin"); return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder().decode(await bytes("manifest.json","application/json",bisha?64000:20000,pins[group])));
  if(m.schema!=="yin-"+group+"/v1"||m.actor!==435||m.source!=="6451515a84b7c1b555112bb853fafdfb6c0624d65fdd8b32c95ed1e635291607"||m.outer.join()!=="65536,0,0,65536,-11,-474")throw Error("Yin identity");
  if(group==="dash"&&m.shadow?.offset.join()!=="150,150,150")throw Error("Yin original shadow offset");
  for(const [key,info] of Object.entries({actor:m.atlas,...m.faces,...(group==="dash"?{shadow:m.shadow}:{})})){
   const b=await bytes(info.path,"image/png",bisha?1200000:100000,info.sha256),im=await createImageBitmap(new Blob([b],{type:"image/png"}));
   image.set(key,im);if(im.width!==info.width||im.height!==info.height)throw Error("Yin image dimensions");
  }
  for(const [key,info] of Object.entries({...m.audio,...m.voices})){
   const map=Object.hasOwn(m.voices,key)?voices:audio,f=map===voices?key:+key;
   const b=await bytes(info.path,"audio/wav",info.bytes,info.sha256);
   const pcm=await new OfflineAudioContext(info.channels,1,info.hz).decodeAudioData(b.buffer);
   if(pcm.numberOfChannels!==info.channels||pcm.sampleRate!==info.hz||pcm.length!==info.count)throw Error("Yin PCM dimensions");
   if(info.levels){
    const stereo=new AudioBuffer({length:pcm.length,sampleRate:info.hz,numberOfChannels:2});
    info.levels.forEach((level,c)=>{const out=stereo.getChannelData(c),raw=pcm.getChannelData(0);for(let i=0;i<out.length;i++)out[i]=raw[i]*level/32768;});
    map.set(f,stereo);
   }else if(group==="air"&&key==="48"){
    const offset=m.inPoints?.[48];if(offset!==5286||pcm.sampleRate!==44100||pcm.length!==8064||pcm.numberOfChannels!==1)throw Error("Yin air native InPoint");
    const air=new AudioBuffer({length:pcm.length-offset,numberOfChannels:1,sampleRate:pcm.sampleRate});
    air.copyToChannel(pcm.getChannelData(0).subarray(offset),0);map.set(f,air);
   }else map.set(f,pcm);
  }
  if(signal?.aborted)throw Error("cancelled");
  const row=f=>Number.isInteger(f)&&Object.hasOwn(m.rows,f)?m.rows[f]:null,tagged=group==="air"||group==="chain"||group==="throws"||group.startsWith("direction-")||bisha;
  function box(idx,f,x,y,face){
   const value=row(f)?.[idx],mark=tagged&&idx===2?value?.[1]:value;if(!image.size||!mark||!valid(x,y,face))return null;
   const corners=[[0,0],[1319/20,0],[0,810/20],[1319/20,810/20]].map(p=>point(m.outer,...point(mark,...p)));
   const xx=corners.map(p=>x+face*p[0]),yy=corners.map(p=>y+p[1]);
   return {x:Math.min(...xx),y:Math.min(...yy),width:Math.max(...xx)-Math.min(...xx),height:Math.max(...yy)-Math.min(...yy)};
  }
  const pack=Object.freeze({
   ...(tagged?{attackId:f=>row(f)?.[2]?.[0]??null,frames:Object.freeze(Object.keys(m.rows).map(Number)),cueIds:f=>Object.freeze([...(m.cues[f]??[])])}:{}),
   face:role=>image.get(role)??null,sound:f=>audio.get(f)??null,voice:key=>voices.get(({hurt1:"hurt",hurt2:"fly",hurtFly:"fly"})[key]??key)??null,
   bodyArea:(f,x,y,face)=>box(1,f,x,y,face),attackArea:(f,x,y,face)=>box(2,f,x,y,face),
   draw(ctx,f,x,y,face,childTick=0,shadow=false){
    const layers=row(f)?.[0],im=image.get(shadow?"shadow":"actor");
    if(!layers||!im||!valid(x,y,face)||!Number.isSafeInteger(childTick)||childTick<0)return false;
    ctx.save();
    try{ctx.translate(x,y);ctx.scale(face,1);transform(ctx,m.outer);
     for(const [sym,mat,alpha,phase,blend] of layers){
      const chain=m.children[sym],cell=chain[bisha?phase:childTick%chain.length];
      // Original nested #260 stops on its blank child F17.
      if(!cell&&bisha)continue;
      const [leaf,nested]=cell,[sx,sy,w,h,ox,oy]=m.cells[leaf];
      ctx.save();try{transform(ctx,mat);transform(ctx,nested);ctx.globalAlpha*=alpha/256;
       if(bisha&&blend==="screen")ctx.globalCompositeOperation="screen";
       ctx.drawImage(im,sx,sy,w,h,ox,oy,w,h);
      }finally{ctx.restore();}
     }
    }finally{ctx.restore();}
    return true;
   },
   dispose(){if(own.delete(pack)){for(const im of image.values())im.close();image.clear();audio.clear();voices.clear();}}
  });
  own.set(pack,group);return pack;
 }catch{for(const im of image.values())im.close();return null;}
}

async function loadTrainingExtras(signal){
 const [yinChain,yinType6,yinLaunch,yinDirectionJ,yinDirectionU,yinMagic,yinThrows,yinThrowFx,yinThrowHeavy,yinHurtVoice,yinNeutralBisha,yinUpperBisha,yinUltraBisha,yinSuperFlash,yinBishaCutIn,yinBishaAudio,yinBishaFx,yinGuardFx,yinAir,yinHeavyFloor,yinAirDashClip,yinIchigoGuard,yinHeavySlashGuard]=await Promise.all([loadOriginalYinChain({signal}),loadOriginalTentenType6({signal}),loadOriginalLaunchImpactMedia({signal}),loadOriginalYinDirection("direction-j",{signal}),loadOriginalYinDirection("direction-u",{signal}),loadOriginalStockLightMagicHit(),loadOriginalYinThrows({signal}),loadOriginalNarutoThrow1Contact({signal}),loadOriginalStockHeavyContact({signal}),loadOriginalIchigoHurtVoice({signal}),loadOriginalYinBisha("neutral-bisha",{signal}),loadOriginalYinBisha("upper-bisha",{signal}),loadOriginalYinBisha("super-bisha",{signal}),loadOriginalStockSuperBishaFlash({signal}),loadOriginalStockBishaCutIn({signal}),loadOriginalKonAudio({signal}),loadOriginalKonEffects({signal}),loadOriginalStockLightSlashGuard({signal}),loadOriginalYinAir({signal}),loadOriginalNarutoAirUFloor({signal}),loadOriginalAirDashClip({signal}),loadOriginalChadGuard({signal}),loadOriginalStockHeavySlashGuard({signal})]);
 const ready=isOriginalYinChain(yinChain)&&isOriginalTentenType6(yinType6)&&isOriginalLaunchImpactMedia(yinLaunch)&&isOriginalYinDirection(yinDirectionJ,"direction-j")&&isOriginalYinDirection(yinDirectionU,"direction-u")&&!!yinMagic&&isOriginalYinThrows(yinThrows)&&isOriginalNarutoThrow1Contact(yinThrowFx)&&isOriginalStockHeavyContact(yinThrowHeavy)&&isOriginalIchigoHurtVoice(yinHurtVoice)&&isOriginalYinBisha(yinNeutralBisha,"neutral-bisha")&&isOriginalYinBisha(yinUpperBisha,"upper-bisha")&&isOriginalYinBisha(yinUltraBisha,"super-bisha")&&isOriginalStockSuperBishaFlash(yinSuperFlash)&&isOriginalStockBishaCutIn(yinBishaCutIn)&&isVerifiedOriginalKonAudio(yinBishaAudio)&&isVerifiedOriginalKonEffects(yinBishaFx)&&isOriginalStockLightSlashGuard(yinGuardFx)&&isOriginalYinAir(yinAir)&&isOriginalNarutoAirUFloor(yinHeavyFloor)&&isOriginalAirDashClip(yinAirDashClip)&&isOriginalChadGuard(yinIchigoGuard)&&isOriginalStockHeavySlashGuard(yinHeavySlashGuard);
 return {ready,fields:ready?{yinChain,yinType6,yinLaunch,yinDirectionJ,yinDirectionU,yinMagic,yinThrows,yinThrowFx,yinThrowHeavy,yinHurtVoice,yinBisha:Object.freeze({"neutral-bisha":yinNeutralBisha,"upper-bisha":yinUpperBisha,"super-bisha":yinUltraBisha}),yinSuperFlash,yinBishaCutIn,yinBishaAudio,yinBishaFx,yinGuardFx,yinAir,yinHeavyFloor,yinAirDashClip,yinIchigoGuard,yinHeavySlashGuard,ichigoGuard:yinIchigoGuard.actor}:{},dispose(){for(const p of [yinChain,yinType6,yinLaunch,yinDirectionJ,yinDirectionU,yinMagic,yinThrows,yinThrowFx,yinThrowHeavy,yinHurtVoice,yinNeutralBisha,yinUpperBisha,yinUltraBisha,yinSuperFlash,yinBishaCutIn,yinBishaAudio,yinBishaFx,yinGuardFx,yinAir,yinHeavyFloor,yinAirDashClip,yinIchigoGuard,yinHeavySlashGuard])p?.dispose?.();}};
}
export const yinStageTwo=Object.freeze([1026,1074,12,loadOriginalYinMotion,loadOriginalYinFirstJ,isOriginalYinMotion,isOriginalYinFirstJ,loadOriginalYinReactions,isOriginalYinReactions,loadTrainingExtras]);
