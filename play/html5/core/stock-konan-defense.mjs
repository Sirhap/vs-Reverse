// #561 original F928/931/934, defenseType 1. Reuse shared source guard.
import {isOriginalKonanEncounter} from "./original-stock-konan.mjs";
import {isVerifiedOriginalNarutoGuardPack} from "./original-naruto-guard-pack.mjs";
import {isOriginalStockGuardBreakEffects} from "./original-stock-guard-break-effects.mjs";
import {ARCADE_ENEMY_GUARD_PROFILES} from "./stock-guard.mjs";
import {createTrainingLightGuard} from "./stock-training-light-guard.mjs";
export const isKonanDefenseEntry=e=>e?.id==="konan"&&isOriginalKonanEncounter(e.reactions)&&isVerifiedOriginalNarutoGuardPack(e.konanGuard)&&isOriginalStockGuardBreakEffects(e.konanType5);
export const {leave:leaveKonanDefense,step:stepKonanDefense,sample:readIchigoJAgainstKonanGuard,resolve:resolveKonanDefense,hasGrant:hasKonanDefenseGrant,consumeGrant:consumeKonanDefenseGrant}=createTrainingLightGuard({profile:ARCADE_ENEMY_GUARD_PROFILES.konan,valid:isKonanDefenseEntry,hurt:946,strictReceipt:true});
