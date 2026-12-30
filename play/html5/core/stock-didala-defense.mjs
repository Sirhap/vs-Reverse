// #524 grounded defenseType=1 guard/recovery from its signed reactions pack.
import {isOriginalDidalaReactions} from "./original-stock-didala.mjs";
import {isVerifiedOriginalNarutoGuardPack} from "./original-naruto-guard-pack.mjs";
import {DIDALA_GUARD_PROFILE} from "./stock-guard.mjs";
import {createTrainingLightGuard} from "./stock-training-light-guard.mjs";
export const isDidalaDefenseEntry=e=>e?.id==="didala"&&isOriginalDidalaReactions(e.reactions)&&isVerifiedOriginalNarutoGuardPack(e.didalaGuard);
export const {leave:leaveDidalaDefense,step:stepDidalaDefense,sample:readIchigoJAgainstDidalaGuard,resolve:resolveDidalaDefense,hasGrant:hasDidalaDefenseGrant}=createTrainingLightGuard({profile:DIDALA_GUARD_PROFILE,valid:isDidalaDefenseEntry,hurt:907});
