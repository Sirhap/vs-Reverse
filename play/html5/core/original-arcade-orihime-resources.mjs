// Original enemy Orihime healing: no fabricated enemy hit/voice resource.
import {loadOriginalOrihimeAssist,isOriginalOrihimeAssist} from "./original-stock-orihime-assist.mjs";
import {loadOriginalGarraEffects,isVerifiedOriginalGarraEffects} from "./original-garra-effects.mjs";
import {loadOriginalGarraAudio,isVerifiedOriginalGarraAudio} from "./original-garra-audio.mjs";
import {loadOriginalKonEffects,isVerifiedOriginalKonEffects} from "./original-kon-effects.mjs";
const own=new WeakSet();
export const isOriginalArcadeOrihime=p=>own.has(p)&&isOriginalOrihimeAssist(p.actor)&&
 isVerifiedOriginalGarraEffects(p.common.effects)&&isVerifiedOriginalGarraAudio(p.common.audio)&&isVerifiedOriginalKonEffects(p.common.common);
export async function loadOriginalArcadeOrihime({id,seat,signal}={}){
 if(id!=="orihime"||seat!==2||signal?.aborted)return null;
 const [actor,effects,audio,flash]=await Promise.all([loadOriginalOrihimeAssist({signal}),loadOriginalGarraEffects(),loadOriginalGarraAudio(),loadOriginalKonEffects()]);
 const close=()=>{for(const p of [actor,effects,audio,flash])p?.dispose?.();};
 if(signal?.aborted||!isOriginalOrihimeAssist(actor)||!isVerifiedOriginalGarraEffects(effects)||!isVerifiedOriginalGarraAudio(audio)||!isVerifiedOriginalKonEffects(flash)){close();return null;}
 const p=Object.freeze({id,seat,actor,common:Object.freeze({effects,audio,common:flash}),face:actor.face,dispose(){if(own.delete(p))close();}});own.add(p);return p;
}
