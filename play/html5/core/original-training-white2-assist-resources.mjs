import {loadOriginalWhite2Assist,isOriginalWhite2Assist} from "./original-stock-white2-assist.mjs";
import {loadOriginalBleachAssistPortal,isOriginalBleachAssistPortal} from "./original-bleach-assist-portal.mjs";
import {loadOriginalFirstJFx,isVerifiedOriginalFirstJFx} from "./original-first-j-fx.mjs";
import {loadOriginalNarutoGuardPack,isVerifiedOriginalNarutoGuardPack} from "./original-naruto-guard-pack.mjs";
import {loadOriginalStockGuardBreakEffects,isOriginalStockGuardBreakEffects} from "./original-stock-guard-break-effects.mjs";
import {loadOriginalHeavyGuard} from "./original-heavy-guard.mjs";
import {loadOriginalNarutoHurtVoice} from "./original-ground-ko-fx.mjs";
import {loadOriginalStockNarutoAirUHurt,isVerifiedOriginalStockNarutoAirUHurt} from "./original-stock-naruto-air-u-hurt.mjs";
import {loadOriginalStockNarutoGroundUExtra,isVerifiedOriginalStockNarutoGroundUExtra} from "./original-stock-naruto-ground-u-extra.mjs";
import {loadOriginalStockHeavyFloorAudio,isOriginalStockHeavyFloorAudio} from "./original-stock-rukia-air-u-contact-audio.mjs";
import {loadOriginalRukiaAirUFloorEffects,isVerifiedOriginalRukiaAirUFloorEffects,readOriginalRukiaAirUFloorEffectFrame} from "./original-stock-rukia-air-u-floor-effects.mjs";
const own=new WeakSet();
export const isTrainingWhite2AssistResources=p=>own.has(p)&&isOriginalWhite2Assist(p.actor)&&isOriginalBleachAssistPortal(p.portal)&&isVerifiedOriginalStockNarutoAirUHurt(p.hurt)&&isVerifiedOriginalRukiaAirUFloorEffects(p.floor);
export async function loadTrainingWhite2AssistResources({id,seat,signal}={}){
 if(id!=="ichigo_white2"||seat!==1||signal?.aborted)return null;
 const [actor,portal,light,guard,burst,guard5,voice,hurt,extra,floorAudio,floor]=await Promise.all([
  loadOriginalWhite2Assist({signal}),loadOriginalBleachAssistPortal({signal}),loadOriginalFirstJFx({expectedManifestSha256:"15716c483476b9aecbbe303b477e7b397a3e3de44a90958a181a02c26467b04b",signal}),
  loadOriginalNarutoGuardPack({expectedManifestSha256:"1339f2237180880c63c33eb9f08d9dcbfe22fbf65832be76a16745ce9727d43b",signal}),
  loadOriginalStockGuardBreakEffects({signal}),loadOriginalHeavyGuard(signal),loadOriginalNarutoHurtVoice({signal}),loadOriginalStockNarutoAirUHurt({signal}),loadOriginalStockNarutoGroundUExtra({signal}),loadOriginalStockHeavyFloorAudio(),loadOriginalRukiaAirUFloorEffects()]);
 const close=()=>{for(const p of [actor,portal,light,guard,burst,guard5,hurt,extra,floor])p?.dispose?.();};
 if(signal?.aborted||!isOriginalWhite2Assist(actor)||!isOriginalBleachAssistPortal(portal)||!isVerifiedOriginalFirstJFx(light)||!isVerifiedOriginalNarutoGuardPack(guard)||!isOriginalStockGuardBreakEffects(burst)||!guard5?.readGuard||!voice||
 !isVerifiedOriginalStockNarutoAirUHurt(hurt)||!isVerifiedOriginalStockNarutoGroundUExtra(extra)||!isOriginalStockHeavyFloorAudio(floorAudio)||!isVerifiedOriginalRukiaAirUFloorEffects(floor)){close();return null;}
 const p=Object.freeze({actor,portal,light,guard,burst,guard5,hurt,extra,floor,face:actor.face,sounds:Object.freeze({...portal.sounds,1:voice,27:light.audio.hit,14:guard.audio.contact,6:burst.audio,26:guard5.audio[26],19:floorAudio}),
  frame:(kind,age)=>kind==="flash"||kind==="portal"?portal.frame(kind,age):readOriginalRukiaAirUFloorEffectFrame(floor,kind,age),
  dispose(){if(own.delete(p))close();}});own.add(p);return p;
}
