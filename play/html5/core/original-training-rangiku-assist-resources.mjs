import {loadOriginalStockLightMagicGuard,isOriginalStockLightMagicGuard} from "./original-stock-light-magic-guard.mjs";
import {loadOriginalStockGuardBreakEffects,isOriginalStockGuardBreakEffects} from "./original-stock-guard-break-effects.mjs";
import {loadOriginalNarutoGuardPack,isVerifiedOriginalNarutoGuardPack} from "./original-naruto-guard-pack.mjs";
import {loadOriginalRangikuAssist,isOriginalRangikuAssist} from "./original-stock-rangiku-assist.mjs";
import {loadOriginalBleachAssistPortal,isOriginalBleachAssistPortal} from "./original-bleach-assist-portal.mjs";
import {loadOriginalStockLightMagicHit} from "./original-stock-light-magic-hit.mjs";
import {loadOriginalNarutoJ1Fx,isVerifiedOriginalNarutoJ1Fx} from "./original-naruto-j1-fx.mjs";
const own=new WeakSet();
export const isTrainingRangikuAssistResources=p=>own.has(p)&&isOriginalStockLightMagicGuard(p.guard)&&isOriginalStockGuardBreakEffects(p.breakFx)&&isVerifiedOriginalNarutoGuardPack(p.guardSound)&&isOriginalRangikuAssist(p.actor)&&isOriginalBleachAssistPortal(p.portal);
export async function loadTrainingRangikuAssistResources({id,seat,signal}={}){
 if(id!=="rangiku"||seat!==1||signal?.aborted)return null;
 const [actor,portal,magic,hit,guard,breakFx,guardSound]=await Promise.all([loadOriginalRangikuAssist({signal}),loadOriginalBleachAssistPortal({signal}),loadOriginalStockLightMagicHit(),loadOriginalNarutoJ1Fx({expectedManifestSha256:"feec9939c19ee59917a74f9b1aa4f7b602f6f0986904d207b68bedea94bcf946",signal}),loadOriginalStockLightMagicGuard({signal}),loadOriginalStockGuardBreakEffects({signal}),loadOriginalNarutoGuardPack({expectedManifestSha256:"1339f2237180880c63c33eb9f08d9dcbfe22fbf65832be76a16745ce9727d43b",signal})]);
 const close=()=>{for(const p of [actor,portal,magic,hit,guard,breakFx,guardSound])p?.dispose?.();};
 if(signal?.aborted||!isOriginalStockLightMagicGuard(guard)||!isOriginalStockGuardBreakEffects(breakFx)||!isVerifiedOriginalNarutoGuardPack(guardSound)||!isOriginalRangikuAssist(actor)||!isOriginalBleachAssistPortal(portal)||!magic||!isVerifiedOriginalNarutoJ1Fx(hit)){close();return null;}
 const p=Object.freeze({actor,portal,guard,breakFx,guardSound,face:actor.face,sounds:Object.freeze({...portal.sounds,3:hit.audio.hit,14:guardSound.audio.contact,6:breakFx.audio}),
  readImpact:age=>own.has(p)&&age<=magic.frames.length?{image:magic.image,cell:magic.frames[Math.max(0,age-1)],blendMode:"add"}:null,
  dispose(){if(own.delete(p))close();}});own.add(p);return p;
}
