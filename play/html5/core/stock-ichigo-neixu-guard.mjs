import {isOriginalIchigoNeixuEncounter} from "./original-stock-ichigo-neixu.mjs";
import {isOriginalStockLightSlashGuard} from "./original-stock-light-slash-guard.mjs";
import {NEIXU_GUARD_PROFILE,ZERO_NEIXU_GUARD_PROFILE} from "./stock-guard.mjs";
import {createTrainingLightGuard} from "./stock-training-light-guard.mjs";
const pack=e=>e?.id==="ichigo_zero"?e.zeroNeixu:e;
const valid=e=>isOriginalIchigoNeixuEncounter(e?.reactions)&&isOriginalStockLightSlashGuard(e?.neixuGuardFx);
const direct=createTrainingLightGuard({profile:NEIXU_GUARD_PROFILE,valid,hurt:1038}),changed=createTrainingLightGuard({profile:ZERO_NEIXU_GUARD_PROFILE,valid,hurt:1038});
const guard=a=>a.id==="ichigo_neixu"?direct:changed;
export const isNeixuGuard=a=>a?.actorSymbol===729&&["ichigo_neixu","ichigo_zero"].includes(a.id)&&[a.id+"-guard",a.id+"-guard-break"].includes(a.active);
export const hasNeixuGuardGrant=a=>isNeixuGuard(a)&&guard(a).hasGrant(a);
export const clearNeixuGuard=a=>isNeixuGuard(a)?{guardProfile:null,[a.id+"DefenseGrant"]:null,[a.id+"DefenseBreak"]:null,defending:false,defenseActive:false,isDefensing:false,defenseHiting:false,defenseHold:0,defenseHit:null}:{};
export function stepNeixuGuard(e,a,input,c,fixed,clear){
 if(!["ichigo_neixu","ichigo_zero"].includes(a.id)||a.actorSymbol!==729)return null;
 return guard(a).step(pack(e),a,input,c,fixed,clear);
}
export const sampleNeixuGuard=(e,a,b)=>isNeixuGuard(b)?guard(b).sample(pack(e),a,b):null;
export const resolveNeixuGuard=(e,h,a,b)=>isNeixuGuard(b)?guard(b).resolve(pack(e),h,a,b):null;
