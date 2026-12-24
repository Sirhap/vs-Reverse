// Sixth-stage enemy assist resources, separate from the P1 training reaction.
import {loadOriginalTsunateAssist,isOriginalTsunateAssist} from "./original-stock-tsunate-assist.mjs";
import {loadOriginalGarraEffects,isVerifiedOriginalGarraEffects} from "./original-garra-effects.mjs";
import {loadOriginalGarraAudio,isVerifiedOriginalGarraAudio} from "./original-garra-audio.mjs";
import {loadOriginalIchigoZhao3Hurt,isVerifiedOriginalIchigoZhao3Hurt} from "./original-ichigo-zhao3-hurt.mjs";
import {isOriginalIchigoBreakfall} from "./original-ichigo-breakfall.mjs";
const own=new WeakSet();
export const isOriginalArcadeTsunate=p=>own.has(p)&&isOriginalTsunateAssist(p.actor)&&isVerifiedOriginalGarraEffects(p.common.effects)&&
 isVerifiedOriginalGarraAudio(p.common.audio)&&isVerifiedOriginalIchigoZhao3Hurt(p.fly)&&isOriginalIchigoBreakfall(p.fly.breakfall);
export async function loadOriginalArcadeTsunate({id,seat,signal}={}){
 if(id!=="tsunate"||seat!==2||signal?.aborted)return null;
 const [actor,effects,audio,fly]=await Promise.all([loadOriginalTsunateAssist({signal}),loadOriginalGarraEffects(),loadOriginalGarraAudio(),loadOriginalIchigoZhao3Hurt({signal})]);
 const close=()=>{for(const p of [actor,effects,audio,fly])p?.dispose?.();};
 if(signal?.aborted||!isOriginalTsunateAssist(actor)||!isVerifiedOriginalGarraEffects(effects)||!isVerifiedOriginalGarraAudio(audio)||!isVerifiedOriginalIchigoZhao3Hurt(fly)||!isOriginalIchigoBreakfall(fly.breakfall)){close();return null;}
 const p=Object.freeze({id,seat,actor,common:Object.freeze({effects,audio}),fly,face:actor.face,dispose(){if(own.delete(p))close();}});
 own.add(p);return p;
}
