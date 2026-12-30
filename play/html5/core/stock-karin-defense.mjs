// Original #425 F965–972; the marker/defenseType already serves the
// separately admitted stock CPU guard. The common kernel owns chip, energy,
// rear/startup exclusions, and the native held/recovery callbacks.
import {isOriginalKarinReactions} from "./original-stock-karin.mjs";
import {isVerifiedOriginalNarutoGuardPack} from "./original-naruto-guard-pack.mjs";
import {ARCADE_ENEMY_GUARD_PROFILES} from "./stock-guard.mjs";
import {createTrainingLightGuard} from "./stock-training-light-guard.mjs";
export const isKarinDefenseEntry=e=>e?.id==="karin"&&isOriginalKarinReactions(e.reactions)&&isVerifiedOriginalNarutoGuardPack(e.karinGuard);
export const karinDefense=createTrainingLightGuard({profile:ARCADE_ENEMY_GUARD_PROFILES.karin,valid:isKarinDefenseEntry,hurt:989});
export const hasKarinDefenseGrant=karinDefense.hasGrant;
export const isKarinDefenseActor=a=>a?.id==="karin"&&["karin-guard","karin-guard-break"].includes(a.active);
export const clearKarinDefense=a=>isKarinDefenseActor(a)?{guardProfile:null,karinDefenseGrant:null,karinDefenseBreak:null,karinDefenseResume:false,
 defending:false,defenseActive:false,isDefensing:false,defenseHiting:false,defenseHold:0,defenseHit:null}:{};
