// #387 training guard uses its own signed reaction artwork and exact body placement.
import {isOriginalUryuuEncounter} from "./original-stock-uryuu.mjs";
import {isVerifiedOriginalNarutoGuardPack} from "./original-naruto-guard-pack.mjs";
import {URYUU_GUARD_PROFILE} from "./stock-guard.mjs";
import {createTrainingLightGuard} from "./stock-training-light-guard.mjs";
export const isUryuuDefenseEntry=e=>e?.id==="uryuu"&&isVerifiedOriginalNarutoGuardPack(e.uryuuGuard)&&isOriginalUryuuEncounter(e.reactions);
export const uryuuGuard=createTrainingLightGuard({profile:URYUU_GUARD_PROFILE,valid:isUryuuDefenseEntry,hurt:985});
export const clearUryuuGuard=a=>a.active==="uryuu-guard"?{guardProfile:null,uryuuDefenseGrant:null,defending:false,defenseActive:false,isDefensing:false,defenseHiting:false,defenseHold:0,defenseHit:null}:{};
