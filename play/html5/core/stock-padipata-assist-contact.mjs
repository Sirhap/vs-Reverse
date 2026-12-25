import {isTrainingPadipataAssistResources} from "./original-training-padipata-assist-resources.mjs";
import {createTrainingHeavyAssistContact} from "./stock-assist-heavy-guard-contact.mjs";
export const PADIPATA_ASSIST_HIT=Object.freeze({id:"atm1",power:150,hitType:5,hitx:5,hity:0,hurtTime:500,hurtType:1,isBreakDef:true});
const branch=createTrainingHeavyAssistContact({isPack:isTrainingPadipataAssistResources,actorKind:"padipata-assist",hitVO:PADIPATA_ASSIST_HIT,
 breakActive:"padipata-guard-break",holdKey:"padipataBreakHold",resumeKey:"padipataResume"});
export const sampleTrainingPadipataContact=branch.sample,isTrainingPadipataFlyHit=branch.isFlyHit,applyTrainingPadipataGuard=branch.applyGuard,stepPadipataGuardBreak=branch.stepGuardBreak;
