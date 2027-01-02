import {loadOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
import {isStockArcadeOppositeWinnerSecondStage,isStockArcadeOppositeWinnerThirdStage,isStockArcadeOppositeWinnerFourthStage,isStockArcadeOppositeWinnerFifthStage,isStockArcadeOppositeWinnerSixthStage,isStockArcadeOppositeWinnerSeventhStage,isStockArcadeOppositeWinnerEighthStage} from "./stock-arcade-winner-flow.mjs";
import {loadOriginalStockLightMagicHit} from "./original-stock-light-magic-hit.mjs";
import {loadOriginalNarutoOneTailAirJ,loadOriginalNarutoOneTailAirU} from "./original-naruto-one-tail-air.mjs";
import {loadOriginalStockNarutoReplacement} from "./original-stock-naruto-replacement.mjs";
import {loadOriginalNarutoYwDash} from "./original-stock-naruto-yw.mjs";
import {loadOriginalNarutoOneTailGuard} from "./original-naruto-one-tail-guard.mjs";
import {loadOriginalNarutoOneTailSI} from "./original-naruto-one-tail-si.mjs";
import {loadOriginalNarutoOneTailWI} from "./original-naruto-one-tail-wi.mjs";
import {loadOriginalNarutoOneTailI} from "./original-naruto-one-tail-i.mjs";
import {loadOriginalNarutoOneTailThrow2} from "./original-naruto-one-tail-throw2.mjs";
import {loadOriginalNarutoOneTailThrow1} from "./original-naruto-one-tail-throw1.mjs";
import {loadOriginalNarutoOneTailUpJ} from "./original-naruto-one-tail-up-j.mjs";
import {loadOriginalNarutoOneTailDownJ} from "./original-naruto-one-tail-down-j.mjs";
import {loadOriginalNarutoOneTailUpU} from "./original-naruto-one-tail-up-u.mjs";
import {loadOriginalNarutoOneTailDownU} from "./original-naruto-one-tail-down-u.mjs";
import {loadOriginalNarutoOneTailU} from "./original-naruto-one-tail-u.mjs";
import {loadOriginalNarutoFourTailGuard} from "./original-naruto-four-tail-guard.mjs";
import {loadOriginalNarutoFourTailAirU} from "./original-naruto-four-tail-air-u.mjs";
import {loadOriginalNarutoFourTailAirJ} from "./original-naruto-four-tail-air-j.mjs";
import {loadOriginalNarutoFourTailJump} from "./original-naruto-four-tail-jump.mjs";
import {loadOriginalNarutoFourTailDash} from "./original-naruto-four-tail-dash.mjs";
import {loadOriginalNarutoFourTailThrow2} from "./original-naruto-four-tail-throw2.mjs";
import {loadOriginalNarutoFourTailThrow1} from "./original-naruto-four-tail-throw1.mjs";
import {loadOriginalNarutoFourTailSI} from "./original-naruto-four-tail-si.mjs";
import {loadOriginalNarutoFourTailI} from "./original-naruto-four-tail-i.mjs";
import {loadOriginalNarutoFourTailWI} from "./original-naruto-four-tail-wi.mjs";
import {loadOriginalNarutoFourTailSJ} from "./original-naruto-four-tail-sj.mjs";
import {loadOriginalNarutoFourTailWU} from "./original-naruto-four-tail-wu.mjs";
import {loadOriginalNarutoFourTailWJ} from "./original-naruto-four-tail-wj.mjs";
import {loadOriginalNarutoFourTailU} from "./original-naruto-four-tail-u.mjs";
import {loadOriginalNarutoFourTailDownU} from "./original-naruto-four-tail-down-u.mjs";
import {loadOriginalNarutoFourTailWinner} from "./original-naruto-four-tail-winner.mjs";
import {loadOriginalNarutoFourTailJ4} from "./original-naruto-four-tail-j4.mjs";
import {loadOriginalMode22SasukePlayerEntry} from "./original-arcade-candidate-entry.mjs";
import {loadOriginalNarutoFourTailFirstJ} from "./original-naruto-four-tail-first-j.mjs";
import {loadOriginalNarutoFourTailMotion} from "./original-naruto-four-tail-motion.mjs";
import {loadOriginalNarutoFourTailWankai} from "./original-naruto-four-tail-wankai.mjs";
import {loadOriginalNarutoOneTailChain} from "./original-naruto-j-chain.mjs";
import {loadOriginalNarutoWankai} from "./original-naruto-wankai.mjs";
import {loadOriginalNarutoYwMotion,loadOriginalNarutoYwFirstJ,loadOriginalNarutoYwReactions} from "./original-stock-naruto-yw.mjs";
import {loadOriginalNarutoDownBisha} from "./original-naruto-down-bisha.mjs";
import {loadOriginalNarutoUpBisha} from "./original-naruto-up-bisha.mjs";
import {loadOriginalNarutoGroundBisha} from "./original-naruto-ground-bisha.mjs";
import {loadOriginalStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {loadOriginalNarutoThrow2Combat} from "./original-naruto-throw2.mjs";
import {loadOriginalNarutoThrow1,loadOriginalNarutoThrow1Contact} from "./original-naruto-throw1.mjs";
import {loadOriginalNarutoAirU,loadOriginalNarutoAirUFloor} from "./original-naruto-air-u.mjs";
import {loadOriginalNarutoAirJ} from "./original-naruto-air-j.mjs";
import {loadOriginalNarutoDownU} from "./original-naruto-down-u.mjs";
import {loadOriginalNarutoUpJ} from "./original-naruto-up-j.mjs";
import {loadOriginalStockHeavyHit} from "./original-stock-heavy-hit.mjs";
import {loadOriginalNarutoDownJCombat} from "./original-naruto-down-j.mjs";
import {loadOriginalNarutoJChain,loadOriginalNarutoJ4,loadOriginalNarutoJ4Floor} from "./original-naruto-j-chain.mjs";
import {loadOriginalNarutoGroundU} from "./original-naruto-ground-u.mjs";
import {loadOriginalStockGroundJumpFx} from "./original-stock-ground-jump-fx.mjs";
import {loadOriginalStockGuardBreakEffects} from "./original-stock-guard-break-effects.mjs";
import {loadOriginalStockLightMagicGuard} from "./original-stock-light-magic-guard.mjs";
import {readStockArcadeBleachStage,isStockArcadeBleachFirstStage,isStockArcadeNarutoFirstStage} from "./stock-arcade-mission.mjs";
import {loadOriginalStockIchigoThrow2} from "./original-stock-ichigo-throw2.mjs";
import {loadOriginalStockIchigoThrow} from "./original-stock-ichigo-throw.mjs";
// Fresh resource packs for the already supported fixed 2P fighter slots.
// This does not authenticate stage/HUD resources, unsupported fighters, or
// battle readiness. The loading executor independently checks each pack brand.
import {loadNarutoZhao3FloorMedia} from "./stock-naruto-zhao3-floor.mjs";
import {loadOriginalZhao3ContactFx} from "./original-zhao3-contact-fx.mjs";
import {loadOriginalIchigoZhao3Hurt} from "./original-ichigo-zhao3-hurt.mjs";
import {loadOriginalNarutoZhao3} from "./original-naruto-zhao3.mjs";
import {loadOriginalWalkPack, isVerifiedOriginalWalkPack} from "./original-walk-pack.mjs";
import {loadOriginalJumpPack, isVerifiedOriginalJumpPack} from "./original-jump-pack.mjs";
import {loadOriginalFirstJPack, isVerifiedOriginalFirstJPack} from "./original-first-j-pack.mjs";
import {loadOriginalSecondJPack, isVerifiedOriginalSecondJPack} from "./original-second-j-pack.mjs";
import {loadOriginalNarutoGuardPack, isVerifiedOriginalNarutoGuardPack} from "./original-naruto-guard-pack.mjs";
import {loadOriginalStockIchigoGuard} from "./original-stock-ichigo-guard.mjs";
import {loadOptionalMode22IchigoGroundU} from "./original-mode22-ichigo-ground-u.mjs";
import {loadOriginalLocal2pPack, isVerifiedOriginalLocal2pPack} from "./original-local-2p-pack.mjs";

// Exact manifest releases used in preview.mjs. Never take pins, URLs,
// fetchers, or decoders from a job or unverified manifest.
const plans = [
  ["walk", loadOriginalWalkPack, isVerifiedOriginalWalkPack, "cb318d6a5e6a3cdeb35fbcd7155a797bd81e795afcddb9413f0610cd19c984ed"],
  ["jump", loadOriginalJumpPack, isVerifiedOriginalJumpPack, "7de3d20780d96d6ebd6f611d51e89839aec2c7f3df93fabeeee71dcc41b92519"],
  ["basic", loadOriginalFirstJPack, isVerifiedOriginalFirstJPack, "88dd8dfaae1643743c106de2c3d9eb718f64b1e983711eb78bb38901f4fdbe0e"],
  ["chain", loadOriginalSecondJPack, isVerifiedOriginalSecondJPack, "1396b199719a19af7ae3df578f2acd0c124e8386f09397666ca7fabb225d2e4e"],
  ["guard", loadOriginalNarutoGuardPack, isVerifiedOriginalNarutoGuardPack, "1339f2237180880c63c33eb9f08d9dcbfe22fbf65832be76a16745ce9727d43b"],
  ["reciprocal", loadOriginalLocal2pPack, isVerifiedOriginalLocal2pPack, "3a4a526a6eade85cbfb061a0b91ef979445b7f9d7213f9b008504820536b57ff"],
];

const ICHIGO_GUARD_LOAD_BUDGET_MS = 2500;

async function loadOptionalIchigoGuard(signal) {
  if (signal?.aborted) return null;
  const deadline = new AbortController();
  const cancel = () => deadline.abort();
  signal?.addEventListener("abort", cancel, {once:true});
  const abandoned = new Promise(resolve => {
    deadline.signal.addEventListener("abort", () => resolve(null), {once:true});
  });
  const timer = setTimeout(cancel, ICHIGO_GUARD_LOAD_BUDGET_MS);
  try {
    // The remaining required actors must not wait on optional decode, even
    // if an in-flight createImageBitmap cannot itself be canceled.
    return await Promise.race([loadOriginalStockIchigoGuard({signal:deadline.signal}), abandoned]);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", cancel);
  }
}

export async function loadOriginalMode21FighterPacks({id,seat,mode,signal,ichigoGuard=false,ichigoGroundU=false,ichigoGroundUContact=false,ichigoThrow=false,narutoZhao3=false,mission=null,trainingNarutoThrow1=false} = {}) {
  if(mode===22&&id==="sasuke"&&seat===1){const candidate=await loadOriginalMode22SasukePlayerEntry({id,seat,mode,signal});return candidate?Object.freeze({candidate}):null;}
  const arcadeNaruto=isStockArcadeBleachFirstStage(mission)||(isStockArcadeOppositeWinnerSecondStage(mission)||isStockArcadeOppositeWinnerThirdStage(mission)||isStockArcadeOppositeWinnerFourthStage(mission)||isStockArcadeOppositeWinnerFifthStage(mission)||isStockArcadeOppositeWinnerSixthStage(mission)||isStockArcadeOppositeWinnerSeventhStage(mission)||isStockArcadeOppositeWinnerEighthStage(mission))&&!!readStockArcadeBleachStage(mission);
  if (!((id === "ichigo" && seat === 1) || (id === "naruto" && (seat === 2 || seat===1&&arcadeNaruto))) || signal?.aborted) return null;
  // Await all results before disposal so that a late successful neighboring
  // request cannot leak bitmaps after a cancellation or a failed admission.
  const magicGuardNeeded=id==="naruto"&&seat===1&&arcadeNaruto;
  const airUFloorPromise=magicGuardNeeded?loadOriginalNarutoAirUFloor({signal}):null;
  const airUPromise=magicGuardNeeded?loadOriginalNarutoAirU({signal}):null;
  const transformPromise=magicGuardNeeded?loadOriginalNarutoWankai({signal}):null;
  const formPromise=magicGuardNeeded?loadOriginalNarutoYwMotion({signal}):null;
  const formUpUPromise=magicGuardNeeded?loadOriginalNarutoOneTailUpU({signal}):null;
  const formReplacementPromise=magicGuardNeeded?loadOriginalStockNarutoReplacement({signal}):null;
  const formSIPromise=magicGuardNeeded?loadOriginalNarutoOneTailSI({signal}):null;
  const formWIPromise=magicGuardNeeded?loadOriginalNarutoOneTailWI({signal}):null;
  const formIPromise=magicGuardNeeded?loadOriginalNarutoOneTailI({signal}):null;
  const formThrow2Promise=magicGuardNeeded?loadOriginalNarutoOneTailThrow2({signal}):null;
  const formThrow1Promise=magicGuardNeeded?loadOriginalNarutoOneTailThrow1({signal}):null;
  const formUpJPromise=magicGuardNeeded?loadOriginalNarutoOneTailUpJ({signal}):null;
  const formDownJPromise=magicGuardNeeded?loadOriginalNarutoOneTailDownJ({signal}):null;
  const formDownUPromise=magicGuardNeeded?loadOriginalNarutoOneTailDownU({signal}):null;
  const formUPromise=magicGuardNeeded?loadOriginalNarutoOneTailU({signal}):null;
  const formDashPromise=magicGuardNeeded?loadOriginalNarutoYwDash({signal}):null;
  const formGuardPromise=magicGuardNeeded?loadOriginalNarutoOneTailGuard({signal}):null;
  const fourGuardPromise=magicGuardNeeded?loadOriginalNarutoFourTailGuard({signal}):null;
  const oneAirJPromise=magicGuardNeeded?loadOriginalNarutoOneTailAirJ({signal}):null,oneAirUPromise=magicGuardNeeded?loadOriginalNarutoOneTailAirU({signal}):null;
  const fourAirUPromise=magicGuardNeeded?loadOriginalNarutoFourTailAirU({signal}):null;
  const fourAirJPromise=magicGuardNeeded?loadOriginalNarutoFourTailAirJ({signal}):null;
  const fourJumpPromise=magicGuardNeeded?loadOriginalNarutoFourTailJump({signal}):null;
  const fourDashPromise=magicGuardNeeded?loadOriginalNarutoFourTailDash({signal}):null;
  const fourThrow2Promise=magicGuardNeeded?loadOriginalNarutoFourTailThrow2({signal}):null;
  const fourThrow1Promise=magicGuardNeeded?loadOriginalNarutoFourTailThrow1({signal}):null;
  const fourSIPromise=magicGuardNeeded?loadOriginalNarutoFourTailSI({signal}):null;
  const fourIPromise=magicGuardNeeded?loadOriginalNarutoFourTailI({signal}):null;
  const fourWIPromise=magicGuardNeeded?loadOriginalNarutoFourTailWI({signal}):null;
  const fourSJPromise=magicGuardNeeded?loadOriginalNarutoFourTailSJ({signal}):null;
  const fourWUPromise=magicGuardNeeded?loadOriginalNarutoFourTailWU({signal}):null;
  const fourWJPromise=magicGuardNeeded?loadOriginalNarutoFourTailWJ({signal}):null;
  const fourUPromise=magicGuardNeeded?loadOriginalNarutoFourTailU({signal}):null;
  const fourDownUPromise=magicGuardNeeded?loadOriginalNarutoFourTailDownU({signal}):null;
  const fourWinnerPromise=magicGuardNeeded?loadOriginalNarutoFourTailWinner({signal}):null;
  const fourJ4Promise=magicGuardNeeded?loadOriginalNarutoFourTailJ4({signal}):null;
  const fourJPromise=magicGuardNeeded?loadOriginalNarutoFourTailFirstJ({signal}):null;
  const fourPromise=magicGuardNeeded?loadOriginalNarutoFourTailWankai({signal}):null,fourMotionPromise=magicGuardNeeded?loadOriginalNarutoFourTailMotion({signal}):null;
  const formChainPromise=magicGuardNeeded?loadOriginalNarutoOneTailChain({signal}):null;
  const formJPromise=magicGuardNeeded?loadOriginalNarutoYwFirstJ({signal}):null;
  const formHurtPromise=magicGuardNeeded?loadOriginalNarutoYwReactions({signal}):null;
  const superPromise=magicGuardNeeded?loadOriginalNarutoDownBisha({signal}):null,upperPromise=magicGuardNeeded?loadOriginalNarutoUpBisha({signal}):null,bishaPromise=(magicGuardNeeded||narutoZhao3&&id==="naruto"&&seat===2)?loadOriginalNarutoGroundBisha({signal}):null,cutInPromise=(magicGuardNeeded||narutoZhao3&&id==="naruto"&&seat===2)?loadOriginalStockBishaCutIn({signal}):null;
  const throw2Promise=magicGuardNeeded?loadOriginalNarutoThrow2Combat({signal}):null;
  const trainingThrow1=trainingNarutoThrow1===true&&id==="naruto"&&seat===2;
  const throw1Promise=magicGuardNeeded||trainingThrow1?loadOriginalNarutoThrow1({signal,trainingTargetVoice:trainingThrow1}):null,throw1ContactPromise=magicGuardNeeded?loadOriginalNarutoThrow1Contact({signal}):null;
  const bishaLightPromise=narutoZhao3&&id==="naruto"&&seat===2?loadOriginalStockLightMagicHit():null;
  const airJPromise=(magicGuardNeeded||narutoZhao3&&id==="naruto"&&seat===2)?loadOriginalNarutoAirJ({signal}):null;
  const downUPromise=magicGuardNeeded?loadOriginalNarutoDownU({signal}):null;
  const upPromise=(magicGuardNeeded||mode===20&&id==="naruto"&&seat===2&&isStockArcadeNarutoFirstStage(mission))?loadOriginalNarutoUpJ({signal}):null;
  const downPromise=magicGuardNeeded?loadOriginalNarutoDownJCombat({signal}):null;
  const j4FloorPromise=magicGuardNeeded?loadOriginalNarutoJ4Floor({signal}):null;
  const arcadeCpuChain=mode===20&&id==="naruto"&&seat===2&&isStockArcadeNarutoFirstStage(mission);
  const j4Promise=magicGuardNeeded||arcadeCpuChain?loadOriginalNarutoJ4({signal}):null,heavyPromise=magicGuardNeeded?loadOriginalStockHeavyHit():null;
  const chainPromise=magicGuardNeeded||arcadeCpuChain?loadOriginalNarutoJChain({signal}):null;
  const uPromise=(magicGuardNeeded||arcadeCpuChain||narutoZhao3&&id==="naruto"&&seat===2)?loadOriginalNarutoGroundU({signal}):null;
  const magicGuard=magicGuardNeeded?loadOriginalStockLightMagicGuard({signal}):null;
  const guardBreak=magicGuardNeeded?loadOriginalStockGuardBreakEffects({signal}):null;
  const jumpFx=magicGuardNeeded||arcadeCpuChain?loadOriginalStockGroundJumpFx({air:true}):null;
  const arcadeZhao3=mode===20&&isStockArcadeNarutoFirstStage(mission);
  const skill=(narutoZhao3||magicGuardNeeded||arcadeZhao3)&&id==="naruto"?loadOriginalNarutoZhao3({signal}):null;
  const floor=(narutoZhao3||arcadeZhao3)&&id==="ichigo"?loadNarutoZhao3FloorMedia({signal}):null;
  const contact=(narutoZhao3||arcadeZhao3)&&id==="naruto"?loadOriginalZhao3ContactFx({signal}):null;
  const victim=(narutoZhao3||arcadeZhao3)&&id==="ichigo"?loadOriginalIchigoZhao3Hurt({signal}):null;
  const hurtVoice=arcadeZhao3&&id==="ichigo"&&seat===1?loadOriginalIchigoHurtVoice({signal}):null;
  const optionalThrow2=ichigoThrow&&id==="ichigo"?loadOriginalStockIchigoThrow2({signal}):null;
  const optionalThrow=ichigoThrow&&id==="ichigo"?loadOriginalStockIchigoThrow({signal}):null;
  const optionalGroundU=ichigoGroundU&&id==="ichigo"?loadOptionalMode22IchigoGroundU(signal,{contact:ichigoGroundUContact}):null;
  const optionalGuard = ichigoGuard && id === "ichigo" ? loadOptionalIchigoGuard(signal) : null;
  const outcomes = await Promise.allSettled(plans.map(async ([name,load,verify,expectedManifestSha256]) => {
    const pack = await load({expectedManifestSha256,signal});
    if (!verify(pack)) throw new Error("Native fighter pack not admitted");
    return [name,pack];
  }));
  const packs = outcomes.filter(result => result.status === "fulfilled").map(result => result.value);
  const airUFloor=await airUFloorPromise;if(airUFloor)packs.push(["narutoAirUFloor",airUFloor]);
  const airU=await airUPromise;if(airU)packs.push(["narutoAirU",airU]);
  const formUpU=await formUpUPromise;if(formUpU)packs.push(["narutoFormUpU",formUpU]);
  const formReplacement=await formReplacementPromise;if(formReplacement)packs.push(["narutoFormReplacement",formReplacement]);
  const formSI=await formSIPromise;if(formSI)packs.push(["narutoFormSI",formSI]);
  const formWI=await formWIPromise;if(formWI)packs.push(["narutoFormWI",formWI]);
  const formI=await formIPromise;if(formI)packs.push(["narutoFormI",formI]);
  const formThrow2=await formThrow2Promise;if(formThrow2)packs.push(["narutoFormThrow2",formThrow2]);
  const formThrow1=await formThrow1Promise;if(formThrow1)packs.push(["narutoFormThrow1",formThrow1]);
  const formUpJ=await formUpJPromise;if(formUpJ)packs.push(["narutoFormUpJ",formUpJ]);
  const formDownJ=await formDownJPromise;if(formDownJ)packs.push(["narutoFormDownJ",formDownJ]);
  const formDownU=await formDownUPromise;if(formDownU)packs.push(["narutoFormDownU",formDownU]);
  const formU=await formUPromise;if(formU)packs.push(["narutoFormU",formU]);
  const formDash=await formDashPromise;if(formDash)packs.push(["narutoFormDash",formDash]);
  const formGuard=await formGuardPromise;if(formGuard)packs.push(["narutoFormGuard",formGuard]);
  const fourGuard=await fourGuardPromise;if(fourGuard)packs.push(["narutoFourGuard",fourGuard]);
  const oneAirJ=await oneAirJPromise,oneAirU=await oneAirUPromise;if(oneAirJ)packs.push(["narutoFormAirJ",oneAirJ]);if(oneAirU)packs.push(["narutoFormAirU",oneAirU]);
  const fourAirU=await fourAirUPromise;if(fourAirU)packs.push(["narutoFourAirU",fourAirU]);
  const fourAirJ=await fourAirJPromise;if(fourAirJ)packs.push(["narutoFourAirJ",fourAirJ]);
  const fourJump=await fourJumpPromise;if(fourJump)packs.push(["narutoFourJump",fourJump]);
  const fourDash=await fourDashPromise;if(fourDash)packs.push(["narutoFourDash",fourDash]);
  const fourThrow2=await fourThrow2Promise;if(fourThrow2)packs.push(["narutoFourThrow2",fourThrow2]);
  const fourThrow1=await fourThrow1Promise;if(fourThrow1)packs.push(["narutoFourThrow1",fourThrow1]);
  const fourSI=await fourSIPromise;if(fourSI)packs.push(["narutoFourSI",fourSI]);
  const fourI=await fourIPromise;if(fourI)packs.push(["narutoFourI",fourI]);
  const fourWI=await fourWIPromise;if(fourWI)packs.push(["narutoFourWI",fourWI]);
  const fourSJ=await fourSJPromise;if(fourSJ)packs.push(["narutoFourSJ",fourSJ]);
  const fourWU=await fourWUPromise;if(fourWU)packs.push(["narutoFourWU",fourWU]);
  const fourWJ=await fourWJPromise;if(fourWJ)packs.push(["narutoFourWJ",fourWJ]);
  const fourU=await fourUPromise;if(fourU)packs.push(["narutoFourU",fourU]);
  const fourDownU=await fourDownUPromise;if(fourDownU)packs.push(["narutoFourDownU",fourDownU]);
  const fourWinner=await fourWinnerPromise;if(fourWinner)packs.push(["narutoFourWinner",fourWinner]);
  const fourJ4=await fourJ4Promise;if(fourJ4)packs.push(["narutoFourJ4",fourJ4]);
  const fourJ=await fourJPromise;if(fourJ)packs.push(["narutoFourJ",fourJ]);
  const four=await fourPromise,fourMotion=await fourMotionPromise;if(four)packs.push(["narutoFourTail",four]);if(fourMotion)packs.push(["narutoFourMotion",fourMotion]);
  const transform=await transformPromise,form=await formPromise,formChain=await formChainPromise,formJ=await formJPromise,formHurt=await formHurtPromise;if(formChain)packs.push(["narutoFormChain",formChain]);if(formHurt)packs.push(["narutoFormHurt",formHurt]);if(formJ)packs.push(["narutoFormJ",formJ]);if(transform)packs.push(["narutoWankai",transform]);if(form)packs.push(["narutoFormMotion",form]);
  const superPack=await superPromise;if(superPack)packs.push(["narutoDownBisha",superPack]);
  const upper=await upperPromise;if(upper)packs.push(["narutoUpperBisha",upper]);
  const bishaLight=await bishaLightPromise;if(bishaLight)packs.push(["narutoBishaLightHit",bishaLight]);
  const bisha=await bishaPromise,cutIn=await cutInPromise;if(bisha)packs.push(["narutoGroundBisha",bisha]);if(cutIn)packs.push(["narutoCutIn",cutIn]);
  const throw2=await throw2Promise;if(throw2)packs.push(["narutoThrow2",throw2]);
  const throw1=await throw1Promise,throw1Contact=await throw1ContactPromise;if(throw1)packs.push(["narutoThrow1",throw1]);if(throw1Contact)packs.push(["narutoThrow1Contact",throw1Contact]);
  const airJ=await airJPromise;if(airJ)packs.push(["narutoAirJ",airJ]);
  const downU=await downUPromise;if(downU)packs.push(["narutoDownU",downU]);
  const up=await upPromise;if(up)packs.push(["narutoUpJ",up]);
  const down=await downPromise;if(down)packs.push(["narutoDownJ",down]);
  const j4Floor=await j4FloorPromise;if(j4Floor)packs.push(["narutoJ4Floor",j4Floor]);
  const j4=await j4Promise,heavyHit=await heavyPromise;if(j4)packs.push(["narutoJ4",j4]);if(heavyHit)packs.push(["narutoJ4Heavy",heavyHit]);
  const narutoChain=await chainPromise;if(narutoChain)packs.push(["narutoChain",narutoChain]);
  const u=await uPromise;if(u)packs.push(["narutoGroundU",u]);
  const magic=await magicGuard;if(magic)packs.push(["magicGuard",magic]);
  const broken=await guardBreak;if(broken)packs.push(["guardBreak",broken]);
  const jump=await jumpFx;if(jump)packs.push(["arcadeJumpFx",jump]);
  const guard = await optionalGuard;
  if (guard) packs.push(["ichigoGuard",guard]);
  const thrown2=await optionalThrow2;if(thrown2)packs.push(["ichigoThrow2",thrown2]);
  const thrown=await optionalThrow;if(thrown)packs.push(["ichigoThrow",thrown]);
  const groundU=await optionalGroundU;
  if(groundU)packs.push(["ichigoGroundU",groundU]);
  const fall=await floor;
  if(fall)packs.push(["zhao3Floor",fall]);
  const fx=await contact;
  if(fx)packs.push(["zhao3Fx",fx]);
  const hurt=await victim;
  if(hurt)packs.push(["zhao3Hurt",hurt]);
  const ordinaryVoice=await hurtVoice;if(ordinaryVoice)packs.push(["arcadeIchigoHurtVoice",ordinaryVoice]);
  const zhao3=await skill;
  if(zhao3)packs.push(["narutoZhao3",zhao3]);
  if (arcadeCpuChain&&(!narutoChain||!j4||!up)||arcadeZhao3&&(id==="ichigo"&&(!fall||!hurt||seat===1&&!ordinaryVoice)||id==="naruto"&&(!fx||!zhao3))||(narutoZhao3&&id==="naruto"&&seat===2&&(!bisha||!cutIn||!bishaLight))||magicGuardNeeded&&(!formReplacement||!formSI||!formWI||!formI||!formThrow2||!formThrow1||!formUpJ||!formDownJ||!formUpU||!formDownU||!formU||!formDash||!formGuard||!fourGuard||!oneAirJ||!oneAirU||!fourAirU||!fourAirJ||!fourJump||!fourDash||!fourThrow2||!fourThrow1||!fourSI||!fourI||!fourWI||!fourSJ||!fourWU||!fourWJ||!fourU||!fourDownU||!fourWinner||!fourJ4||!fourJ||!four||!fourMotion||!transform||!form||!formJ||!formChain||!formHurt||!superPack||!upper||!bisha||!cutIn||!throw2||!throw1||!throw1Contact||!airUFloor||!airU||!airJ||!zhao3||!downU||!up||!down||!j4Floor||!j4||!heavyHit||!narutoChain||!u||!magic||!broken||!jump) || packs.length !== plans.length + Number(bishaLight!=null)+ Number(formReplacement!=null)+Number(formSI!=null)+Number(formWI!=null)+Number(formI!=null)+Number(formThrow2!=null)+Number(formThrow1!=null)+Number(formUpJ!=null)+Number(formDownJ!=null)+Number(formUpU!=null)+Number(formDownU!=null)+Number(formU!=null)+Number(formDash!=null)+Number(formGuard!=null)+Number(fourGuard!=null)+Number(oneAirJ!=null)+Number(oneAirU!=null)+Number(fourAirU!=null)+Number(fourAirJ!=null)+Number(fourJump!=null)+Number(fourDash!=null)+Number(fourThrow2!=null)+Number(fourThrow1!=null)+Number(fourSI!=null)+Number(fourI!=null)+Number(fourWI!=null)+Number(fourSJ!=null)+Number(fourWU!=null)+Number(fourWJ!=null)+Number(fourU!=null)+Number(fourDownU!=null)+Number(fourWinner!=null)+Number(fourJ4!=null)+Number(fourJ!=null)+Number(four!=null)+Number(fourMotion!=null)+Number(transform!=null)+Number(form!=null)+Number(formJ!=null)+Number(formChain!=null)+Number(formHurt!=null)+Number(superPack!=null)+Number(upper!=null)+Number(bisha!=null)+Number(cutIn!=null)+Number(throw2!=null)+Number(throw1!=null)+Number(throw1Contact!=null)+Number(airUFloor!=null)+Number(airU!=null)+Number(airJ!=null)+Number(downU!=null)+Number(up!=null)+Number(down!=null)+Number(j4Floor!=null)+Number(j4!=null)+Number(heavyHit!=null)+Number(narutoChain!=null) + Number(u!=null) + Number(magic != null)+Number(broken!=null)+Number(jump!=null) + Number(fall != null) + Number(fx != null) + Number(hurt != null) + Number(ordinaryVoice != null) + Number(zhao3 != null) + Number(guard != null) + Number(groundU != null) + Number(thrown != null) + Number(thrown2 != null) || signal?.aborted) {
    for (const [,pack] of packs) pack.dispose();
    return null;
  }
  return Object.freeze(Object.fromEntries(packs));
}
