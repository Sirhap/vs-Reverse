import {loadOriginalBleachAssistPortal,isOriginalBleachAssistPortal} from "./original-bleach-assist-portal.mjs";
import {loadOriginalByakuyaAssist,isOriginalByakuyaAssist} from "./original-stock-byakuya-assist.mjs";
import {loadOriginalNarutoThrow1Contact,isOriginalNarutoThrow1Contact} from "./original-naruto-throw1.mjs";
import {loadOriginalStockGuardBreakEffects,isOriginalStockGuardBreakEffects} from "./original-stock-guard-break-effects.mjs";
import {loadOriginalHeavyGuard} from "./original-heavy-guard.mjs";
const own=new WeakSet();
export const isTrainingByakuyaAssistResources=p=>own.has(p)&&isOriginalBleachAssistPortal(p.portal)&&isOriginalByakuyaAssist(p.actor)&&isOriginalNarutoThrow1Contact(p.catchHit)&&isOriginalStockGuardBreakEffects(p.breakFx)&&!!p.guard;
export async function loadTrainingByakuyaAssistResources({id,seat,signal}={}){
 if(id!=="byakuya"||seat!==1||signal?.aborted)return null;
 const [actor,portal,catchHit,breakFx,guard]=await Promise.all([loadOriginalByakuyaAssist({signal}),loadOriginalBleachAssistPortal({signal}),loadOriginalNarutoThrow1Contact({signal}),loadOriginalStockGuardBreakEffects({signal}),loadOriginalHeavyGuard(signal)]);
 const close=()=>{for(const p of [actor,portal,catchHit,breakFx,guard])p?.dispose?.();};
 if(signal?.aborted||!isOriginalBleachAssistPortal(portal)||!isOriginalByakuyaAssist(actor)||!isOriginalNarutoThrow1Contact(catchHit)||!isOriginalStockGuardBreakEffects(breakFx)||!guard?.readGuard||!guard.audio[26]){close();return null;}
 const p=Object.freeze({actor,portal,catchHit,breakFx,guard,face:actor.face,sounds:Object.freeze({...portal.sounds,25:catchHit.audio,6:breakFx.audio,26:guard.audio[26]}),dispose(){if(own.delete(p))close();}});own.add(p);return p;
}
