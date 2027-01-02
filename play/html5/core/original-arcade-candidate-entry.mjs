import {loadOriginalEnhancedKoBackground} from "./original-stock-enhanced-ko-background.mjs";
import {loadOriginalSakuraGroundBisha,isOriginalSakuraGroundBisha} from "./original-stock-sakura-ground-bisha.mjs";
import {loadOriginalSakuraBishaFace1,isOriginalSakuraBishaFace1} from "./original-stock-sakura-bisha-face1.mjs";
import {loadOriginalStockSakuraJ3,isOriginalStockSakuraJ3} from "./original-stock-sakura-j3.mjs";
import {loadOriginalSakuraZhao1,isOriginalSakuraZhao1} from "./original-stock-sakura-zhao1.mjs";
import {loadOriginalSakuraZhao2,isOriginalSakuraZhao2} from "./original-stock-sakura-zhao2.mjs";
import {loadOriginalStockSakuraAirJ,isOriginalStockSakuraAirJ} from "./original-stock-sakura-air-j.mjs";
import {loadOriginalStockSakuraSkill2,isOriginalStockSakuraSkill2} from "./original-stock-sakura-skill2.mjs";
import {loadOriginalStockHeavyContact,isOriginalStockHeavyContact} from "./original-stock-heavy-hit.mjs";
import {loadOriginalStockSakuraJ2,isOriginalStockSakuraJ2} from "./original-stock-sakura-j2.mjs";
import {loadOriginalStockNarutoReplacement,isOriginalStockNarutoReplacement} from "./original-stock-naruto-replacement.mjs";
import {loadOriginalStockNarutoAirUHurt,isVerifiedOriginalStockNarutoAirUHurt} from "./original-stock-naruto-air-u-hurt.mjs";
import {loadOriginalStockNarutoGroundUExtra,isVerifiedOriginalStockNarutoGroundUExtra} from "./original-stock-naruto-ground-u-extra.mjs";
import {loadOriginalIchigoGroundUFloorMedia,isVerifiedOriginalIchigoGroundUFloorMedia} from "./original-ichigo-ground-u-floor-media.mjs";
import {loadOriginalNarutoGuardPack,isVerifiedOriginalNarutoGuardPack} from "./original-naruto-guard-pack.mjs";
import {loadOriginalStockSasukeGuard,isOriginalStockSasukeGuard} from "./original-stock-sasuke-guard.mjs";
import {loadOriginalStockLightSlashGuard,isOriginalStockLightSlashGuard} from "./original-stock-light-slash-guard.mjs";
import {loadOriginalSasukeSuperEntry,isOriginalSasukeSuperEntry} from "./original-stock-sasuke-super-entry.mjs";
import {loadOriginalSasukeSuperSuccess,isOriginalSasukeSuperSuccess} from "./original-stock-sasuke-super-success.mjs";
import {loadOriginalSasukeSuperHuo,isOriginalSasukeSuperHuo} from "./original-stock-sasuke-super-huo.mjs";
import {loadOriginalStockFireImpact,isOriginalStockFireImpact} from "./original-stock-fire-impact.mjs";
import {loadOriginalRukiaAirUFloorEffects,isVerifiedOriginalRukiaAirUFloorEffects} from "./original-stock-rukia-air-u-floor-effects.mjs";
import {loadOriginalStockHeavyFloorAudio,isOriginalStockHeavyFloorAudio} from "./original-stock-rukia-air-u-contact-audio.mjs";
import {loadOriginalSasukeWankai,isOriginalSasukeWankai} from "./original-stock-sasuke-wankai.mjs";
import {loadOriginalArcadeSecondFighter,isOriginalArcadeSecondFighter} from "./original-arcade-second-stage.mjs";
import {loadOriginalStockRukiaSuperEffects,isOriginalStockRukiaSuperEffects} from "./original-stock-rukia-super-effects.mjs";
import {loadOriginalSasukeUpBisha,isOriginalSasukeUpBisha} from "./original-stock-sasuke-up-bisha.mjs";
import {loadOriginalSasukeBishaFace1,isOriginalSasukeBishaFace1} from "./original-stock-sasuke-bisha-face1.mjs";
// Source-verified P2 presentation, not a grant for AI, combat or normal-J damage.
import {loadOriginalArcadeCandidateDash} from "./original-arcade-candidate-dash.mjs";
import {loadOriginalStockFootsteps} from "./original-stock-footsteps.mjs";
import {loadOriginalSakuraArcadeActor,isOriginalSakuraArcadeActor} from "./original-sakura-arcade-actor.mjs";
import {loadOriginalSasukeEncounter,isOriginalSasukeEncounter} from "./original-stock-sasuke-encounter.mjs";
import {loadOriginalSasukeMovement} from "./original-stock-sasuke-movement.mjs";
import {loadOriginalSasukeFirstJ} from "./original-stock-sasuke-first-j.mjs";
import {loadOriginalSasukeSecondJ,isOriginalSasukeSecondJ} from "./original-stock-sasuke-second-j.mjs";
import {loadOriginalSasukeThirdJ,isOriginalSasukeThirdJ} from "./original-stock-sasuke-third-j.mjs";
import {loadOriginalTentenType6,isOriginalTentenType6} from "./original-tenten-type6.mjs";
import {loadOriginalIchigoHurtVoice,isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
import {loadOriginalSasukeDownJ,isOriginalSasukeDownJ} from "./original-stock-sasuke-down-j.mjs";
import {loadOriginalStockShockImpact,isOriginalStockShockImpact} from "./original-stock-shock-impact.mjs";
import {loadOriginalIchigoZhao3Hurt,isVerifiedOriginalIchigoZhao3Hurt} from "./original-ichigo-zhao3-hurt.mjs";
import {loadOriginalGroundKoArt,isVerifiedOriginalGroundKoArt} from "./original-ground-ko-art.mjs";
import {loadOriginalRukiaSteelHitAudio,isOriginalRukiaSteelHitAudio} from "./original-stock-rukia-steel-hit.mjs";
import {loadOriginalSasukeUpJ,isOriginalSasukeUpJ} from "./original-stock-sasuke-up-j.mjs";
import {loadOriginalSasukeGroundU,isOriginalSasukeGroundU} from "./original-stock-sasuke-ground-u.mjs";
import {loadOriginalStockHeavyHit,isVerifiedOriginalStockHeavyHit} from "./original-stock-heavy-hit.mjs";
import {loadOriginalSasukeDownU,isOriginalSasukeDownU} from "./original-stock-sasuke-down-u.mjs";
import {loadOriginalSasukeUpU,isOriginalSasukeUpU} from "./original-stock-sasuke-up-u.mjs";
import {loadOriginalStockIchigoGuard,isVerifiedOriginalStockIchigoGuard} from "./original-stock-ichigo-guard.mjs";
import {loadOriginalShockGuard,isOriginalShockGuard} from "./original-stock-shock-guard.mjs";
import {loadOriginalStockGuardBreakEffects,isOriginalStockGuardBreakEffects} from "./original-stock-guard-break-effects.mjs";
import {loadOriginalSasukeAirJ,isOriginalSasukeAirJ} from "./original-stock-sasuke-air-j.mjs";
import {loadOriginalSasukeAirU,isOriginalSasukeAirU} from "./original-stock-sasuke-air-u.mjs";
import {loadOriginalSasukeThrow2,isOriginalSasukeThrow2} from "./original-stock-sasuke-throw2.mjs";
import {loadOriginalSasukeThrow1,isOriginalSasukeThrow1} from "./original-stock-sasuke-throw1.mjs";
import {loadOriginalNarutoThrow1Contact,isOriginalNarutoThrow1Contact} from "./original-naruto-throw1.mjs";
import {loadOriginalAirDashClip,isOriginalAirDashClip} from "./stock-ground-dash-fx.mjs";
import {loadOriginalSasukeGroundBisha,isOriginalSasukeGroundBisha} from "./original-stock-sasuke-ground-bisha.mjs";
import {loadOriginalStockBishaCutIn,isOriginalStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {loadOriginalKonAudio,isVerifiedOriginalKonAudio} from "./original-kon-audio.mjs";
import {loadOriginalKonEffects,isVerifiedOriginalKonEffects} from "./original-kon-effects.mjs";
import {loadOriginalStockSakuraGuard,isOriginalStockSakuraGuard} from "./original-stock-sakura-guard.mjs";
const live=new WeakSet(),mode22Players=new WeakSet();
export const isOriginalArcadeCandidateEntry=(pack,id)=>live.has(pack)&&!mode22Players.has(pack)&&(id===undefined||pack.id===id);
export const isOriginalMode22SasukePlayerEntry=pack=>live.has(pack)&&mode22Players.has(pack)&&pack.id==="sasuke"&&isOriginalSasukeSecondJ(pack.j2)&&isOriginalSasukeThirdJ(pack.j3)&&isOriginalTentenType6(pack.j3Impact)&&isOriginalSasukeUpJ(pack.mode22UpJ)&&isOriginalSasukeDownJ(pack.mode22DownJ)&&isOriginalRukiaSteelHitAudio(pack.mode22SteelAudio)&&isOriginalSasukeDownU(pack.mode22DownU)&&isOriginalStockShockImpact(pack.mode22Shock)&&isOriginalSasukeUpU(pack.mode22UpU)&&isOriginalSasukeGroundU(pack.mode22U)&&isVerifiedOriginalStockHeavyHit(pack.mode22UImpact)&&isVerifiedOriginalStockNarutoAirUHurt(pack.mode22UHurt)&&isVerifiedOriginalStockNarutoGroundUExtra(pack.mode22UExtra)&&isVerifiedOriginalIchigoGroundUFloorMedia(pack.mode22UFloor)&&isOriginalStockSasukeGuard(pack.ownGuard)&&isVerifiedOriginalNarutoGuardPack(pack.mode22GuardContact)&&isOriginalStockGuardBreakEffects(pack.mode22GuardBreak);
export async function loadOriginalArcadeCandidateEntry({id,seat,signal,includeReactions=false,combat=false,groundChain=false,training=false,arcadeGuard=false}={}){
  if(seat!==2||!["sakura","sasuke"].includes(id)||signal?.aborted)return null;
  return loadCandidateEntry({id,signal,includeReactions,combat,groundChain,training,arcadeGuard});
}
// Fresh native P1 source, separate from the P2/Arcade and TEAM entry brand.
export async function loadOriginalMode22SasukePlayerEntry({id,seat,mode,signal}={}){
  if(mode!==22||id!=="sasuke"||seat!==1||signal?.aborted)return null;
  const entry=await loadCandidateEntry({id,signal,combat:true,includeReactions:true,mode22Chain:true});
  if(!entry)return null;
  mode22Players.add(entry);
  return entry;
}
async function loadCandidateEntry({id,signal,includeReactions=false,combat=false,groundChain=false,mode22Chain=false,training=false,arcadeGuard=false}){
  const sakura=id==="sakura";
  const [actor,base,j1]=sakura?[await loadOriginalSakuraArcadeActor({signal,includeReactions:includeReactions||combat})]:await Promise.all([
    loadOriginalSasukeEncounter({signal}),loadOriginalSasukeMovement(),loadOriginalSasukeFirstJ(),
  ]);
  const [steps,dash,j2,j3,j3Impact,j3HurtVoice]=combat?await Promise.all([loadOriginalStockFootsteps({signal}),loadOriginalArcadeCandidateDash({id,signal}),!sakura&&(groundChain||mode22Chain||arcadeGuard)?loadOriginalSasukeSecondJ():null,!sakura&&(groundChain||mode22Chain||arcadeGuard)?loadOriginalSasukeThirdJ():null,!sakura&&(groundChain||mode22Chain||arcadeGuard)?loadOriginalTentenType6({signal}):null,!sakura&&(groundChain||arcadeGuard)?loadOriginalIchigoHurtVoice({signal}):null]):[];
    const [downJ,shock,downJFly,downJKo,steelAudio,upJ,groundU,groundUImpact,downU,upU,ichigoGuard,shockGuard,guardBreak,airJ,airU,airDashFx]=combat&&!sakura&&groundChain?await Promise.all([loadOriginalSasukeDownJ(),loadOriginalStockShockImpact({signal}),loadOriginalIchigoZhao3Hurt({signal}),loadOriginalGroundKoArt(),loadOriginalRukiaSteelHitAudio({signal}),loadOriginalSasukeUpJ(),loadOriginalSasukeGroundU(),loadOriginalStockHeavyHit(),loadOriginalSasukeDownU(),loadOriginalSasukeUpU(),loadOriginalStockIchigoGuard({signal}),loadOriginalShockGuard({signal}),loadOriginalStockGuardBreakEffects({signal}),loadOriginalSasukeAirJ(),loadOriginalSasukeAirU(),loadOriginalAirDashClip({signal})]):[];
  const [throw1,throwHit]=combat&&!sakura&&groundChain?await Promise.all([loadOriginalSasukeThrow1(j3),loadOriginalNarutoThrow1Contact({signal})]):[];
  const throw2=throw1?await loadOriginalSasukeThrow2(throw1,downJ,upJ,{signal}):null;
  const [bisha,bishaCutIn,bishaAudio,bishaEffects,upBisha,bishaFace1,wankai,curse,curseFx,superEntry,superSuccess,superHuo,superFireImpact,superFloor,superFloorAudio]=combat&&!sakura&&groundChain?await Promise.all([loadOriginalSasukeGroundBisha({signal}),loadOriginalStockBishaCutIn({signal}),loadOriginalKonAudio(),loadOriginalKonEffects(),loadOriginalSasukeUpBisha({signal}),loadOriginalSasukeBishaFace1({signal}),loadOriginalSasukeWankai({signal}),loadOriginalArcadeSecondFighter({id:"sasuke_zy",seat:2,signal}),loadOriginalStockRukiaSuperEffects({signal}),loadOriginalSasukeSuperEntry({signal}),loadOriginalSasukeSuperSuccess({signal}),loadOriginalSasukeSuperHuo({signal}),loadOriginalStockFireImpact({signal}),loadOriginalRukiaAirUFloorEffects(),loadOriginalStockHeavyFloorAudio()]):[];
  const [mode22OwnGuard,mode22GuardContact,mode22GuardBreak]=mode22Chain?await Promise.all([loadOriginalStockSasukeGuard({signal}),loadOriginalNarutoGuardPack({expectedManifestSha256:"1339f2237180880c63c33eb9f08d9dcbfe22fbf65832be76a16745ce9727d43b",signal}),loadOriginalStockGuardBreakEffects({signal})]):[];
  const [mode22UpJ,mode22DownJ,mode22SteelAudio,mode22DownU,mode22Shock,mode22UpU,mode22U,mode22UImpact,mode22UHurt,mode22UExtra,mode22UFloor]=mode22Chain?await Promise.all([loadOriginalSasukeUpJ(),loadOriginalSasukeDownJ(),loadOriginalRukiaSteelHitAudio({signal}),loadOriginalSasukeDownU(),loadOriginalStockShockImpact({signal}),loadOriginalSasukeUpU(),loadOriginalSasukeGroundU(),loadOriginalStockHeavyHit(),loadOriginalStockNarutoAirUHurt({signal}),loadOriginalStockNarutoGroundUExtra({signal}),loadOriginalIchigoGroundUFloorMedia({signal})]):[];
  const sasukeGuardWanted=combat&&!sakura&&(groundChain||arcadeGuard);
  const [p2Guard,slashGuard]=sasukeGuardWanted?await Promise.all([
    loadOriginalStockSasukeGuard({signal}),loadOriginalStockLightSlashGuard({signal})
  ]):[];
  const ownGuard=mode22Chain?mode22OwnGuard:p2Guard;
  const sakuraGuard=sakura&&combat&&arcadeGuard?await loadOriginalStockSakuraGuard({signal}):null;
  const [sakuraBisha,sakuraBishaFace1,sakuraBishaFly,arcadeSakuraBishaBackground]=sakura&&combat&&arcadeGuard?await Promise.all([loadOriginalSakuraGroundBisha({signal}),loadOriginalSakuraBishaFace1({signal}),loadOriginalIchigoZhao3Hurt({signal}),loadOriginalEnhancedKoBackground({signal})]):[];
  const [sakuraJ2,sakuraJ3]=sakura&&combat&&arcadeGuard?await Promise.all([loadOriginalStockSakuraJ2({signal}),loadOriginalStockSakuraJ3({signal})]):[];
  const [sakuraSkill2,sakuraZhao2,sakuraZhao1,sakuraHeavy,sakuraHurtVoice,sakuraSteelAudio,sakuraAirJ]=sakura&&combat&&arcadeGuard?await Promise.all([loadOriginalStockSakuraSkill2({signal}),loadOriginalSakuraZhao2({signal}),loadOriginalSakuraZhao1({signal}),loadOriginalStockHeavyContact({signal}),loadOriginalIchigoHurtVoice({signal}),loadOriginalRukiaSteelHitAudio({signal}),loadOriginalStockSakuraAirJ({signal})]):[];
  const [arcadeSasukeU,arcadeSasukeUFly,arcadeSasukeUHeavy,arcadeSasukeUpU,arcadeSasukeUpJ,arcadeSasukeDownJ,arcadeSasukeUpJShock,arcadeSasukeBisha,arcadeSasukeBishaCutIn,arcadeSasukeBishaBackground]=!sakura&&combat&&arcadeGuard?await Promise.all([loadOriginalSasukeGroundU(),loadOriginalIchigoZhao3Hurt({signal}),loadOriginalStockHeavyContact({signal}),loadOriginalSasukeUpU(),loadOriginalSasukeUpJ(),loadOriginalSasukeDownJ(),loadOriginalStockShockImpact({signal}),loadOriginalSasukeGroundBisha({signal}),loadOriginalStockBishaCutIn({signal}),loadOriginalEnhancedKoBackground({signal})]):[];
  const replacementWanted=training&&combat&&groundChain&&!sakura,narutoReplacement=replacementWanted?await loadOriginalStockNarutoReplacement({signal}):null;
  const release=()=>{sakuraBisha?.dispose();sakuraBishaFace1?.dispose();sakuraBishaFly?.dispose();arcadeSakuraBishaBackground?.dispose();arcadeSasukeU?.dispose();arcadeSasukeUFly?.dispose();arcadeSasukeUHeavy?.dispose();arcadeSasukeUpU?.dispose();arcadeSasukeUpJ?.dispose();arcadeSasukeDownJ?.dispose();arcadeSasukeUpJShock?.dispose();arcadeSasukeBisha?.dispose();arcadeSasukeBishaCutIn?.dispose();arcadeSasukeBishaBackground?.dispose();sakuraGuard?.dispose();sakuraJ2?.dispose();sakuraJ3?.dispose();sakuraSkill2?.dispose();sakuraZhao2?.dispose();sakuraZhao1?.dispose();sakuraHeavy?.dispose();sakuraHurtVoice?.dispose();sakuraSteelAudio?.dispose();sakuraAirJ?.dispose();narutoReplacement?.dispose();mode22UpJ?.dispose();mode22DownJ?.dispose();mode22SteelAudio?.dispose();mode22DownU?.dispose();mode22Shock?.dispose();mode22UpU?.dispose();mode22U?.dispose();mode22UImpact?.dispose();mode22UHurt?.dispose();mode22UExtra?.dispose();mode22UFloor?.dispose();mode22GuardContact?.dispose?.();mode22GuardBreak?.dispose();ownGuard?.dispose();slashGuard?.dispose();superEntry?.dispose();superSuccess?.dispose();superHuo?.dispose();superFireImpact?.dispose();superFloor?.dispose?.();wankai?.dispose();curse?.dispose();curseFx?.dispose();upBisha?.dispose();bishaFace1?.dispose();bisha?.dispose();bishaCutIn?.dispose();bishaAudio?.dispose?.();bishaEffects?.dispose?.();throw2?.dispose();throw1?.dispose();throwHit?.dispose();steps?.dispose();dash?.dispose();actor?.dispose();base?.dispose();j1?.dispose();j2?.dispose();j3?.dispose();j3Impact?.dispose();j3HurtVoice?.dispose();downJ?.dispose();shock?.dispose();downJFly?.dispose();steelAudio?.dispose();upJ?.dispose();groundU?.dispose();groundUImpact?.dispose();downU?.dispose();upU?.dispose();ichigoGuard?.dispose();shockGuard?.dispose();guardBreak?.dispose();airJ?.dispose();airU?.dispose();airDashFx?.dispose();for(const im of Object.values(downJKo?.images??{}))im.close();};
  if(signal?.aborted||sasukeGuardWanted&&(!isOriginalStockSasukeGuard(p2Guard)||!isOriginalStockLightSlashGuard(slashGuard))||
    !sakura&&combat&&arcadeGuard&&(!isOriginalSasukeSecondJ(j2)||!isOriginalSasukeThirdJ(j3)||!isOriginalTentenType6(j3Impact)||!isOriginalIchigoHurtVoice(j3HurtVoice)||!isOriginalSasukeGroundU(arcadeSasukeU)||!isVerifiedOriginalIchigoZhao3Hurt(arcadeSasukeUFly)||!isOriginalStockHeavyContact(arcadeSasukeUHeavy)||!isOriginalSasukeUpU(arcadeSasukeUpU)||!isOriginalSasukeUpJ(arcadeSasukeUpJ)||!isOriginalSasukeDownJ(arcadeSasukeDownJ)||!isOriginalStockShockImpact(arcadeSasukeUpJShock)||!isOriginalSasukeGroundBisha(arcadeSasukeBisha)||!isOriginalStockBishaCutIn(arcadeSasukeBishaCutIn))||sakura&&combat&&arcadeGuard&&(!isOriginalSakuraGroundBisha(sakuraBisha)||!isOriginalSakuraBishaFace1(sakuraBishaFace1)||!isVerifiedOriginalIchigoZhao3Hurt(sakuraBishaFly)||!isOriginalStockSakuraGuard(sakuraGuard)||!isOriginalStockSakuraJ2(sakuraJ2)||!isOriginalStockSakuraJ3(sakuraJ3)||!isOriginalStockSakuraSkill2(sakuraSkill2)||!isOriginalSakuraZhao2(sakuraZhao2)||!isOriginalSakuraZhao1(sakuraZhao1)||!isOriginalStockHeavyContact(sakuraHeavy)||!isOriginalIchigoHurtVoice(sakuraHurtVoice)||!isOriginalRukiaSteelHitAudio(sakuraSteelAudio)||!isOriginalStockSakuraAirJ(sakuraAirJ))||replacementWanted&&!isOriginalStockNarutoReplacement(narutoReplacement)||mode22Chain&&(!isOriginalSasukeUpJ(mode22UpJ)||!isOriginalSasukeDownJ(mode22DownJ)||!isOriginalRukiaSteelHitAudio(mode22SteelAudio)||!isOriginalSasukeDownU(mode22DownU)||!isOriginalStockShockImpact(mode22Shock)||!isOriginalSasukeUpU(mode22UpU)||!isOriginalSasukeGroundU(mode22U)||!isVerifiedOriginalStockHeavyHit(mode22UImpact)||!isVerifiedOriginalStockNarutoAirUHurt(mode22UHurt)||!isVerifiedOriginalStockNarutoGroundUExtra(mode22UExtra)||!isVerifiedOriginalIchigoGroundUFloorMedia(mode22UFloor)||!isOriginalSasukeSecondJ(j2)||!isOriginalSasukeThirdJ(j3)||!isOriginalTentenType6(j3Impact)||!isOriginalStockSasukeGuard(ownGuard)||!isVerifiedOriginalNarutoGuardPack(mode22GuardContact)||!isOriginalStockGuardBreakEffects(mode22GuardBreak))||combat&&(!steps||!dash||!sakura&&groundChain&&(!isOriginalSasukeSuperEntry(superEntry)||!isOriginalSasukeSuperSuccess(superSuccess)||!isOriginalSasukeSuperHuo(superHuo)||!isOriginalStockFireImpact(superFireImpact)||!isVerifiedOriginalRukiaAirUFloorEffects(superFloor)||!isOriginalStockHeavyFloorAudio(superFloorAudio)||!isOriginalSasukeWankai(wankai)||!isOriginalArcadeSecondFighter(curse,"sasuke_zy")||!isOriginalStockRukiaSuperEffects(curseFx)||!isOriginalSasukeUpBisha(upBisha)||!isOriginalSasukeBishaFace1(bishaFace1)||!isOriginalSasukeGroundBisha(bisha)||!isOriginalStockBishaCutIn(bishaCutIn)||!isVerifiedOriginalKonAudio(bishaAudio)||!isVerifiedOriginalKonEffects(bishaEffects)||!isOriginalSasukeThrow2(throw2)||!isOriginalSasukeThrow1(throw1)||!isOriginalNarutoThrow1Contact(throwHit)||!isOriginalSasukeSecondJ(j2)||!isOriginalSasukeThirdJ(j3)||!isOriginalTentenType6(j3Impact)||!isOriginalIchigoHurtVoice(j3HurtVoice)||!isOriginalSasukeDownJ(downJ)||!isOriginalStockShockImpact(shock)||!isVerifiedOriginalIchigoZhao3Hurt(downJFly)||!isVerifiedOriginalGroundKoArt(downJKo)||!isOriginalRukiaSteelHitAudio(steelAudio)||!isOriginalSasukeUpJ(upJ)||!isOriginalSasukeGroundU(groundU)||!isVerifiedOriginalStockHeavyHit(groundUImpact)||!isOriginalSasukeDownU(downU)||!isOriginalSasukeUpU(upU)||!isVerifiedOriginalStockIchigoGuard(ichigoGuard)||!isOriginalShockGuard(shockGuard)||!isOriginalStockGuardBreakEffects(guardBreak)||!isOriginalSasukeAirJ(airJ)||!isOriginalSasukeAirU(airU)||!isOriginalAirDashClip(airDashFx)))||!(sakura?isOriginalSakuraArcadeActor(actor):isOriginalSasukeEncounter(actor)&&base&&j1)){
    release();return null;
  }
  const face=role=>sakura?actor.faces[role]:actor.face(role);
  if(![["small",50,48],["big",245,62],["bar",102,64],["win",300,250]].every(([key,w,h])=>face(key)?.width===w&&face(key).height===h)){
    release();return null;
  }
  const entry=Object.freeze({id,arcadeSasukeU,arcadeSasukeUFly,arcadeSasukeUHeavy,arcadeSasukeUpU,arcadeSasukeUpJ,arcadeSasukeDownJ,arcadeSasukeUpJShock,arcadeSasukeBisha,arcadeSasukeBishaCutIn,arcadeSasukeBishaBackground,arcadeSakuraBishaBackground,sakuraBisha,sakuraBishaFace1,sakuraBishaFly,sakuraGuard,sakuraJ2,sakuraJ3,sakuraSkill2,sakuraZhao2,sakuraZhao1,sakuraHeavy,sakuraHurtVoice,sakuraSteelAudio,sakuraAirJ,narutoReplacement,mode22UpJ,mode22DownJ,mode22SteelAudio,mode22DownU,mode22Shock,mode22UpU,mode22U,mode22UImpact,mode22UHurt,mode22UExtra,mode22UFloor,actor,steps,dash,movement:sakura?actor.base:base,firstJ:sakura?actor.j1:j1,j2,j3,j3Impact,j3HurtVoice,downJ,shock,downJFly,downJKo,steelAudio,upJ,groundU,groundUImpact,downU,upU,ichigoGuard,shockGuard,guardBreak,airJ,airU,airDashFx,throw1,throw2,throwHit,bisha,bishaCutIn,bishaAudio,bishaEffects,upBisha,bishaFace1,wankai,curse,curseFx,superEntry,superSuccess,superHuo,superFireImpact,superFloor,superFloorAudio,ownGuard,slashGuard,mode22GuardContact,mode22GuardBreak,face,
    start:sakura?1017:889,idle:sakura?1078:950,idleFrames:sakura?16:8,sound:frame=>actor.sound(frame),
    draw(ctx,{frame,child=0,x,y,facing}){
      if(!live.has(entry))return false;
      if(sakura)return actor.draw(ctx,{frame,child,x,y,facing});
      return frame===1?base.draw(ctx,frame,child,x,y,facing):actor.draw(ctx,frame,x,y,facing);
    },dispose(){if(live.delete(entry))release();}});
  live.add(entry);return entry;
}
