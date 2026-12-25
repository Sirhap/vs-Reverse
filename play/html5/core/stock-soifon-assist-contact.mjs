import {isTrainingSoifonAssistResources} from "./original-training-soifon-assist-resources.mjs";
import {createTrainingHeavyAssistContact} from "./stock-assist-heavy-guard-contact.mjs";
export const SOIFON_ASSIST_HIT=Object.freeze({id:"atm1",power:150,hitType:7,hitx:15,hity:-8,hurtTime:0,hurtType:1,isBreakDef:true});
const branch=createTrainingHeavyAssistContact({isPack:isTrainingSoifonAssistResources,actorKind:"soifon-assist",hitVO:SOIFON_ASSIST_HIT,
 ownerQiRate:0,breakActive:"soifon-guard-break",holdKey:"soifonBreakHold",resumeKey:"soifonResume"});
export const sampleTrainingSoifonContact=branch.sample,isTrainingSoifonFlyHit=branch.isFlyHit,applyTrainingSoifonGuard=branch.applyGuard,stepSoifonGuardBreak=branch.stepGuardBreak;
