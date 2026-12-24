import {isTrainingKenpachiAssistResources} from "./original-training-kenpachi-assist-resources.mjs";
import {createTrainingHeavyAssistContact} from "./stock-assist-heavy-guard-contact.mjs";
export const KENPACHI_ASSIST_HIT=Object.freeze({id:"atm1",power:100,hitType:5,hitx:15,hity:0,hurtTime:0,hurtType:1,isBreakDef:true});
const branch=createTrainingHeavyAssistContact({isPack:isTrainingKenpachiAssistResources,actorKind:"kenpachi-assist",hitVO:KENPACHI_ASSIST_HIT,
 breakActive:"kenpachi-guard-break",holdKey:"kenpachiBreakHold",resumeKey:"kenpachiResume"});
export const sampleTrainingKenpachiContact=branch.sample,isTrainingKenpachiFlyHit=branch.isFlyHit,applyTrainingKenpachiGuard=branch.applyGuard,stepKenpachiGuardBreak=branch.stepGuardBreak;
