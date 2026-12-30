// Ordinary Karin #425. Preserve the two small but nonzero outer rotation terms:
// Flash transforms the marker's *four corners*; drawing and geometry share that matrix.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {loadOriginalStockLightMagicHit} from "./original-stock-light-magic-hit.mjs";
import {loadOriginalLaunchImpactMedia,isOriginalLaunchImpactMedia} from "./original-stock-renji-direction-media.mjs";
import {loadOriginalStockHeavyContact,isOriginalStockHeavyContact} from "./original-stock-heavy-hit.mjs";
import {loadOriginalIchigoHurtVoice,isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
import {loadOriginalStockFireImpact,isOriginalStockFireImpact} from "./original-stock-fire-impact.mjs";
import {loadOriginalTentenType6,isOriginalTentenType6} from "./original-tenten-type6.mjs";
import {loadOriginalNarutoThrow1Contact,isOriginalNarutoThrow1Contact} from "./original-naruto-throw1.mjs";
import {loadOriginalStockNarutoReplacement,isOriginalStockNarutoReplacement} from "./original-stock-naruto-replacement.mjs";
import {loadOriginalNarutoGuardPack,isVerifiedOriginalNarutoGuardPack} from "./original-naruto-guard-pack.mjs";
import {loadOriginalStockSuperBishaFlash,isOriginalStockSuperBishaFlash} from "./original-stock-super-bisha-flash.mjs";
import {loadOriginalStockBishaCutIn,isOriginalStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {loadOriginalKonAudio,isVerifiedOriginalKonAudio} from "./original-kon-audio.mjs";
import {loadOriginalKonEffects,isVerifiedOriginalKonEffects} from "./original-kon-effects.mjs";
import {loadOriginalAirDashClip,isOriginalAirDashClip} from "./stock-ground-dash-fx.mjs";
const pins=Object.freeze({dash:"77d0e5ed12f23937ce66fee091e6314ae03360c821f545f24a460def033efd11",motion:"304e39897c5bb9b8f57d3840263789cfe5612de2781382f92095d912e3fc257b",
 j1:"657581c2aa05911cea3ec3c83e3e2f4533eb7a0b0d1b0eefd773b21524cfbcdc",
 "down-j":"591fe30b0d84fe7840b99c671c792e5632875919e2c8c81a193159bc27d408f1",
 "up-j":"ac9012af7368a5989277d46044a8300b8be78ad364f968af2a5df5ba0f6fe4b7",
 "down-u":"09a8a7ffbc370d5c5daaf9a2a321362118ba8ec1225b59bc3b16c62e16bf44ad",
 air:"1e1d65dba1d082f07678dbb1fdee2d4d01b6c4d8b3c02b7fcb59bad05a7cc01e",
 projectiles:"6aed238309b4d631649ad36fc735aa4d7786f343225a722db031441190f9ca03",
 "super-bisha":"ea91313c9b1a461116fcdd82d6f9814f3fef86c741ac435898267ef60b4be4f6",
 "neutral-bisha":"b0c2e20272e490d12d0965cbceccfdc3b25d4f2060a6cd95db0df60bd32420e0",
 "upper-bisha":"e0d03cd52f950bdb16b8b81a1e86266eb32c5e7363530341e604c260af58a70a",
 throws:"943741d41cb17afd0713111b417e913aa059f8522f3e54c9b3e9dca0a7f1c75d",
 chain:"006436d677beca5501862bd37f9e6659adb470ff8defe871c30bee944e9cf254",
 reactions:"ac7a2078c22dcba94de42b37d520e7ed1d698cb1c069fbe4075b925feb9831df"});
const own=new WeakMap();
const immutable=v=>{if(v&&typeof v==="object"&&!Object.isFrozen(v)){for(const c of Object.values(v))immutable(c);Object.freeze(v);}return v;};
export const loadOriginalKarinAir=o=>load("air",o),isOriginalKarinAir=p=>own.get(p)==="air";
export const loadOriginalKarinChain=o=>load("chain",o),isOriginalKarinChain=p=>own.get(p)==="chain";
export const loadOriginalKarinProjectiles=o=>load("projectiles",o),isOriginalKarinProjectiles=p=>own.get(p)==="projectiles";
export const KARIN_DIRECTION_GROUPS=Object.freeze(["down-j","up-j","down-u"]);
export const loadOriginalKarinDirection=(g,o)=>KARIN_DIRECTION_GROUPS.includes(g)?load(g,o):null,isOriginalKarinDirection=(p,g)=>KARIN_DIRECTION_GROUPS.includes(g)&&own.get(p)===g;
export const loadOriginalKarinSuperBisha=o=>load("super-bisha",o),isOriginalKarinSuperBisha=p=>own.get(p)==="super-bisha";
export const loadOriginalKarinNeutralBisha=o=>load("neutral-bisha",o),isOriginalKarinNeutralBisha=p=>own.get(p)==="neutral-bisha";
export const loadOriginalKarinUpperBisha=o=>load("upper-bisha",o),isOriginalKarinUpperBisha=p=>own.get(p)==="upper-bisha";
export const loadOriginalKarinThrows=o=>load("throws",o),isOriginalKarinThrows=p=>own.get(p)==="throws";
export const loadOriginalKarinDash=o=>load("dash",o);
export const loadOriginalKarinMotion=o=>load("motion",o),loadOriginalKarinFirstJ=o=>load("j1",o),loadOriginalKarinReactions=o=>load("reactions",o);
export const isOriginalKarinMotion=p=>own.get(p)==="motion",isOriginalKarinFirstJ=p=>own.get(p)==="j1",isOriginalKarinReactions=p=>own.get(p)==="reactions";
const transform=(ctx,[a,b,c,d,tx,ty])=>ctx.transform(a/65536,b/65536,c/65536,d/65536,tx/20,ty/20);
const point=([a,b,c,d,tx,ty],x,y)=>[(a*x+c*y)/65536+tx/20,(b*x+d*y)/65536+ty/20];
const valid=(x,y,face)=>Number.isFinite(x)&&Number.isFinite(y)&&[1,-1].includes(face);
async function load(group,{signal}={}){
 const url=new URL("../assets/stock-karin-"+group+"/",import.meta.url),image=new Map(),audio=new Map();
 const bytes=async(path,type,limit,pin)=>{
   const raw=await readWinnerAssetBytes(new URL(path,url),type,limit,{signal});
   if(await winnerDigest(raw)!==pin)throw Error("Karin source pin"); return raw;
 };
 try{
  const m=immutable(JSON.parse(new TextDecoder().decode(await bytes("manifest.json","application/json",group==="super-bisha"?24000:20000,pins[group]))));
  if(m.schema!=="karin-"+group+"/v1"||m.actor!==425||m.outer.join()!=="65536,-4,4,65536,-17,-444")throw Error("Karin identity");
  for(const [key,info] of Object.entries({actor:m.atlas,...m.faces})){
   const b=await bytes(info.path,"image/png",group==="super-bisha"?1500000:group==="upper-bisha"?120000:100000,info.sha256),im=await createImageBitmap(new Blob([b],{type:"image/png"}));
   image.set(key,im);if(im.width!==info.width||im.height!==info.height)throw Error("Karin image dimensions");
  }
  for(const [f,info] of Object.entries(m.audio)){
   const b=await bytes(info.path,"audio/wav",info.bytes,info.sha256);
   const pcm=await new OfflineAudioContext(1,1,info.hz).decodeAudioData(b.buffer);
   if(pcm.numberOfChannels!==1||pcm.sampleRate!==info.hz||pcm.length!==info.count)throw Error("Karin PCM dimensions");
   if(info.levels){
    const stereo=new AudioBuffer({length:pcm.length,sampleRate:info.hz,numberOfChannels:2});
    info.levels.forEach((level,c)=>{const out=stereo.getChannelData(c),raw=pcm.getChannelData(0);for(let i=0;i<out.length;i++)out[i]=raw[i]*level/32768;});
    audio.set(+f,stereo);
   }else audio.set(+f,pcm);
  }
  if(signal?.aborted)throw Error("cancelled");
  const row=f=>Number.isInteger(f)&&Object.hasOwn(m.rows,f)?m.rows[f]:null;
  function box(idx,f,x,y,face){
   const mark=row(f)?.[idx];if(!image.size||!mark||!valid(x,y,face))return null;
   const corners=[[0,0],[1319/20,0],[0,810/20],[1319/20,810/20]].map(p=>point(m.outer,...point(mark,...p)));
   const xx=corners.map(p=>x+face*p[0]),yy=corners.map(p=>y+p[1]);
   return {x:Math.min(...xx),y:Math.min(...yy),width:Math.max(...xx)-Math.min(...xx),height:Math.max(...yy)-Math.min(...yy)};
  }
  const pack=Object.freeze({
   face:role=>image.get(role)??null,sound:f=>audio.get(f)??null,voice:()=>null, // MainTimeline registers no FighterVoiceCtrler sound
   bodyArea:(f,x,y,face)=>box(1,f,x,y,face),attackLabel:f=>row(f)?.[3]??null,attackArea:(f,x,y,face)=>box(2,f,x,y,face),
   draw(ctx,f,x,y,face,childTick=0){
    const layers=row(f)?.[0],im=image.get("actor");
    if(!layers||!im||!valid(x,y,face)||!Number.isSafeInteger(childTick)||childTick<0)return false;
    ctx.save();
    try{ctx.translate(x,y);ctx.scale(face,1);transform(ctx,m.outer);
     for(const [sym,mat,alpha] of layers){
      const chain=m.children[sym],cell=chain[childTick%chain.length];if(!cell)continue;const [leaf,nested]=cell,[sx,sy,w,h,ox,oy]=m.cells[leaf];
      ctx.save();try{transform(ctx,mat);transform(ctx,nested);ctx.globalAlpha*=alpha/256;if(m.blends?.[sym])ctx.globalCompositeOperation=m.blends[sym];ctx.drawImage(im,sx,sy,w,h,ox,oy,w,h);}finally{ctx.restore();}
     }
    }finally{ctx.restore();}
    return true;
   },
   attackerSource:()=>m.attacker??null,
   attackerPlacement:f=>row(f)?.[4]?.zzz??null,
   attackerArea(f,x,y,face){
    const mark=m.attacker?.marks[f],bounds=m.attacker?.markerBounds;if(!mark||!bounds||!valid(x,y,face))return null;
    const [l,r,t,b]=bounds,corners=[[l,t],[r,t],[l,b],[r,b]].map(([xx,yy])=>point(mark,xx/20,yy/20)),xs=corners.map(q=>x+face*q[0]),ys=corners.map(q=>y+q[1]);
    return {x:Math.min(...xs),y:Math.min(...ys),width:Math.max(...xs)-Math.min(...xs),height:Math.max(...ys)-Math.min(...ys)};
   },
   drawAttacker(ctx,f,x,y,face){
    const layers=m.attacker?.rows[f],im=image.get("actor");if(!layers||!im||!valid(x,y,face))return false;
    ctx.save();try{ctx.translate(x,y);ctx.scale(face,1);ctx.globalCompositeOperation=m.attacker.blend;
     for(const [leaf,mat] of layers){const [sx,sy,w,h,ox,oy]=m.cells[leaf];ctx.save();try{transform(ctx,mat);ctx.drawImage(im,sx,sy,w,h,ox,oy,w,h);}finally{ctx.restore();}}}
    finally{ctx.restore();}return true;
   },
   attacker2Source:()=>m.attacker2??null,
   attacker2Placement:f=>row(f)?.[4]?.zzz2??null,
   attacker2Area(f,name,x,y,face){
    const mark=m.attacker2?.marks[f]?.[name],bounds=m.attacker2?.markerBounds;if(!mark||!bounds||!valid(x,y,face))return null;
    const [l,r,t,b]=bounds,corners=[[l,t],[r,t],[l,b],[r,b]].map(([xx,yy])=>point(mark,xx/20,yy/20)),xs=corners.map(q=>x+face*q[0]),ys=corners.map(q=>y+q[1]);
    return {x:Math.min(...xs),y:Math.min(...ys),width:Math.max(...xs)-Math.min(...xs),height:Math.max(...ys)-Math.min(...ys)};
   },
   drawAttacker2(ctx,f,x,y,face,childTick=0){
    const src=m.attacker2,layers=src?.rows[f],im=image.get("actor");if(!layers||!im||!valid(x,y,face)||!Number.isInteger(childTick))return false;
    const paint=(leaf,mat)=>{const [sx,sy,w,h,ox,oy]=m.cells[leaf];ctx.save();try{transform(ctx,mat);ctx.drawImage(im,sx,sy,w,h,ox,oy,w,h);}finally{ctx.restore();}};
    ctx.save();try{ctx.translate(x,y);ctx.scale(face,1);for(const [sym,mat] of layers){ctx.save();try{
      transform(ctx,mat);const child=src.children[sym];if(child){if(src.blends[sym])ctx.globalCompositeOperation=src.blends[sym];
       const cf=sym===319?childTick%4+1:Math.min(src.stopChild[sym],f-24+1);for(const [leaf,nested] of child[cf]??[])paint(leaf,nested);
      }else paint(sym,[65536,0,0,65536,0,0]);}finally{ctx.restore();}}}finally{ctx.restore();}return true;
   },
   airNoBisha:()=>m.noAirBisha===true,
   shotPlacement:f=>row(f)?.[4]??null,
   shotSource:s=>m.projectiles?.[s]??null,
   shotBounds:s=>m.shotBounds?.[s]??null,
   shotMarker:()=>m.shotMarker??null,
   drawShot(ctx,s,f,x,y,face,child=1){
    const layers=m.projectiles?.[s]?.rows[f],im=image.get("actor");if(!im||!layers||!valid(x,y,face))return false;
    const draw=(ls)=>{for(const [leaf,mat] of ls){ctx.save();try{transform(ctx,mat);if(leaf===167){draw(m.projectiles[167].rows[child]??[]);continue;}
     const [sx,sy,w,h,ox,oy]=m.cells[leaf];ctx.drawImage(im,sx,sy,w,h,ox,oy,w,h);
    }finally{ctx.restore();}}};
    ctx.save();try{ctx.translate(x,y);ctx.scale(face,1);draw(layers);}finally{ctx.restore();}return true;
   },
   dispose(){if(own.delete(pack)){for(const im of image.values())im.close();image.clear();audio.clear();}}
  });
  own.set(pack,group);return pack;
 }catch{for(const im of image.values())im.close();return null;}
}

// The extra training pack is optional: partial source data must not promote an
// unverified direction or projectile, and the base fighter can still be loaded.
async function loadTrainingExtras(signal) {
  const [karinAir,karinAirDashFx, karinChain, karinHeavy, karinVoice, karinLaunch, karinThrows, karinCatchFx, karinNeutralBisha, karinUpperBisha, karinSuperBisha, karinSuperFlash, karinFire, karinGuard, narutoReplacement, karinBishaCutIn, karinBishaAudio, karinBishaFx] = await Promise.all([
    loadOriginalKarinAir({signal}),loadOriginalAirDashClip({signal}),loadOriginalKarinChain({signal}), loadOriginalStockHeavyContact({signal}),
    loadOriginalIchigoHurtVoice({signal}), loadOriginalLaunchImpactMedia({signal}),
    loadOriginalKarinThrows({signal}), loadOriginalNarutoThrow1Contact({signal}),
    loadOriginalKarinNeutralBisha({signal}),loadOriginalKarinUpperBisha({signal}),loadOriginalKarinSuperBisha({signal}),loadOriginalStockSuperBishaFlash({signal}),loadOriginalStockFireImpact({signal}),loadOriginalNarutoGuardPack({signal,expectedManifestSha256:"1339f2237180880c63c33eb9f08d9dcbfe22fbf65832be76a16745ce9727d43b"}),loadOriginalStockNarutoReplacement({signal}),loadOriginalStockBishaCutIn({signal}),loadOriginalKonAudio(),loadOriginalKonEffects()
  ]);
  const [dirs, karinType6, karinMagic, karinProjectiles] = isOriginalKarinChain(karinChain)
    ? await Promise.all([Promise.all(KARIN_DIRECTION_GROUPS.map(g => loadOriginalKarinDirection(g,{signal}))),
      loadOriginalTentenType6({signal}), loadOriginalStockLightMagicHit(), loadOriginalKarinProjectiles({signal})]) : [];
  const ready=isOriginalKarinAir(karinAir)&&isOriginalAirDashClip(karinAirDashFx)&&isOriginalKarinThrows(karinThrows)&&isOriginalNarutoThrow1Contact(karinCatchFx)&&
    isOriginalKarinNeutralBisha(karinNeutralBisha)&&isOriginalKarinUpperBisha(karinUpperBisha)&&isOriginalKarinSuperBisha(karinSuperBisha)&&isOriginalStockSuperBishaFlash(karinSuperFlash)&&isOriginalStockFireImpact(karinFire)&&isVerifiedOriginalNarutoGuardPack(karinGuard)&&isOriginalStockNarutoReplacement(narutoReplacement)&&isOriginalStockBishaCutIn(karinBishaCutIn)&&
    isVerifiedOriginalKonAudio(karinBishaAudio)&&isVerifiedOriginalKonEffects(karinBishaFx);
  const fields = {};
  if (isOriginalKarinChain(karinChain) && isOriginalStockHeavyContact(karinHeavy) &&
      isOriginalIchigoHurtVoice(karinVoice) && isOriginalLaunchImpactMedia(karinLaunch)) {
    Object.assign(fields,{karinChain,karinHeavy,karinVoice,karinLaunch});
    if (dirs && isOriginalTentenType6(karinType6) && karinMagic) {
      const directions = { chain: karinChain };
      if (isOriginalKarinProjectiles(karinProjectiles) && isOriginalStockFireImpact(karinFire)) {
        directions.projectiles = karinProjectiles;
        Object.assign(fields,{karinProjectiles,karinFire});
      }
      KARIN_DIRECTION_GROUPS.forEach((g,i) => { if (isOriginalKarinDirection(dirs[i],g)) directions[g] = dirs[i]; });
      Object.assign(fields,{karinDirections:Object.freeze(directions),karinType6,karinMagic});
      if(ready)Object.assign(fields,{karinAir,karinAirDashFx,karinThrows,karinCatchFx,karinNeutralBisha,karinUpperBisha,karinSuperBisha,karinSuperFlash,karinFire,karinGuard,narutoReplacement,karinBishaCutIn,karinBishaAudio,karinBishaFx});
    }
  }
  return { fields, ready, dispose() {
    for (const p of [karinAir,karinAirDashFx,karinNeutralBisha,karinUpperBisha,karinSuperBisha,karinSuperFlash,karinGuard,narutoReplacement,karinBishaCutIn,karinBishaAudio,karinBishaFx,karinThrows,karinCatchFx,karinProjectiles,karinFire,...(dirs ?? []),karinType6,karinMagic,karinChain,karinHeavy,karinVoice,karinLaunch])
      p?.dispose?.();
  }};
}

// Same tuple contract as the stage-two registry, with an optional training loader.
export const karinStageTwo = Object.freeze([1076,1135,15,loadOriginalKarinMotion,loadOriginalKarinFirstJ,
  isOriginalKarinMotion,isOriginalKarinFirstJ,loadOriginalKarinReactions,isOriginalKarinReactions,loadTrainingExtras]);
