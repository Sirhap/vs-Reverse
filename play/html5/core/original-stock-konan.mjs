import {loadOriginalStockSuperBishaFlash,isOriginalStockSuperBishaFlash} from "./original-stock-super-bisha-flash.mjs";
import {makeStockShadowAtlas} from "./stock-ground-dash-shadow-paint.mjs";
import {loadOriginalNarutoGuardPack,isVerifiedOriginalNarutoGuardPack} from "./original-naruto-guard-pack.mjs";
import {loadOriginalNarutoThrow1Contact,isOriginalNarutoThrow1Contact} from "./original-naruto-throw1.mjs";
import {loadOriginalStockFireImpact,isOriginalStockFireImpact} from "./original-stock-fire-impact.mjs";
import {loadOriginalStockGuardBreakEffects,isOriginalStockGuardBreakEffects} from "./original-stock-guard-break-effects.mjs";
import {loadOriginalStockLightMagicHit} from "./original-stock-light-magic-hit.mjs";
import {loadOriginalIchigoZhao3Hurt,isVerifiedOriginalIchigoZhao3Hurt} from "./original-ichigo-zhao3-hurt.mjs";
import {loadOriginalGroundKoArt,isVerifiedOriginalGroundKoArt} from "./original-ground-ko-art.mjs";
import {loadOriginalTentenType6,isOriginalTentenType6} from "./original-tenten-type6.mjs";
import {loadOriginalIchigoHurtVoice,isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
// Original Konan F2 #561, layered paper animation and actual terminal absence.
import {loadOriginalKonAudio,isVerifiedOriginalKonAudio} from "./original-kon-audio.mjs";
import {loadOriginalStockBishaCutIn,isOriginalStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const root=new URL("../assets/",import.meta.url),owned=new WeakMap(),pins=Object.freeze({
 "super-bisha":"cb19957f84bc77dc49fdc6c97e6a2abb26ecd1e4d283a73d9a22624007fa6117",
 "air-bisha":"06d0fa2c140d14cda838dfc02f3fbea8ff636d62d163c5c266d32d4c976e2688",
 "up-bisha":"be8eb8be95634093a8fc99c14b401d9552a3ddf4cd2a48f90162748b41e48373",
 "air-u":"e994dccf40da1f7b86065be87d50d12cb43ab6eda13f730692d0b4fca8c75d44",
 bisha:"01a7c24869fae47a9cca720ae605bdb886919c76ea08608e766c24b26acdfdd8",
 throws:"7707b8ae0b9748e5d1c1f2fb8f0c5ce042b5a9193afd2296860f0473249bc294",
 "air-j":"861b5abaafb619ee03dbd359b72b5daf9cf4540a3e8f3e4d87448678c61a96cb",
 motion:"98c879c060570f8bc2223495c9cd3abeebca8bbd8118ffaf579bf7ab7217e938",
 dash:"0703b03ea2571e1f179c364e9cb3d9fd972a664030562b17412d1cc7c53372c0",
 "down-follow":"e382886d388dd97487f4718f072c592f2249ed7125d1f806acf168ca38804dea",
 "down-u":"0b7482bc838c708a183918da045c3845a0dbda310b4de79fbe8fc21ca65beb8e",
 "up-u":"58d29c14ae54e5f3ea3a3bb8b93333304f483144b7bc525110fcc002131cbb5b",
 "ground-u":"3599b6c31108c15e1f042d4030fd63ce98c1fcc3ce9534f5d0b7f42322ff7327",
 "up-j":"e9d3db3fbee77236f2546849993200bf09726dbcb30e8ad4e39ca85e401b2a4c",
 "down-j":"42b8dd58b75cc1ea6de058236f73e44207f99d31d5b20b1295161b2c3aa9ccdd",
 j3:"fd516b18716fa795fd36117d291997a4769f741ddbb9855bfd348da051798bc2",
 j2:"0e727ca7aed7761504e131894aeea53655ab2e7b78967d64672a444b395c914c",
 j1:"9500e68787bf0faa09248ea82d4cd3d53f55a62385aacb68e9d5eee6fd08f142",
 encounter:"7ba78d5128cee86f98d8052263f3a4dd626bda2ca51cf51cbdda40d2fd61a792",
});
const source="93c7551e3250e96333417a4916ab6c5fcbe635cc75af118e19ce429c7c7dc468";
const deepFreeze=v=>{if(v&&typeof v==="object"){for(const child of Object.values(v))deepFreeze(child);Object.freeze(v);}return v;};
async function load(group,{signal,firstJ,thirdJ}={}){
 if(signal?.aborted||root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||
    !globalThis.createImageBitmap||!globalThis.OfflineAudioContext)return null;
 const dir="stock-konan-"+group+"/",images=new Map(),sounds=new Map();
 const close=()=>{for(const i of images.values())i.close?.();images.clear();sounds.clear();};
 async function bytes(path,mime,hash,max=300000){
  const b=await readWinnerAssetBytes(new URL(dir+path,root),mime,max,{signal});
  if(await winnerDigest(b)!==hash)throw Error("Konan digest");return b;
 }
 try{
  const m=deepFreeze(JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",pins[group],64000))));
  if(m.schema!=="konan-"+group+"/v1"||m.actor!==561||m.source!==source)throw Error("wrong original Konan form");
  for(const [key,p] of Object.entries({actor:m.atlas,...(m.attacker?{attacker:m.attacker.atlas}:{}),...m.faces})){
   const i=await createImageBitmap(new Blob([await bytes(p.path,"image/png",p.sha256)],{type:"image/png"}));
   images.set(key,i);if(i.width!==p.width||i.height!==p.height)throw Error("source dimensions");
  }
  for(const [f,p] of Object.entries(m.audio)){
   if(group==="j2"||group==="down-follow"){
    // The pinned F191 manifest aliases the same DefineSound #113 as F163.
    // Share its verified decoded buffer, not a second fetch/decode.
    if(!isOriginalKonanFirstJ(firstJ)||!firstJ.sound(163))throw Error("missing original J1 cue");
    sounds.set(+f,firstJ.sound(163));continue;
   }
   if((group==="down-j"||group==="ground-u"&&+f===398||group==="down-u"&&+f===444||group==="up-u"&&+f===500||group==="air-u"&&+f===124)&&isOriginalKonanThirdJ(thirdJ)){
    const cue=thirdJ.sound([124,270,444,500].includes(+f)?227:231);
    if(!cue)throw Error("missing original shared Konan cue");
    sounds.set(+f,cue);continue;
   }
   const data=await bytes(p.path,"audio/wav",p.sha256,44+p.count*2),
    raw=await new OfflineAudioContext(1,1,p.hz).decodeAudioData(data.buffer);
   if(raw.numberOfChannels!==1||raw.sampleRate!==p.hz||raw.length!==p.count)throw Error("source sound");
   const key=Number.isInteger(+f)?+f:f;
   if(p.envelope){
    // Original F1012 StartSound has one sample-position-zero point
    // with independent authored L/R gains. Retain both channels.
    const stereo=new AudioBuffer({numberOfChannels:2,sampleRate:p.hz,length:p.count}),input=raw.getChannelData(0);
    for(let chan=0;chan<2;chan++){
     const dest=stereo.getChannelData(chan),gain=p.envelope[chan]/32768;
     for(let n=0;n<dest.length;n++)dest[n]=input[n]*gain;
    }sounds.set(key,stereo);
   }else sounds.set(key,raw);
  }
  signal?.throwIfAborted();
  const [oa,,,od,ox,oy]=m.outer,valid=(x,y,facing)=>[x,y].every(Number.isFinite)&&[1,-1].includes(facing);
  const row=f=>owned.has(pack)&&Number.isInteger(f)?m.rows[f]??null:null;
  const box=(b,x,y,facing)=>{
   if(!b||!valid(x,y,facing))return null;
   const left=(ox+oa*b[4]/65536)/20,top=(oy+od*b[5]/65536)/20,
    width=oa*b[0]*1319/(65536**2*20),height=od*b[3]*810/(65536**2*20);
   return {x:x+(facing===1?left:-left-width),y:y+top,width,height};
  };
  const pack=Object.freeze({row,face:r=>owned.has(pack)&&Object.hasOwn(m.faces,r)?images.get(r)??null:null,
   sound:f=>owned.has(pack)?sounds.get(f)??null:null,
   voice:role=>owned.has(pack)&&["hurt","hurtFly","die"].includes(role)?sounds.get("voice")??null:null,
   bodyArea:(f,x,y,d)=>box(row(f)?.body,x,y,d),attackArea:(f,x,y,d)=>box(row(f)?.hit,x,y,d),
   attackAreas:(f,x,y,d)=>(row(f)?.hits??[]).map(([id,m])=>({id,area:box(m,x,y,d)})).filter(r=>r.area),
   attacker:()=>owned.has(pack)&&m.attacker?m.attacker:null,
   attackerArea(f,x,y,d){
    const a=owned.has(pack)&&m.attacker,b=a&&a.rows[f]?.hit;if(!b||!valid(x,y,d))return null;
    const [l,r,t,bot]=a.markerBounds,left=(b[4]+l*b[0]/65536)/20,top=(b[5]+t*b[3]/65536)/20,width=(r-l)*b[0]/65536/20,height=(bot-t)*b[3]/65536/20;
    return {x:x+(d===1?left:-left-width),y:y+top,width,height};
   },
   drawAttacker(ctx,f,x,y,d){
    const a=owned.has(pack)&&m.attacker,r=a?.rows[f],image=images.get("attacker");if(!r||!image||!valid(x,y,d)||f>=a.removeFrame)return false;
    // The exported #282 loses its root parent scale after addAttacker reparenting;
    // the local source matrices and baked RGB transforms are now world-local.
    // BaseGameSprite.direct resets X to ±1, but leaves the authored Y scale of #342.
    // FighterAttacker.getCurrentRect uses the unscaled local bounds separately.
    ctx.save();try{ctx.translate(x,y);ctx.scale(d,[342,397].includes(a.symbol)?a.rootPlacement[3]/65536:1);
     for(const [depth,key,...m] of r.paint){const [cx,cy,w,h,l,t]=a.cells[key];ctx.save();try{
      if(a.symbol===397){const [sx,skew0,skew1,sy,dx,dy,alpha]=m;ctx.transform(sx,skew0,skew1,sy,dx,dy);ctx.globalAlpha*=alpha;}
      else {const [sx,sy,dx,dy,alpha]=m;ctx.translate(dx,dy);ctx.scale(sx,sy);ctx.globalAlpha*=alpha;}
      ctx.drawImage(image,cx,cy,w,h,l,t,w,h);}finally{ctx.restore();}}
    }finally{ctx.restore();}return true;
   },
   draw(ctx,f,x,y,d,childTick=0,shadow=null){
    if(shadow==="ghost"&&group==="motion"&&owned.has(pack)&&!images.has("ghost"))
      images.set("ghost",makeStockShadowAtlas(images.get("actor"),[0,0,255],{allowPartialAlpha:true}));
    const r=row(f),image=images.get(shadow==="ghost"?"ghost":"actor");if(!r||!image||!valid(x,y,d)||!Number.isSafeInteger(childTick)||childTick<0)return false;
    ctx.save();try{
     ctx.translate(x,y);ctx.scale(d,1);ctx.translate(ox/20,oy/20);ctx.scale(oa/65536,od/65536);
     for(const [,id,...matrix] of r.paint){
      const bank=m.children[id],layers=bank?bank[childTick%bank.length]:[[1,id]];
      ctx.save();try{
       if(m.rootAffine){const [a,b,c,d,tx,ty,alpha,blend]=matrix;ctx.transform(a,b,c,d,tx,ty);ctx.globalAlpha*=alpha;ctx.globalCompositeOperation=blend;}
       else{const [sx,sy,dx,dy,alpha]=matrix;ctx.translate(dx,dy);ctx.scale(sx,sy);ctx.globalAlpha*=alpha;}
       // Root paper layers retain their source scale/position/alpha.
       // The selected #15 child cells retain identity local transforms.
       for(const [,leaf] of layers){
        const cell=m.cells[leaf];if(!cell)throw Error("source leaf missing");
        const [cx,cy,w,h,l,t]=cell;ctx.drawImage(image,cx,cy,w,h,l,t,w,h);
       }
      }finally{ctx.restore();}
     }
    }finally{ctx.restore();}
    return true;
   },
   dispose(){if(owned.delete(pack))close();}
  });owned.set(pack,group);return pack;
 }catch{close();return null;}
}
export const loadOriginalKonanMotion=o=>load("motion",o),isOriginalKonanMotion=p=>owned.get(p)==="motion";
export const loadOriginalKonanFirstJ=o=>load("j1",o),isOriginalKonanFirstJ=p=>owned.get(p)==="j1";
export const loadOriginalKonanEncounter=o=>load("encounter",o),isOriginalKonanEncounter=p=>owned.get(p)==="encounter";
export const loadOriginalKonanDash=o=>load("dash",o),isOriginalKonanDash=p=>owned.get(p)==="dash";
export const isOriginalKonanSecondJ=p=>owned.get(p)==="j2";
export const isOriginalKonanThirdJ=p=>owned.get(p)==="j3";
export const isOriginalKonanDownJ=p=>owned.get(p)==="down-j";
export const isOriginalKonanDownFollow=p=>owned.get(p)==="down-follow";
export const isOriginalKonanUpJ=p=>owned.get(p)==="up-j";
export const isOriginalKonanGroundU=p=>owned.get(p)==="ground-u";
export const isOriginalKonanDownU=p=>owned.get(p)==="down-u";
export const isOriginalKonanUpU=p=>owned.get(p)==="up-u";
export const isOriginalKonanBisha=p=>owned.get(p)==="bisha";
export const isOriginalKonanUpperBisha=p=>owned.get(p)==="up-bisha";
export const isOriginalKonanAirBisha=p=>owned.get(p)==="air-bisha";
export const isOriginalKonanSuperBisha=p=>owned.get(p)==="super-bisha";
export const isOriginalKonanThrows=p=>owned.get(p)==="throws";
export const loadOriginalKonanAirJ=o=>load("air-j",o),isOriginalKonanAirJ=p=>owned.get(p)==="air-j";
export const loadOriginalKonanAirU=o=>load("air-u",o),isOriginalKonanAirU=p=>owned.get(p)==="air-u";
export async function loadKonanTrainingExtras(signal,firstJ){
 const [konanJ2,konanBisha,konanBishaAudio,konanCutIn,konanUpperBisha,konanAirBisha,konanSuperBisha,konanSuperFlash]=await Promise.all([
  load("j2",{signal,firstJ}),load("bisha",{signal}),loadOriginalKonAudio(),loadOriginalStockBishaCutIn({signal}),load("up-bisha",{signal}),load("air-bisha",{signal}),load("super-bisha",{signal}),loadOriginalStockSuperBishaFlash({signal})]);
 // A missing derivative must not disable verified motion / the original first attack.
 const [konanThrows,konanJ3,konanType6,konanHurtVoice]=await Promise.all([load("throws",{signal}),load("j3",{signal}),loadOriginalTentenType6({signal}),loadOriginalIchigoHurtVoice({signal})]);
 const [konanDownJ,konanGroundU,konanDownU,konanType5,konanUpU,konanCatchFx,konanFire]=await Promise.all([load("down-j",{signal,thirdJ:konanJ3}),load("ground-u",{signal,thirdJ:konanJ3}),load("down-u",{signal,thirdJ:konanJ3}),loadOriginalStockGuardBreakEffects({signal}),load("up-u",{signal,thirdJ:konanJ3}),loadOriginalNarutoThrow1Contact({signal}),loadOriginalStockFireImpact({signal})]);
 const konanAirU=await loadOriginalKonanAirU({signal,thirdJ:konanJ3});
 const impactReady=isOriginalTentenType6(konanType6)&&isOriginalIchigoHurtVoice(konanHurtVoice);
 const thirdReady=konanJ2&&isOriginalKonanThirdJ(konanJ3)&&impactReady,downReady=isOriginalKonanDownJ(konanDownJ)&&impactReady;
 const duReady=isOriginalKonanDownU(konanDownU)&&impactReady;
 const uSourceReady=isOriginalKonanGroundU(konanGroundU)&&isOriginalStockGuardBreakEffects(konanType5)&&impactReady;
 const throwSourceReady=isOriginalKonanThrows(konanThrows)&&isOriginalNarutoThrow1Contact(konanCatchFx)&&impactReady;
 const bsSourceReady=isOriginalKonanBisha(konanBisha)&&isVerifiedOriginalKonAudio(konanBishaAudio)&&
  isOriginalStockBishaCutIn(konanCutIn)&&isOriginalStockGuardBreakEffects(konanType5)&&impactReady;
 const upUSourceReady=isOriginalKonanUpU(konanUpU)&&isOriginalNarutoThrow1Contact(konanCatchFx)&&isOriginalStockFireImpact(konanFire)&&impactReady;
 const airUSourceReady=isOriginalKonanAirU(konanAirU)&&impactReady;
 const [konanDownFollow,fly,ko]=await Promise.all([downReady?load("down-follow",{signal,firstJ}):null,...(bsSourceReady||throwSourceReady||downReady||uSourceReady||upUSourceReady||airUSourceReady?[loadOriginalIchigoZhao3Hurt({signal}),loadOriginalGroundKoArt()]:[null,null])]);
 const launchReady=isVerifiedOriginalIchigoZhao3Hurt(fly)&&isVerifiedOriginalGroundKoArt(ko);
 const bishaReady=bsSourceReady&&launchReady,upperBishaReady=bishaReady&&isOriginalKonanUpperBisha(konanUpperBisha),airBishaReady=bishaReady&&isOriginalKonanAirBisha(konanAirBisha),superBishaReady=airBishaReady&&isOriginalKonanSuperBisha(konanSuperBisha)&&isOriginalStockSuperBishaFlash(konanSuperFlash),throwsReady=throwSourceReady&&launchReady,followReady=isOriginalKonanDownFollow(konanDownFollow)&&launchReady,uReady=uSourceReady&&launchReady,upUReady=upUSourceReady&&launchReady,airUReady=airUSourceReady&&launchReady;
 const [konanAirJ,konanUpJ,konanMagic,konanGuard]=await Promise.all([loadOriginalKonanAirJ({signal}),load("up-j",{signal}),loadOriginalStockLightMagicHit(),loadOriginalNarutoGuardPack({signal,expectedManifestSha256:"1339f2237180880c63c33eb9f08d9dcbfe22fbf65832be76a16745ce9727d43b"})]);
 const upReady=isOriginalKonanUpJ(konanUpJ)&&!!konanMagic,guardReady=isVerifiedOriginalNarutoGuardPack(konanGuard)&&isOriginalStockGuardBreakEffects(konanType5);

 return {fields:{...(bishaReady?{konanBisha,konanCutIn,konanBishaAudio}:{}),...(upperBishaReady?{konanUpperBisha}:{}),...(airBishaReady?{konanAirBisha}:{}),...(superBishaReady?{konanSuperBisha,konanSuperFlash}:{}),...(throwsReady?{konanThrows,konanCatchFx}:{}),...(airUReady?{konanAirU}:{}),...(isOriginalKonanAirJ(konanAirJ)?{konanAirJ}:{}),...(konanJ2?{konanJ2}:{}),...(thirdReady?{konanJ3}:{}),...(downReady?{konanDownJ}:{}),...(followReady?{konanDownFollow}:{}),...(bishaReady||throwsReady||followReady||uReady||upUReady||airUReady?{konanLaunch:Object.freeze({fly,ko,floor:konanType6.floor})}:{}),...(uReady?{konanGroundU}:{}),...(bishaReady||uReady||guardReady?{konanType5}:{}),...(guardReady?{konanGuard}:{}),...(duReady?{konanDownU}:{}),...(upUReady?{konanUpU,konanCatchFx,konanFire}:{}),...(bishaReady||throwsReady||thirdReady||downReady||uReady||duReady||upUReady||airUReady?{konanType6,konanHurtVoice}:{}),...(upReady?{konanUpJ,konanMagic}:{})},dispose(){konanSuperBisha?.dispose();konanSuperFlash?.dispose();konanAirBisha?.dispose();konanUpperBisha?.dispose();konanBisha?.dispose();konanCutIn?.dispose();konanBishaAudio?.dispose?.();konanThrows?.dispose();konanAirU?.dispose();konanAirJ?.dispose();konanJ2?.dispose();konanJ3?.dispose();konanDownJ?.dispose();konanDownFollow?.dispose();konanGroundU?.dispose();konanDownU?.dispose();konanUpU?.dispose();konanCatchFx?.dispose();konanFire?.dispose();konanType5?.dispose();konanGuard?.dispose?.();konanUpJ?.dispose();konanMagic?.dispose();konanType6?.dispose();konanHurtVoice?.dispose();fly?.dispose();for(const image of Object.values(ko?.images??{}))image.close();}};
}
