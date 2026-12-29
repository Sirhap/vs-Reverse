// Original Ulquiorra #373 guard and hurt actors; only the common Type1 defense clock is shared.
import {isOriginalUlquiorraReactions} from "./original-stock-ulquiorra.mjs";
import {isOriginalChadGuard} from "./original-stock-chad-guard.mjs";
import {ULQUIORRA_GUARD_PROFILE} from "./stock-guard.mjs";
import {createTrainingLightGuard} from "./stock-training-light-guard.mjs";
export const isUlquiorraDefenseEntry=e=>e?.id==="ulquiorra"&&isOriginalChadGuard(e.ulquiorraGuard)&&isOriginalUlquiorraReactions(e.reactions);
export const {leave:leaveUlquiorraDefense,step:stepUlquiorraDefense,sample:readIchigoJAgainstUlquiorraGuard,resolve:resolveUlquiorraDefense,hasGrant:hasUlquiorraDefenseGrant}=createTrainingLightGuard({profile:ULQUIORRA_GUARD_PROFILE,valid:isUlquiorraDefenseEntry,hurt:831});
