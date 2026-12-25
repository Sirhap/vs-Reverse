import {isTrainingYamamotoAssistResources} from "./original-training-yamamoto-assist-resources.mjs";
import {createTrainingHeavyAssistContact} from "./stock-assist-heavy-guard-contact.mjs";
export const YAMAMOTO_ASSIST_HIT=Object.freeze({id:"atm1",power:200,hitType:7,hitx:5,hity:-10,hurtTime:0,hurtType:1,isBreakDef:true});
const branch=createTrainingHeavyAssistContact({isPack:isTrainingYamamotoAssistResources,actorKind:"yamamoto-assist",hitVO:YAMAMOTO_ASSIST_HIT,
 breakActive:"yamamoto-guard-break",holdKey:"yamamotoBreakHold",resumeKey:"yamamotoResume"});
export const sampleTrainingYamamotoContact=branch.sample,isTrainingYamamotoFlyHit=branch.isFlyHit,applyTrainingYamamotoGuard=branch.applyGuard,stepYamamotoGuardBreak=branch.stepGuardBreak;
