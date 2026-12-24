// Fourth native load job includes the actual water-sword actor, common
// portal/flash, both hit effects and both first-form Ichigo heavy voices.
import {loadOriginalSuigetsu,isOriginalSuigetsu} from "./original-stock-suigetsu.mjs";
import {loadOriginalGarraEffects,isVerifiedOriginalGarraEffects} from "./original-garra-effects.mjs";
import {loadOriginalGarraAudio,isVerifiedOriginalGarraAudio} from "./original-garra-audio.mjs";
import {loadOriginalKonEffects,isVerifiedOriginalKonEffects} from "./original-kon-effects.mjs";
import {loadOriginalFirstJFx,isVerifiedOriginalFirstJFx} from "./original-first-j-fx.mjs";
import {loadOriginalIchigoHurtVoice,isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
const lightPin="15716c483476b9aecbbe303b477e7b397a3e3de44a90958a181a02c26467b04b";
const owned=new WeakSet();
export const isOriginalArcadeSuigetsu=p=>owned.has(p)&&isOriginalSuigetsu(p.media)&&
 isVerifiedOriginalGarraEffects(p.common.effects)&&isVerifiedOriginalGarraAudio(p.common.audio)&&
 isVerifiedOriginalKonEffects(p.common.common)&&isVerifiedOriginalFirstJFx(p.light)&&isOriginalIchigoHurtVoice(p.voice);
export async function loadOriginalArcadeSuigetsu({id,seat,signal}={}){
 if(id!=="suigetsu"||seat!==2||signal?.aborted)return null;
 const [media,effects,audio,flash,light,voice]=await Promise.all([
  loadOriginalSuigetsu({signal}),loadOriginalGarraEffects(),loadOriginalGarraAudio(),loadOriginalKonEffects(),
  loadOriginalFirstJFx({expectedManifestSha256:lightPin,signal}),loadOriginalIchigoHurtVoice({signal}),
 ]);
 const close=()=>{for(const p of [media,effects,audio,flash,light,voice])p?.dispose?.();};
 if(signal?.aborted||!isOriginalSuigetsu(media)||!isVerifiedOriginalGarraEffects(effects)||
    !isVerifiedOriginalGarraAudio(audio)||!isVerifiedOriginalKonEffects(flash)||!isVerifiedOriginalFirstJFx(light)||!isOriginalIchigoHurtVoice(voice)){close();return null;}
 const pack=Object.freeze({id,seat,media,common:Object.freeze({effects,audio,common:flash}),light,voice,
   face:media.face,dispose(){if(owned.delete(pack))close();}});
 owned.add(pack);return pack;
}
