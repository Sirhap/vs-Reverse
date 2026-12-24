import {loadOriginalBleachAssistPortal,isOriginalBleachAssistPortal} from "./original-bleach-assist-portal.mjs";
import {loadOriginalUryuuAssist,isOriginalUryuuAssist} from "./original-stock-uryuu-assist.mjs";
import {loadOriginalType5Impact} from "./original-garra-effects.mjs";
import {loadOriginalGarraHitAudio,isVerifiedOriginalGarraHitAudio,getOriginalGarraHitAudioBuffer} from "./original-garra-hit-audio.mjs";
import {loadOriginalNarutoHurtVoice} from "./original-ground-ko-fx.mjs";
const own=new WeakSet();
export const isTrainingUryuuAssistResources=p=>own.has(p)&&isOriginalBleachAssistPortal(p.portal)&&isOriginalUryuuAssist(p.actor);
export async function loadTrainingUryuuAssistResources({id,seat,signal}={}){
 if(id!=="uryuu"||seat!==1||signal?.aborted)return null;
 const [actor,impact,audio,hurtVoice,portal]=await Promise.all([loadOriginalUryuuAssist({signal}),loadOriginalType5Impact({signal}),loadOriginalGarraHitAudio(),loadOriginalNarutoHurtVoice({signal}),loadOriginalBleachAssistPortal({signal})]);
 const close=()=>{actor?.dispose();impact?.dispose();audio?.dispose?.();portal?.dispose();};
 if(signal?.aborted||!isOriginalBleachAssistPortal(portal)||!isOriginalUryuuAssist(actor)||!impact||!isVerifiedOriginalGarraHitAudio(audio)||!hurtVoice){close();return null;}
 const p=Object.freeze({actor,portal,face:actor.face,readImpact:impact.read,hitAudio:getOriginalGarraHitAudioBuffer(audio),hurtVoice,dispose(){if(own.delete(p))close();}});own.add(p);return p;
}
