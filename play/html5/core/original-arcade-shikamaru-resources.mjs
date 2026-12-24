// The fourth original Arcade loading job owns every component of Shikamaru's
// actual presentation. Loading is silent; a missing portal/cue/hit fails closed.
import {loadOriginalShikamaru,isOriginalShikamaru} from "./original-stock-shikamaru.mjs";
import {loadOriginalGarraEffects,isVerifiedOriginalGarraEffects} from "./original-garra-effects.mjs";
import {loadOriginalGarraAudio,isVerifiedOriginalGarraAudio} from "./original-garra-audio.mjs";
import {loadOriginalKonEffects,isVerifiedOriginalKonEffects} from "./original-kon-effects.mjs";
const owned=new WeakSet();
export const isOriginalArcadeShikamaru=p=>owned.has(p)&&isOriginalShikamaru(p.media)&&
 isVerifiedOriginalGarraEffects(p.common.effects)&&isVerifiedOriginalGarraAudio(p.common.audio)&&
 isVerifiedOriginalKonEffects(p.common.common);
export async function loadOriginalArcadeShikamaru({id,seat,signal}={}){
 if(id!=="shikamaru"||seat!==2||signal?.aborted)return null;
 const [media,effects,audio,flash]=await Promise.all([loadOriginalShikamaru({signal}),loadOriginalGarraEffects(),
  loadOriginalGarraAudio(),loadOriginalKonEffects()]);
 const close=()=>{for(const p of [media,effects,audio,flash])p?.dispose?.();};
 if(signal?.aborted||!isOriginalShikamaru(media)||!isVerifiedOriginalGarraEffects(effects)||
    !isVerifiedOriginalGarraAudio(audio)||!isVerifiedOriginalKonEffects(flash)){close();return null;}
 const pack=Object.freeze({id,seat,media,common:Object.freeze({effects,audio,common:flash}),
   face:media.face,dispose(){if(owned.delete(pack))close();}});
 owned.add(pack);return pack;
}
