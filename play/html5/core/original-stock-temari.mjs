import {loadOriginalStockGuardBreakEffects,isOriginalStockGuardBreakEffects} from "./original-stock-guard-break-effects.mjs";
import {loadOriginalIchigoZhao3Hurt,isVerifiedOriginalIchigoZhao3Hurt} from "./original-ichigo-zhao3-hurt.mjs";
import {loadOriginalGroundKoArt,isVerifiedOriginalGroundKoArt} from "./original-ground-ko-art.mjs";
import {loadNarutoZhao3FloorMedia,isOriginalZhao3Floor} from "./stock-naruto-zhao3-floor.mjs";
import {loadOriginalStockHeavyContact,isOriginalStockHeavyContact} from "./original-stock-heavy-hit.mjs";
import {loadOriginalIchigoHurtVoice,isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
import {createBaseRivalMedia} from "./original-base-rival-media.mjs";
const core=createBaseRivalMedia("temari",505,Object.freeze({
 "up-j":"6a4aa8c5f4c48be626ecad28a9e032450efc8f36f8fbc2a848bd0cd5107a33a7",
 "down-j":"b59068fac8ebb6b7d12d5a234ec4186c69c79d13450e39eff76f300db5f0a882",
 chain:"932aa747dfdf10dbfceffd4b559dc760c9415821e074f7e15b82ff41992ec728",
 motion:"68a860533937cd132aead12a845018701c346cb25db0d36a7c557a860e407e94",
 encounter:"fc718433100bec9601221737436829e2bf0c65b9d6ef46b24f117cf28c36e8ae",
 j1:"fc0012984b1297e4fbc820e366fa293163481142056229eb3664edbbeb777273",
}));
export const isOriginalTemariMotion=pack=>core.is("motion",pack);
export const isOriginalTemariFirstJ=pack=>core.is("j1",pack);
export const loadOriginalTemariMotion=opts=>core.load("motion",opts);
export const loadOriginalTemariFirstJ=opts=>core.load("j1",opts);
export const loadOriginalTemariEncounter=opts=>core.load("encounter",opts);
export const isOriginalTemariEncounter=pack=>core.is("encounter",pack);
export const loadOriginalTemariChain=opts=>core.load("chain",opts);
export const isOriginalTemariChain=pack=>core.is("chain",pack);
export async function temariStageTwo(signal){
 const [temariChain,temariHeavy,temariVoice,temariDownJ,temariUpJ,temariType5,fly,ko,floor]=await Promise.all([loadOriginalTemariChain({signal}),loadOriginalStockHeavyContact({signal}),loadOriginalIchigoHurtVoice({signal}),loadOriginalTemariDownJ({signal}),loadOriginalTemariUpJ({signal}),loadOriginalStockGuardBreakEffects({signal}),loadOriginalIchigoZhao3Hurt({signal}),loadOriginalGroundKoArt(),loadNarutoZhao3FloorMedia({signal})]);
 return {ready:isOriginalTemariChain(temariChain)&&isOriginalStockHeavyContact(temariHeavy)&&isOriginalIchigoHurtVoice(temariVoice)&&isOriginalTemariDownJ(temariDownJ)&&isOriginalTemariUpJ(temariUpJ)&&isOriginalStockGuardBreakEffects(temariType5)&&isVerifiedOriginalIchigoZhao3Hurt(fly)&&isVerifiedOriginalGroundKoArt(ko)&&isOriginalZhao3Floor(floor),fields:{temariChain,temariHeavy,temariVoice,temariDownJ,temariUpJ,temariType5,temariLaunch:{fly,ko,floor}},dispose:()=>{temariChain?.dispose();temariHeavy?.dispose();temariVoice?.dispose();temariDownJ?.dispose();temariUpJ?.dispose();temariType5?.dispose();fly?.dispose();floor?.dispose();for(const im of Object.values(ko?.images??{}))im.close();}};
}
export const loadOriginalTemariDownJ=opts=>core.load("down-j",opts),isOriginalTemariDownJ=pack=>core.is("down-j",pack);
export const loadOriginalTemariUpJ=opts=>core.load("up-j",opts),isOriginalTemariUpJ=pack=>core.is("up-j",pack);
