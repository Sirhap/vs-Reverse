import {isTrainingYinAssistResources} from "./original-training-yin-assist-resources.mjs";
import {createTrainingHeavyAssistContact} from "./stock-assist-heavy-guard-contact.mjs";
export const YIN_ASSIST_HIT=Object.freeze({id:"atm1",power:150,hitType:5,hitx:10,hity:0,hurtTime:0,hurtType:1,isBreakDef:true});
const branch=createTrainingHeavyAssistContact({isPack:isTrainingYinAssistResources,actorKind:"yin-assist",hitVO:YIN_ASSIST_HIT,
 breakActive:"yin-guard-break",holdKey:"yinBreakHold",resumeKey:"yinResume"});
export const sampleTrainingYinContact=branch.sample,isTrainingYinFlyHit=branch.isFlyHit,applyTrainingYinGuard=branch.applyGuard,stepYinGuardBreak=branch.stepGuardBreak;
