import {loadOriginalAirDashClip,isOriginalAirDashClip} from "./stock-ground-dash-fx.mjs";
import {loadOriginalNarutoAirUFloor,isOriginalNarutoAirUFloor} from "./original-naruto-air-u.mjs";
import {loadOriginalLaunchImpactMedia,isOriginalLaunchImpactMedia} from "./original-stock-renji-direction-media.mjs";
import {loadOriginalNarutoThrow1Contact,isOriginalNarutoThrow1Contact} from "./original-naruto-throw1.mjs";
import {loadOriginalStockHeavyContact,isOriginalStockHeavyContact} from "./original-stock-heavy-hit.mjs";
import {loadOriginalIchigoHurtVoice,isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
import {createBaseRivalMedia} from "./original-base-rival-media.mjs";
import {loadOriginalStockLightMagicHit} from "./original-stock-light-magic-hit.mjs";
import {loadOriginalStockFireImpact,isOriginalStockFireImpact} from "./original-stock-fire-impact.mjs";
import {juggoShotMedia} from "./original-juggo-shot-media.mjs";
import {juggoAttackerMedia} from "./original-juggo-attacker-media.mjs";
const core=createBaseRivalMedia("juggo",505,Object.freeze({
 throws:"8c2fcb270a8c8b1e4f9ecff3dc0dacbf0ebd16f6bc8ff03d4d69ed0859ff6447",
 air:"af617d03cb6dfd205f31215d078e5ab4701b991156e344ecc0a1de4a5cb6196a",
 "up-u":"4282b98bef3d03c3de563c0d1ef6f6ef2d2d6019bb9da71788b99e0ba3936aee",
 "down-u":"1fe2e2abc1e56df9555eb1a84b31f6d778620520381d067558f086326344689f",
 "neutral-u":"8a9562e6e8cfbbd46eff3119221827a626dc17a3ce2735359d1b6ccd39e89407",
 motion:"8dd6f18b6ebd9d39c983805f734fedd66a1b3247d7319518c8fd52f377aebb75",
 chain:"2094672ca93129a2222182e0724f9a9ccc021c9c866b609f2a5bb640ee432c9a",
 "direction-j":"5d850542b4fb253258b34caec74ccb43358d653fa560af38f919c810f7f74c9f",
 j1:"d9aca48eaf9bbf2fdf98012a6f1c521cb28c2613f8805be7519ff62908223b7e",
 encounter:"6a5950dd30ac7cbdba0d6c1d82349e8323bdf8b13daaeed0010a96870d863aaa",
}),(...args)=>juggoThrowCues(...args)??juggoAirCues(...args)??juggoShotMedia(...args)??juggoAttackerMedia(...args));
function juggoThrowCues(group,m,image){
 if(group!=="throws")return;
 const empty=Object.freeze([]),cues=Object.fromEntries(Object.entries(m.startSounds).map(([f,ids])=>[f,Object.freeze(ids)]));
 return {cueIds:f=>image()&&Number.isInteger(f)?cues[f]??empty:empty};
}
export const loadOriginalJuggoThrows=opts=>core.load("throws",opts),isOriginalJuggoThrows=pack=>core.is("throws",pack);
function juggoAirCues(group,m,_images,sounds){
 if(group!=="air")return;
 // Both #53 placements play only the first 5286 samples of the shared 8064-sample WAV.
 for(const f of [79,84]){
  const b=sounds.get(f),end=m.audio[f].out44;
  if(end!==5286||b.sampleRate!==44100||b.length!==8064)throw Error("Invalid #505 air cue");
  const cut=new AudioBuffer({numberOfChannels:1,sampleRate:b.sampleRate,length:end});
  cut.copyToChannel(b.getChannelData(0).subarray(0,end),0);sounds.set(f,cut);
 }
 return {};
}
export const loadOriginalJuggoAir=opts=>core.load("air",opts),isOriginalJuggoAir=pack=>core.is("air",pack);
export const loadOriginalJuggoMotion=opts=>core.load("motion",opts);
export const loadOriginalJuggoFirstJ=opts=>core.load("j1",opts);
export const loadOriginalJuggoEncounter=opts=>core.load("encounter",opts);
export const isOriginalJuggoMotion=pack=>core.is("motion",pack);
export const isOriginalJuggoFirstJ=pack=>core.is("j1",pack);
export const isOriginalJuggoEncounter=pack=>core.is("encounter",pack);
export const loadOriginalJuggoChain=opts=>core.load("chain",opts);
export const isOriginalJuggoChain=pack=>core.is("chain",pack);
async function loadTrainingExtras(signal){
 const [juggoChain,juggoHeavy,juggoVoice,juggoDirectionJ,juggoLaunch,juggoCatch,juggoU,juggoFire,juggoMagic,juggoUpU,juggoFloor,juggoDownU,juggoAir,juggoAirDashClip,juggoThrows]=await Promise.all([loadOriginalJuggoChain({signal}),loadOriginalStockHeavyContact({signal}),loadOriginalIchigoHurtVoice({signal}),loadOriginalJuggoDirectionJ({signal}),loadOriginalLaunchImpactMedia({signal}),loadOriginalNarutoThrow1Contact({signal}),loadOriginalJuggoNeutralU({signal}),loadOriginalStockFireImpact({signal}),loadOriginalStockLightMagicHit(),loadOriginalJuggoUpU({signal}),loadOriginalNarutoAirUFloor({signal}),loadOriginalJuggoDownU({signal}),loadOriginalJuggoAir({signal}),loadOriginalAirDashClip({signal}),loadOriginalJuggoThrows({signal})]);
 const fields={juggoChain,juggoHeavy,juggoVoice,juggoDirectionJ,juggoLaunch,juggoCatch,juggoU,juggoFire,juggoMagic,juggoUpU,juggoFloor,juggoDownU,juggoAir,juggoAirDashClip,juggoThrows},ready=isOriginalJuggoThrows(juggoThrows)&&isOriginalAirDashClip(juggoAirDashClip)&&isOriginalJuggoAir(juggoAir)&&isOriginalJuggoDownU(juggoDownU)&&isOriginalJuggoUpU(juggoUpU)&&isOriginalNarutoAirUFloor(juggoFloor)&&isOriginalJuggoChain(juggoChain)&&isOriginalStockHeavyContact(juggoHeavy)&&isOriginalIchigoHurtVoice(juggoVoice)&&isOriginalJuggoDirectionJ(juggoDirectionJ)&&isOriginalLaunchImpactMedia(juggoLaunch)&&isOriginalNarutoThrow1Contact(juggoCatch)&&isOriginalJuggoNeutralU(juggoU)&&isOriginalStockFireImpact(juggoFire)&&!!juggoMagic;
 return {ready,fields:ready?fields:{},dispose(){for(const p of Object.values(fields))p?.dispose();}};
}
export const juggoStageTwo=Object.freeze([1170,1239,12,loadOriginalJuggoMotion,loadOriginalJuggoFirstJ,isOriginalJuggoMotion,isOriginalJuggoFirstJ,loadOriginalJuggoEncounter,isOriginalJuggoEncounter,loadTrainingExtras]);
export const loadOriginalJuggoDirectionJ=opts=>core.load("direction-j",opts);
export const isOriginalJuggoDirectionJ=pack=>core.is("direction-j",pack);
export const loadOriginalJuggoNeutralU=opts=>core.load("neutral-u",opts),isOriginalJuggoNeutralU=pack=>core.is("neutral-u",pack);
export const loadOriginalJuggoUpU=opts=>core.load("up-u",opts),isOriginalJuggoUpU=pack=>core.is("up-u",pack);
export const loadOriginalJuggoDownU=opts=>core.load("down-u",opts),isOriginalJuggoDownU=pack=>core.is("down-u",pack);
