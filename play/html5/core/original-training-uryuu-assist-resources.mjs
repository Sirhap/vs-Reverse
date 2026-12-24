import {loadOriginalUryuuAssist,isOriginalUryuuAssist} from "./original-stock-uryuu-assist.mjs";
import {loadOriginalType5Impact} from "./original-garra-effects.mjs";
import {loadOriginalGarraHitAudio,isVerifiedOriginalGarraHitAudio,getOriginalGarraHitAudioBuffer} from "./original-garra-hit-audio.mjs";
import {loadOriginalNarutoHurtVoice} from "./original-ground-ko-fx.mjs";
const own=new WeakSet();
export const isTrainingUryuuAssistResources=p=>own.has(p)&&isOriginalUryuuAssist(p.actor);
export async function loadTrainingUryuuAssistResources({id,seat,signal}={}){
 if(id!=="uryuu"||seat!==1||signal?.aborted)return null;
 const [actor,impact,audio,hurtVoice]=await Promise.all([loadOriginalUryuuAssist({signal}),loadOriginalType5Impact({signal}),loadOriginalGarraHitAudio(),loadOriginalNarutoHurtVoice({signal})]);
 const close=()=>{actor?.dispose();impact?.dispose();audio?.dispose?.();};
 if(signal?.aborted||!isOriginalUryuuAssist(actor)||!impact||!isVerifiedOriginalGarraHitAudio(audio)||!hurtVoice){close();return null;}
 const p=Object.freeze({actor,face:actor.face,readImpact:impact.read,hitAudio:getOriginalGarraHitAudioBuffer(audio),hurtVoice,dispose(){if(own.delete(p))close();}});own.add(p);return p;
}
