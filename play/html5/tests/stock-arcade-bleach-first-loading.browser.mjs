import {verifyOneTailThrow2} from "./helpers/naruto-one-tail-throw2.mjs";
import {verifyOneTailThrow1} from "./helpers/naruto-one-tail-throw1.mjs";
import {verifyOneTailUpJ} from "./helpers/naruto-one-tail-up-j.mjs";
import {verifyOneTailDownJ} from "./helpers/naruto-one-tail-down-j.mjs";
import {verifyChadNativeAirJ} from "./helpers/chad-native-air-j.mjs";
import {verifyBleachNativeJump} from "./helpers/bleach-native-jump.mjs";
import {verifyOneTailUpU} from "./helpers/naruto-one-tail-up-u.mjs";
import {verifyOneTailDownU} from "./helpers/naruto-one-tail-down-u.mjs";
import {verifyOneTailU} from "./helpers/naruto-one-tail-u.mjs";
import {verifyFourTailAirContact} from "./helpers/naruto-four-tail-air-contact.mjs";
import {verifyFourTailAirHurt} from "./helpers/naruto-four-tail-air-hurt.mjs";
import {verifyFourTailGuard} from "./helpers/naruto-four-tail-guard.mjs";
import {verifyFourTailAirU} from "./helpers/naruto-four-tail-air-u.mjs";
import {verifyFourTailAirJ} from "./helpers/naruto-four-tail-air-j.mjs";
import {verifyFourTailJump} from "./helpers/naruto-four-tail-jump.mjs";
import {verifyFourTailDash} from "./helpers/naruto-four-tail-dash.mjs";
import {verifyFourTailThrow2} from "./helpers/naruto-four-tail-throw2.mjs";
import {verifyFourTailThrow1} from "./helpers/naruto-four-tail-throw1.mjs";
import {verifyFourTailSI} from "./helpers/naruto-four-tail-si.mjs";
import {verifyFourTailI} from "./helpers/naruto-four-tail-i.mjs";
import {verifyFourTailWI} from "./helpers/naruto-four-tail-wi.mjs";
import {verifyFourTailSJ} from "./helpers/naruto-four-tail-sj.mjs";
import {verifyFourTailWU} from "./helpers/naruto-four-tail-wu.mjs";
import {verifyFourTailWJ} from "./helpers/naruto-four-tail-wj.mjs";
import {verifyFourTailU} from "./helpers/naruto-four-tail-u.mjs";
import {verifyFourTailDownUSteel} from "./helpers/naruto-four-tail-down-u-steel.mjs";
import {verifyFourTailDownU} from "./helpers/naruto-four-tail-down-u.mjs";
import {verifyFourTailHandFatal} from "./helpers/naruto-four-tail-hand-fatal.mjs";
import {verifyFourTailWinner} from "./helpers/naruto-four-tail-winner.mjs";
import {verifyNarutoFourTailClock} from "./helpers/naruto-four-tail-clock.mjs";
import {verifyNarutoWankaiClock} from "./helpers/naruto-wankai-clock.mjs";
import {verifyNarutoDownBishaFinal} from "./helpers/naruto-down-bisha-fatal.mjs";
import {verifyNarutoDownBishaClock} from "./helpers/naruto-down-bisha-clock.mjs";
import {verifyNarutoUpperBisha} from "./helpers/naruto-upper-bisha-control.mjs";
import {verifyNarutoGroundBishaControl} from "./helpers/naruto-ground-bisha-control.mjs";
// Actual original Mode20 opposite-faction six-job receipt chain, without
// fake art/assist or an automatic enemy reroll when one source is absent.
import {trialArcadeBleachOrihimeHeal} from "./helpers/arcade-bleach-orihime-heal.mjs";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),rival=process.env.BVN_BLEACH_RIVAL??"uryuu",bad=process.env.BVN_BLEACH_BAD??"";
 if(bad)await p.route("**/assets/"+({oneAirJArt:"naruto-one-tail-air-j/move.png",oneAirUArt:"naruto-one-tail-air-u/move.png",oneReplacementArt:"stock-naruto-replacement/effects.png",oneWIArt:"naruto-one-tail-wi/move.png",oneGuardArt:"naruto-one-tail-guard/move.png",oneDashShadow:"stock-naruto-yw-dash/shadow.png",oneSIArt:"naruto-one-tail-si/move.png",oneIArt:"naruto-one-tail-i/move.png",oneThrow2:"naruto-one-tail-throw2/manifest.json",oneThrow2Art:"naruto-one-tail-throw2/move.png",oneThrow1:"naruto-one-tail-throw1/manifest.json",oneThrow1Art:"naruto-one-tail-throw1/move.png",oneUpJ:"naruto-one-tail-up-j/manifest.json",oneUpJArt:"naruto-one-tail-up-j/move.png",oneUpJAudio:"naruto-zhao3/sound-115.wav",oneDownJ:"naruto-one-tail-down-j/manifest.json",oneDownJArt:"naruto-one-tail-down-j/move.png",oneDownJAudio:"naruto-zhao3/sound-115.wav",chadArcadeAir:"stock-chad-air/manifest.json",chadArcadeAirArt:"stock-chad-air/actor.png",chadArcadeAirVoice:"ko-victim-voices/naruto-death.wav",chadArcadeAirAudio:"stock-chad-j234/sound-56.wav",oneUpU:"naruto-one-tail-up-u/manifest.json",oneUpUArt:"naruto-one-tail-up-u/move.png",oneUpUAudio:"naruto-zhao3/sound-84.wav",oneDownU:"naruto-one-tail-down-u/manifest.json",oneDownUArt:"naruto-one-tail-down-u/move.png",oneDownUAudio:"naruto-ground-bisha/sound-296.wav",oneU:"naruto-one-tail-u/manifest.json",oneUArt:"naruto-one-tail-u/move.png",oneUAudio:"naruto-zhao3/sound-115.wav",fourGuard:"naruto-four-tail-guard/manifest.json",fourGuardArt:"naruto-four-tail-guard/move.png",fourAirU:"naruto-four-tail-air-u/manifest.json",fourAirUArt:"naruto-four-tail-air-u/move.png",fourAirUAudio:"naruto-down-j/sound-75.wav",fourAirJ:"naruto-four-tail-air-j/manifest.json",fourAirJArt:"naruto-four-tail-air-j/move.png",fourAirJAudio:"effects/naruto-j-swing.wav",fourJump:"naruto-four-tail-jump/manifest.json",fourJumpArt:"naruto-four-tail-jump/move.png",fourDash:"naruto-four-tail-dash/manifest.json",fourDashArt:"naruto-four-tail-dash/move.png",fourThrow2:"naruto-four-tail-throw2/manifest.json",fourThrow2Art:"naruto-four-tail-throw2/move.png",fourThrow1:"naruto-four-tail-throw1/manifest.json",fourThrow1Art:"naruto-four-tail-throw1/move.png",fourSI:"naruto-four-tail-si/manifest.json",fourSIArt:"naruto-four-tail-si/move.png",fourI:"naruto-four-tail-i/manifest.json",fourIArt:"naruto-four-tail-i/move.png",fourWI:"naruto-four-tail-wi/manifest.json",fourWIArt:"naruto-four-tail-wi/move.png",fourWIFace:"naruto-four-tail-wi/bsface6.png",fourSJ:"naruto-four-tail-sj/manifest.json",fourSJArt:"naruto-four-tail-sj/move.png",fourWU:"naruto-four-tail-wu/manifest.json",fourWUArt:"naruto-four-tail-wu/move.png",fourWJ:"naruto-four-tail-wj/manifest.json",fourWJArt:"naruto-four-tail-wj/move.png",fourU:"naruto-four-tail-u/manifest.json",fourUArt:"naruto-four-tail-u/move.png",wankaiChain:"naruto-one-tail-j-chain/manifest.json",wankaiChainArt:"naruto-one-tail-j-chain/move.png",fourDownU:"naruto-four-tail-down-u/manifest.json",fourDownUArt:"naruto-four-tail-down-u/move.png",fourWinner:"naruto-four-tail-winner/manifest.json",fourWinArt:"naruto-four-tail-winner/move.png",fourJ4:"naruto-four-tail-j4/manifest.json",fourJ4Art:"naruto-four-tail-j4/move.png",fourJ4Voice:"naruto-four-tail-j4/sound-1433.wav",fourJ:"naruto-four-tail-first-j/manifest.json",fourJArt:"naruto-four-tail-first-j/move.png",fourTransform:"naruto-four-tail-wankai/move.png",fourFace:"naruto-four-tail-wankai/bsface4.png",fourClock:"naruto-four-tail-wankai/manifest.json",fourMotion:"naruto-four-tail-motion/motion.png",wankai:"naruto-wankai/move.png",wankaiFace:"naruto-wankai/bsface3.png",wankaiVoice:"naruto-wankai/sound-736.wav",wankaiForm:"stock-naruto-yw-motion/actor.png",superMedia:"naruto-down-bisha/move.png",superContact:"naruto-down-bisha/contact.json",superCue:"stock-rukia-super-bisha-audio/super.wav",superRecovery:"stock-naruto-ground-u-extra/naruto.png",upper:"naruto-up-bisha/move.png",upperFace:"naruto-up-bisha/bsface1.png",upperAudio:"naruto-up-bisha/sound-493.wav",bisha:"naruto-ground-bisha/move.png",bishaface:"naruto-ground-bisha/bsface2.png",bishacutin:"stock-bisha-cut-in/strip.png",bishaaudio:"naruto-ground-bisha/sound-152.wav",throw2:"naruto-throw2/move.png",throw2audio:"naruto-throw2/sound-387.wav",throw2magic:"stock-light-magic-hit-effects/light-magic-hit.png",throw1:"naruto-throw1/move.png",catch1:"stock-catch-hit/catch-hit.png",catch1audio:"stock-catch-hit/catch-hit.wav",airufloor:"rukia-air-u-floor-effects/heavy-floor.png",airuflooraudio:"stock-rukia-air-u-floor-audio/heavy-floor.wav",airu:"naruto-air-u/move.png",airj:"naruto-air-j/move.png",upumedia:"naruto-zhao3/naruto.png",downu:"naruto-down-u/move.png",downumanifest:"naruto-down-u/manifest.json",steel:"zhao3-contact-fx/sound-31.wav",up:"naruto-up-j/move.png",upmanifest:"naruto-up-j/manifest.json",down:"naruto-down-j/move.png",downimpact:"garra-hit-audio/garra-type5-hit.wav",floor:"stock-normal-floor-audio/normal-floor.wav",j4:"naruto-j4/move.png",heavy:"stock-heavy-hit-effects/heavy-hit.png",chain:"naruto-j-chain/move.png",u:"naruto-ground-u/move.png",player:"walk/naruto.png",magic:"stock-light-magic-guard/magic.png",break:"garra-hit-audio/garra-type5-hit.wav",jumpfx:"stock-jump-ground-effects/jump.png",rival:"stock-"+rival.replace("_","-")+"-motion/manifest.json",assist:"stock-orihime-assist/manifest.json",map:"jianchang/stage.json",bgm:"fight-bgm/bleach.mp3"}[bad]),r=>r.abort());
 await p.goto(new URL("core/stock-loading-fighter-executor.mjs",url).href);
 await p.evaluate("globalThis.verifyNarutoDownBishaFinal="+verifyNarutoDownBishaFinal.toString());
 await p.evaluate("globalThis.verifyFourTailDownUSteel="+verifyFourTailDownUSteel.toString());
 await p.evaluate("globalThis.verifyChadNativeAirJ="+verifyChadNativeAirJ.toString());
 await p.evaluate("globalThis.verifyBleachNativeJump="+verifyBleachNativeJump.toString());
 await p.evaluate("globalThis.verifyOneTailUpU="+verifyOneTailUpU.toString());
 await p.evaluate("globalThis.verifyOneTailThrow2="+verifyOneTailThrow2.toString());
 await p.evaluate("globalThis.verifyOneTailThrow1="+verifyOneTailThrow1.toString());
 await p.evaluate("globalThis.verifyOneTailUpJ="+verifyOneTailUpJ.toString());
 await p.evaluate("globalThis.verifyOneTailDownJ="+verifyOneTailDownJ.toString());
 await p.evaluate("globalThis.verifyOneTailDownU="+verifyOneTailDownU.toString());
 await p.evaluate("globalThis.verifyOneTailU="+verifyOneTailU.toString());
 await p.evaluate("globalThis.verifyFourTailAirContact="+verifyFourTailAirContact.toString());
 await p.evaluate("globalThis.verifyFourTailAirHurt="+verifyFourTailAirHurt.toString());
 await p.evaluate("globalThis.verifyFourTailGuard="+verifyFourTailGuard.toString());
 await p.evaluate("globalThis.verifyFourTailAirU="+verifyFourTailAirU.toString());
 await p.evaluate("globalThis.verifyFourTailAirJ="+verifyFourTailAirJ.toString());
 await p.evaluate("globalThis.verifyFourTailJump="+verifyFourTailJump.toString());
 await p.evaluate("globalThis.verifyFourTailDash="+verifyFourTailDash.toString());
 await p.evaluate("globalThis.verifyFourTailThrow2="+verifyFourTailThrow2.toString());
 await p.evaluate("globalThis.verifyFourTailThrow1="+verifyFourTailThrow1.toString());
 await p.evaluate("globalThis.verifyFourTailSI="+verifyFourTailSI.toString());
 await p.evaluate("globalThis.verifyFourTailI="+verifyFourTailI.toString());
 await p.evaluate("globalThis.verifyFourTailWI="+verifyFourTailWI.toString());
 await p.evaluate("globalThis.verifyFourTailSJ="+verifyFourTailSJ.toString());
 await p.evaluate("globalThis.verifyFourTailWU="+verifyFourTailWU.toString());
 await p.evaluate("globalThis.verifyFourTailWJ="+verifyFourTailWJ.toString());
 await p.evaluate("globalThis.verifyFourTailU="+verifyFourTailU.toString());
 await p.evaluate("globalThis.verifyFourTailDownU="+verifyFourTailDownU.toString());
 await p.evaluate("globalThis.verifyFourTailHandFatal="+verifyFourTailHandFatal.toString());
 await p.evaluate("globalThis.verifyFourTailWinner="+verifyFourTailWinner.toString());
 await p.evaluate("globalThis.verifyNarutoFourTailClock="+verifyNarutoFourTailClock.toString());
 await p.evaluate("globalThis.verifyNarutoWankaiClock="+verifyNarutoWankaiClock.toString());
 await p.evaluate("globalThis.verifyNarutoDownBishaClock="+verifyNarutoDownBishaClock.toString());
 await p.evaluate("globalThis.verifyNarutoUpperBisha="+verifyNarutoUpperBisha.toString());
 await p.evaluate("globalThis.verifyNarutoGroundBishaControl="+verifyNarutoGroundBishaControl.toString());
 await p.evaluate("globalThis.trialArcadeBleachOrihimeHeal="+trialArcadeBleachOrihimeHeal.toString());await p.exposeFunction("tapOrihimeOriginal",()=>p.locator("#orihime-proof").click({position:{x:5,y:5}}));
 const out=await p.evaluate(async({rival,bad,hitTrial,healTrial,groundTrial,jumpTrial,airHitTrial,uFatalTrial,jChainTrial,j4Trial,downTrial,upTrial,downFatalTrial,upFatalTrial,steelTrial,upSteelTrial,upCounterTrial,upAirCounterTrial,downUTrial,downUFatalTrial,downUClashTrial,zhao3Trial,airJTrial,airJHitTrial,airJFatalTrial,throw1Trial,throw1FatalTrial,throw2Trial,throw2FatalTrial,throw2EarlyTrial,airUTrial,airUHitTrial,airULinkHitTrial,airUFatalTrial})=>{
  const load=n=>import("./"+n+".mjs"),[m,l,cat,ex,fighter,kon,enemy,map,bgm,entry]=await Promise.all(["stock-arcade-mission","stock-initial-loading-state","original-loading-catalog","stock-loading-fighter-executor","original-mode21-fighter-resources","original-mode21-kon-resources","original-arcade-orihime-resources","original-mode40-jianchang-resources","original-stock-fight-bgm","original-arcade-second-stage"].map(load));
  const catalog=await m.loadOriginalArcadeMission(),mission=m.createStockSingleArcade(catalog,{comicType:1,p1:"naruto",assist:"kon",aiLevel:healTrial?6:1},()=>({uryuu:.1,chad:.5,ichigo_zero:.9}[rival]));
  const model=await cat.loadOriginalLoadingCatalog(),ok=(v,msg)=>{if(!v)throw Error(msg);};
  ok(m.isStockArcadeBleachFirstStage(mission)&&!m.isStockArcadeBleachFirstStage({...mission}),"true original opponent mission");
  let now=1000,state=l.createStockInitialLoading({fighters:["naruto",mission.p2.fighter],assists:["kon","orihime"],mapId:"jianchang",fighterModel:model.fighterModel,mapModel:model.mapModel},{mode:20,now:0,barScale:1,panelY:0}),boundary,events=[];
  const {promise:done,resolve:end,reject:fail}=Promise.withResolvers();
  const runtime=ex.createStockLoadingFighterExecutor({mode:20,mission,
    loadFighterPacks:async job=>job.seat===1?fighter.loadOriginalMode21FighterPacks(job):{stageTwo:await entry.loadOriginalArcadeSecondFighter(job)},
    loadKonPacks:kon.loadOriginalMode21KonPacks,loadArcadeOrihimePacks:enemy.loadOriginalArcadeOrihime,loadMapPack:map.loadOriginalMode40JianchangPack,loadBgmTrack:bgm.loadOriginalFightBgmTrack,
    onCallback(cb){state=l.updateStockInitialLoading(state,{now:++now,callback:cb});events.push([cb.type,cb.job.id,cb.track?.id??null]);if(cb.type==="fail")return end();
      for(const event of state.events)if(event.type==="load-job"&&!runtime.dispatch(event))fail(Error("load job refused"));
      if(cb.late)end();},
    onBoundary(e){boundary=e;end();}});
  const timeout=setTimeout(()=>fail(Error("original six queue stalled")),30000);
  let grant;
  try{
   state=l.updateStockInitialLoading(state,{now});ok(runtime.dispatch(state.events[0]),"first source load job");
   await done;
   if(bad){ok(!runtime.takeReady(state)&&!l.isStockReceiptedLoadingReady(state),"partial grant rejected");return {bad,completed:state.completed,reason:state.error??boundary?.reason,selected:mission.p2.fighter};}
   ok(state.phase==="panel-in","original panel "+JSON.stringify({error:state.error,boundary,events}));state=l.updateStockInitialLoading(state,{now:state.panelStarted+2999});ok(!runtime.takeReady(state),"no early claim");
   state=l.updateStockInitialLoading(state,{now:state.panelStarted+3000});ok(l.isStockReceiptedLoadingReady(state),"original hold complete");
   grant=runtime.takeReady(state);ok(grant&&grant.mission===mission&&grant.map.scene==="jianchang"&&grant.enemyOrihime&&enemy.isOriginalArcadeOrihime(grant.enemyOrihime)&&!grant.enemySai,"exact original six ready");
   ok(ex.ownsStockBattleLoadingReceipts(grant,state.completedReceipts)&&!ex.ownsStockBattleLoadingReceipts({...grant},state.completedReceipts)&&!runtime.takeReady(state),"one ready owner");
   const report={selected:mission.p2.fighter,receipts:state.completedReceipts.map(x=>[x.id,x.scope]),tracks:grant.bgm.map(x=>[x.id,x.url,x.rate,x.frames]),map:[grant.map.stage.p1pos,grant.map.stage.p2pos,grant.map.stage.floors.length],rate:[mission.attackRate,mission.hpRate]};
   if(["down-bisha-final","down-bisha-early","down-bisha-body-fatal"].includes(groundTrial))report.downFatal=await globalThis.verifyNarutoDownBishaFinal({load,grant,mission,state,ok,early:groundTrial==="down-bisha-early",body:groundTrial==="down-bisha-body-fatal"});
   if(groundTrial==="four-tail-down-u-steel")report.fourSteel=await globalThis.verifyFourTailDownUSteel({load,grant,mission,state,ok});
   if(groundTrial==="cpu-native-air-j")report.cpuNativeAirJ=await globalThis.verifyChadNativeAirJ({load,grant,mission,state,ok});
   if(groundTrial==="cpu-native-jump")report.cpuNativeJump=await globalThis.verifyBleachNativeJump({load,grant,mission,state,ok});
   if(groundTrial==="one-tail-up-u")report.oneTailUpU=await globalThis.verifyOneTailUpU({load,grant,mission,state,ok});
   if(groundTrial==="one-tail-throw2")report.oneTailThrow2=await globalThis.verifyOneTailThrow2({load,grant,mission,state,ok});
   if(groundTrial==="one-tail-throw1")report.oneTailThrow1=await globalThis.verifyOneTailThrow1({load,grant,mission,state,ok});
   if(groundTrial==="one-tail-up-j")report.oneTailUpJ=await globalThis.verifyOneTailUpJ({load,grant,mission,state,ok});
   if(groundTrial==="one-tail-down-j")report.oneTailDownJ=await globalThis.verifyOneTailDownJ({load,grant,mission,state,ok});
   if(groundTrial==="one-tail-down-u")report.oneTailDownU=await globalThis.verifyOneTailDownU({load,grant,mission,state,ok});
   if(groundTrial==="one-tail-u")report.oneTailU=await globalThis.verifyOneTailU({load,grant,mission,state,ok});
   if(groundTrial==="four-tail-air-contact")report.fourAirContact=await globalThis.verifyFourTailAirContact({load,grant,mission,state,ok});
   if(groundTrial==="four-tail-air-hurt")report.fourAirHurt=await globalThis.verifyFourTailAirHurt({load,grant,mission,state,ok});
   if(groundTrial==="four-tail-guard")report.fourGuard=await globalThis.verifyFourTailGuard({load,grant,mission,state,ok});
   if(groundTrial==="four-tail-air-u")report.fourAirU=await globalThis.verifyFourTailAirU({load,grant,mission,state,ok});
   if(groundTrial==="four-tail-air-j")report.fourAirJ=await globalThis.verifyFourTailAirJ({load,grant,mission,state,ok});
   if(groundTrial==="four-tail-jump")report.fourJump=await globalThis.verifyFourTailJump({load,grant,mission,state,ok});
   if(groundTrial==="four-tail-dash")report.fourDash=await globalThis.verifyFourTailDash({load,grant,mission,state,ok});
   if(groundTrial==="four-tail-throw2")report.fourThrow2=await globalThis.verifyFourTailThrow2({load,grant,mission,state,ok});
   if(groundTrial==="four-tail-throw1")report.fourThrow1=await globalThis.verifyFourTailThrow1({load,grant,mission,state,ok});
   if(groundTrial==="four-tail-si")report.fourSI=await globalThis.verifyFourTailSI({load,grant,mission,state,ok});
   if(groundTrial==="four-tail-i")report.fourI=await globalThis.verifyFourTailI({load,grant,mission,state,ok});
   if(groundTrial==="four-tail-wi")report.fourWI=await globalThis.verifyFourTailWI({load,grant,mission,state,ok});
   if(groundTrial==="four-tail-sj")report.fourSJ=await globalThis.verifyFourTailSJ({load,grant,mission,state,ok});
   if(groundTrial==="four-tail-wu")report.fourWU=await globalThis.verifyFourTailWU({load,grant,mission,state,ok});
   if(groundTrial==="four-tail-wj")report.fourWJ=await globalThis.verifyFourTailWJ({load,grant,mission,state,ok});
   if(groundTrial==="four-tail-u")report.fourU=await globalThis.verifyFourTailU({load,grant,mission,state,ok});
   if(groundTrial==="four-tail-down-u")report.fourDownU=await globalThis.verifyFourTailDownU({load,grant,mission,state,ok});
   if(groundTrial==="four-tail-hand-fatal")report.fourHand=await globalThis.verifyFourTailHandFatal({load,grant,mission,state,ok});
   if(groundTrial==="four-tail-winner"||groundTrial==="four-tail-j3-fatal")report.fourWinner=await globalThis.verifyFourTailWinner({load,grant,mission,state,ok,endCut:groundTrial==="four-tail-j3-fatal"?3:1});
   if(groundTrial==="four-tail-clock")report.fourTail=await globalThis.verifyNarutoFourTailClock({load,grant,mission,state,ok});
   if(groundTrial==="wankai-clock")report.wankai=await globalThis.verifyNarutoWankaiClock({load,grant,mission,state,ok});
   if(groundTrial==="down-bisha-clock")report.downCast=await globalThis.verifyNarutoDownBishaClock({load,grant,mission,state,ok});
   if(["upper-bisha","upper-final","upper-early"].includes(groundTrial))report.upper=await globalThis.verifyNarutoUpperBisha({load,grant,mission,state,ok,fatal:groundTrial==="upper-final",early:groundTrial==="upper-early"});
   if(["bisha-control","bisha-fatal-control","bisha-early-control"].includes(groundTrial))report.bisha=await globalThis.verifyNarutoGroundBishaControl({load,grant,mission,state,ok,fatal:groundTrial==="bisha-fatal-control",early:groundTrial==="bisha-early-control"});
   if(throw2Trial||throw2FatalTrial||throw2EarlyTrial){
    const [player,strike,cam,source]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","original-naruto-throw2"].map(load)),stage=grant.map.stage,y=stage.playerBottom,lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),pack=grant.p1.narutoThrow2,result=[];
    ok(source.isOriginalNarutoThrow2Combat(pack)&&source.isOriginalNarutoThrow2(pack.action)&&pack.magic.frames.length===10,"signed clone cast and common source Type4");
    for(const facing of [1,-1])for(const life of throw2EarlyTrial?[20,40,60,80,100]:[throw2FatalTrial?120:500]){
     const pos={slot:"p1",x:1000,y,facing},a=player.beginArcadeNarutoPlayer(mission,pos,500),far=lane.beginTarget({x:1000+120*facing,y,facing:-facing,hp:500}),camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,far),controls={skill:true,[facing===1?"right":"left"]:true},context={stage,camera,mode:20,actionEnabled:true,narutoThrow2:pack.action,narutoGroundU:grant.p1.narutoGroundU,catch2Buffered:true,animation:true,tick:1};
     const warm=player.stepArcadeNarutoPlayer(a,mission,far,{},context).actor,fail=player.stepArcadeNarutoPlayer(warm,mission,far,controls,{...context,downJTargetBody:lane.body(far)});
     ok(!fail.boundary&&fail.actor.active==="naruto-u","actual far directional U falls through neutral U");
     let proof=null;
     for(let gap=18;gap<=32;gap++){
      let attacker=warm,victim=lane.beginTarget({x:1000+gap*facing,y,facing:-facing,hp:life}),frames=new Set(),hits=[],held=[],cues=[],phases=new Set(),floor=[];
      const missing=player.stepArcadeNarutoPlayer(attacker,mission,victim,controls,{...context,narutoThrow2:null,downJTargetBody:lane.body(victim)});
      if(missing.boundary==="naruto-throw2-source"){
       const refused=player.stepArcadeNarutoPlayer(attacker,mission,victim,controls,{...context,catch2Buffered:false,downJTargetBody:lane.body(victim)});
       ok(!refused.boundary&&refused.actor.active==="naruto-u","expired catch2 buffer falls through");
      }
      for(let t=1;t<260;t++){
       const c={...context,animation:t%2===0,tick:t,downJTargetBody:lane.body(victim),catch2Buffered:t<=2};
       const r=player.stepArcadeNarutoPlayer(attacker,mission,victim,t<=2?controls:{},c);ok(r&&!r.boundary,"source throw2 controls "+JSON.stringify(r?.boundary));attacker=r.actor;if(attacker.active==="naruto-throw2")frames.add(attacker.frame);if(attacker.throw2Cue)cues.push(attacker.frame);
       victim=lane.advance(victim,attacker,{action:"idle",left:false,right:false},c);if(victim.catchHeld)held.push(victim.frame);if(victim.active==="throw2-fly")phases.add(victim.flyPhase);if(victim.downJFloorEvents?.length)floor.push(...victim.downJFloorEvents);
       const h=c.animation?lane.sample(attacker,victim,{animation:true,opposingPair:true}):null;
       if(h){ok(!lane.sample({...attacker},victim,{animation:true,opposingPair:true})&&!lane.sample(attacker,{...victim},{animation:true,opposingPair:true}),"reject forged second throw sample");
        if((throw2FatalTrial||throw2EarlyTrial)&&h.hpAfter===0){
         const death=await load("stock-arcade-naruto-throw2-death"),args={mission,entry:grant.p2.stageTwo,resources:grant,receipts:state.completedReceipts,hit:h,victim,attacker,autoEndRoundAble:true,endLocked:false,isTimerOver:false};
         ok(!death.beginArcadeNarutoThrow2Fatal({...args,attacker:{...attacker}})&&!death.beginArcadeNarutoThrow2Fatal({...args,victim:{...victim}})&&!death.beginArcadeNarutoThrow2Fatal({...args,hit:{...h}})&&!death.beginArcadeNarutoThrow2Fatal({...args,isTimerOver:true}),"fake final throw receipt refused");
         let d=death.beginArcadeNarutoThrow2Fatal(args);ok(d&&death.ownsArcadeNarutoThrow2Fatal(d)&&!death.ownsArcadeNarutoThrow2Fatal({...d})&&!death.beginArcadeNarutoThrow2Fatal(args)&&d.actor.hp===0&&d.actor.qi===1.6&&d.actor.vecY===0&&d.actor.vecX===(throw2EarlyTrial?0:-10*facing)&&d.actionState===(throw2EarlyTrial?21:22),"source signed ordinary or horizontal-pull KO");
         if(throw2EarlyTrial){
          ok(d.first&&!d.lockedFinal&&d.actor.hold===33,"first sh21 source ordinary hold");const phase=new Set([d.phase]),events=[],locked=[],frozen=d;
          for(let n=1;n<360&&d.phase!=="dead";n++){
           const animation=d.lockedFinal?n%4===0:n%2===0,speedPlus=d.lockedFinal?.25:.5,r=death.advanceArcadeNarutoThrow2Fatal(d,{animationTick:animation,speedPlus,camera:{zoom:camera.zoom,screenRect:camera.targetRect}});d=r.state;events.push(...r.events);phase.add(d.phase);
           const q=player.stepArcadeNarutoPlayer(attacker,mission,d.actor,{}, {...context,animation,tick:t+n,actionEnabled:false});ok(q&&!q.boundary,"real winner remaining source action");attacker=q.actor;
           if(animation&&!d.lockedFinal){
            const c=death.sampleArcadeNarutoThrow2Locked(d,attacker);
            if(c){ok(!death.sampleArcadeNarutoThrow2Locked(d,attacker)&&!death.sampleArcadeNarutoThrow2Locked(d,{...attacker})&&!death.claimArcadeNarutoThrow2Locked(c.death,d,{...attacker},c.hit)&&death.claimArcadeNarutoThrow2Locked(c.death,d,attacker,c.hit)&&!death.claimArcadeNarutoThrow2Locked(c.death,d,attacker,c.hit),"one authentic corpse source hit");locked.push([c.hit.frame,c.hit.hitVO.id,c.death.actor.hp,c.death.actor.qi,c.death.actionState]);d=c.death;}
           }
          }
          const expected=(120-life)/20;ok(d.phase==="dead"&&d.first&&d.lockedFinal&&d.lockedCount===expected&&locked.length===expected&&locked.every((r,i)=>r[0]===h.frame+4*(i+1)&&r[2]===0&&Math.abs(r[3]-(i+2)*1.6)<1e-8)&&locked.at(-1)[1]==="sh22"&&locked.at(-1)[4]===22&&events.map(e=>e.symbolId).join(",")==="543,261"&&Math.abs(d.actor.qi-(expected+1)*1.6)<1e-8,"all actual HP-locked source markers "+JSON.stringify({initial:h.frame,life,locked,phase:[...phase],events,death:d.phase}));
          proof={gap,life,first:hits,last:[h.frame,h.hitVO.id,h.hpAfter],locked,phases:[...phase],events};break;
         }
         const phase=new Set([d.phase]),events=[],hurtFrames=new Set([d.frame]);
         for(let n=1;n<220&&d.phase!=="dead";n++){const r=death.advanceArcadeNarutoThrow2Fatal(d,{animationTick:n%4===0,speedPlus:.25,camera:{zoom:camera.zoom,screenRect:camera.targetRect}});d=r.state;phase.add(d.phase);hurtFrames.add(d.frame);events.push(...r.events);}
         ok([...phase].join(",")==="beaten,fly,land,bounce,down,dead"&&d.actor.hp===0&&d.actionState===30&&events.map(e=>e.symbolId).join(",")==="543,261"&&events.map(e=>e.soundId).join(",")==="16,22","source normal dying fly with bounce "+JSON.stringify({phase:[...phase],events,hurtFrames:[...hurtFrames]}));
         proof={gap,first:hits,last:[h.frame,h.hitVO.id,h.hpAfter],phases:[...phase],events,hurtFrames:[...hurtFrames]};break;
        }
        const prior=victim;victim=lane.beginHurt(h,victim);ok(victim&&!lane.beginHurt(h,prior),"single receipt");hits.push([h.frame,h.hitVO.id,h.hpAfter,victim.vecX*facing,victim.actionState]);if(victim.active==="throw2-fly")phases.add(victim.flyPhase);}
       if(frames.size&&attacker.pose==="idle"&&victim.pose==="idle")break;
      }
      if(proof)break;
      if(hits.length===7){
       ok(victim.hp===380&&attacker.qi===20&&held.every(n=>n==={uryuu:985,chad:859,ichigo_zero:604}[rival])&&frames.has(603)&&attacker.pose==="idle"&&cues.join(",")==="555"&&hits[0][2]===500&&hits[6][3]===-10&&hits[6][4]===22&&[...phases].join(",")==="beaten,fly,land,bounce,down,get-up"&&floor.map(e=>e.symbol).join(",")==="543,261"&&missing.boundary==="naruto-throw2-source","complete source repeated magic and pull "+JSON.stringify({hits,held,phases:[...phases],floor,frames:[...frames],cues}));
       proof={gap,hits,held:[...new Set(held)],frames:[...frames],cues,phases:[...phases],floor};break;
      }
     }
     ok(proof,"actual source second throw both directions");result.push({facing,...proof});
    }
    report.throw2=result;
   }
   if(throw1Trial||throw1FatalTrial){
    const [player,strike,cam,catchAPI,rects]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","original-naruto-throw1","stock-second-j"].map(load)),stage=grant.map.stage,y=stage.playerBottom,lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),pack=grant.p1.narutoThrow1,media=grant.p1.narutoThrow1Contact,result=[];
    ok(catchAPI.isOriginalNarutoThrow1(pack)&&catchAPI.isOriginalNarutoThrow1Contact(media)&&media.audio.length===5344&&media.read(9)&&!media.read(10),"signed Type11 source media");
    for(const facing of [1,-1]){
     const pos={slot:"p1",x:1000,y,facing},a=player.beginArcadeNarutoPlayer(mission,pos,500),far=lane.beginTarget({x:1000+120*facing,y,facing:-facing,hp:500}),camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,far),controls={attack:true,[facing===1?"right":"left"]:true},context={stage,camera,mode:20,actionEnabled:true,narutoThrow1:pack,catch1Buffered:true,animation:true,tick:1};
     const warm=player.stepArcadeNarutoPlayer(a,mission,far,{},context).actor,fail=player.stepArcadeNarutoPlayer(warm,mission,far,controls,{...context,downJTargetBody:lane.body(far)});
     ok(!fail.boundary&&fail.actor.active==="attack"&&fail.actor.actionLabel==="砍1","geometric catch failure falls through to true J1");
     let proof=null;
     for(let gap=18;gap<=40;gap++){
      let attacker=warm,victim=lane.beginTarget({x:1000+gap*facing,y,facing:-facing,hp:throw1FatalTrial?40:500}),frames=new Set(),hits=[],held=[],cues=[];
      const missing=player.stepArcadeNarutoPlayer(attacker,mission,victim,controls,{...context,narutoThrow1:null,downJTargetBody:lane.body(victim)});
      if(missing.boundary==="naruto-throw1-source"){
       const refused=player.stepArcadeNarutoPlayer(attacker,mission,victim,controls,{...context,catch1Buffered:false,downJTargetBody:lane.body(victim)});
       ok(!refused.boundary&&refused.actor.active==="attack","expired catch buffer falls through");
      }
      for(let t=1;t<160;t++){
       const c={...context,animation:t%2===0,tick:t,downJTargetBody:lane.body(victim),catch1Buffered:t<=2};
       const r=player.stepArcadeNarutoPlayer(attacker,mission,victim,t<=2?controls:{},c);ok(r&&!r.boundary,"source throw1 controls "+JSON.stringify(r?.boundary));attacker=r.actor;if(attacker.active==="naruto-throw1")frames.add(attacker.frame);if(attacker.throw1Cue)cues.push(attacker.frame);
       victim=lane.advance(victim,attacker,{action:"idle",left:false,right:false},c);if(victim.catchHeld)held.push(victim.frame);
       const h=c.animation?lane.sample(attacker,victim,{animation:true,opposingPair:true}):null;
       if(h){ok(!lane.sample({...attacker},victim,{animation:true,opposingPair:true})&&!lane.sample(attacker,{...victim},{animation:true,opposingPair:true}),"reject forged throw sample");
        if(throw1FatalTrial&&h.hpAfter===0){
         const death=await load("stock-arcade-naruto-air-j-death"),args={mission,entry:grant.p2.stageTwo,resources:grant,receipts:state.completedReceipts,hit:h,victim,attacker,autoEndRoundAble:true,endLocked:false,isTimerOver:false};
         ok(!death.beginArcadeNarutoThrow1Fatal({...args,attacker:{...attacker}})&&!death.beginArcadeNarutoThrow1Fatal({...args,victim:{...victim}})&&!death.beginArcadeNarutoThrow1Fatal({...args,hit:{...h}})&&!death.beginArcadeNarutoThrow1Fatal({...args,isTimerOver:true})&&!death.beginArcadeNarutoAirJFatal(args),"signed specific throw death, no AirJ or cloned receipt");
         let d=death.beginArcadeNarutoThrow1Fatal(args);ok(d&&death.ownsArcadeNarutoThrow1Fatal(d)&&!death.ownsArcadeNarutoAirJFatal(d)&&!death.ownsArcadeNarutoThrow1Fatal({...d})&&!death.beginArcadeNarutoThrow1Fatal(args)&&d.actor.qi===4&&d.actor.hold===33&&d.actor.vecX===5*facing&&d.actor.vecY===0,"source long ordinary fatal hit");
         const phases=new Set([d.phase]),events=[],hurtFrames=new Set([d.frame]);let maxY=y;
         for(let n=1;n<100&&d.phase!=="dead";n++){const r=death.advanceArcadeNarutoThrow1Fatal(d,{animationTick:n%2===0,camera:{zoom:camera.zoom,screenRect:camera.targetRect}});d=r.state;phases.add(d.phase);hurtFrames.add(d.frame);maxY=Math.max(maxY,d.actor.y);for(const e of r.events)events.push({...e,age:d.actor.age});}
         ok([...phases].join(",")==="beaten,bounce,down,dead"&&d.actor.hp===0&&d.actor.age===38&&maxY===y&&events.length===2&&events[0].type==="floor-impact"&&events[0].symbolId===261&&events[0].soundId===22&&events[0].age===34&&events[1].type==="death-voice"&&hurtFrames.size===10,"source ordinary long hold and floor death "+JSON.stringify({phases:[...phases],events,age:d.actor.age,maxY,y,hurtFrames:[...hurtFrames]}));
         proof={gap,first:hits[0],last:[h.frame,h.hitVO.id,h.hpAfter],phases:[...phases],events,hurtFrames:[...hurtFrames],maxY};break;
        }
        const prior=victim;victim=lane.beginHurt(h,victim);ok(victim&&!lane.beginHurt(h,prior),"single receipt");hits.push([h.frame,h.hitVO.id,h.hpAfter,victim.vecX*facing,victim.hurtHold,victim.catchHeld]);}
       if(frames.size&&attacker.pose==="idle"&&victim.pose==="idle")break;
      }
      if(proof)break;
      if(hits.length===2&&hits[0][1]==="sh1"&&hits[1][1]==="sh12"){
       ok(victim.hp===450&&attacker.qi===10&&held.every(n=>n==={uryuu:985,chad:859,ichigo_zero:604}[rival])&&held.length>0&&frames.has(539)&&attacker.pose==="idle"&&cues.join(",")==="525"&&hits[0][2]===500&&hits[0][4]===33&&hits[1][3]===5&&hits[1][4]===33,"complete source catch and release "+JSON.stringify({hits,held,frames:[...frames],cues}));
       ok(missing.boundary==="naruto-throw1-source","missing authentic source must not substitute J1");proof={gap,hits,held:[...new Set(held)],frames:[...frames],cues};break;
      }
     }
     ok(proof,"actual source throw both directions");result.push({facing,...proof});
    }
    report.throw1=result;
   }
   if(airUTrial||airUHitTrial||airULinkHitTrial||airUFatalTrial){
    const [player,strike,cam,rects,air]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","stock-second-j","stock-arcade-naruto-air-u"].map(load)),stage=grant.map.stage,y=stage.playerBottom,pack=grant.p1.narutoAirU,reportRows=[];
    for(const facing of [1,-1])for(const link of [false,true]){
     const lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),pos={slot:"p1",x:1000,y,facing};
     let a=player.beginArcadeNarutoPlayer(mission,pos,500),far=lane.beginTarget({x:1000-300*facing,y,facing,hp:500});
     const camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,far),context={stage,camera,mode:20,actionEnabled:true,narutoAirU:pack,narutoAirJ:grant.p1.narutoAirJ},shadow=air.createNarutoAirUShadow(pack);
     ok(!air.canEnterArcadeNarutoAirU(a,{skill:true},true,mission),"no air U while standing");
     let high=false,started=false,linked=false,earlierRejected=!link,landed=false,loops=0,recoil=null,dive=null,minY=y,frames=new Set(),jFrames=new Set(),marker=[],cues=[],shadowFrames=new Set();
     for(let t=1;t<500;t++){
      const animation=t%2===0,was=a,enter=!high&&a.inAir&&a.y<390;
      if(enter)high=true;
      let input=enter?(link?{attack:true}:{skill:true}):!high?{jump:true}:link&&!linked&&a.active==="naruto-air-j"&&a.frame>=92?{skill:true}:{};
      if(input.skill&&link)linked=true;
      if(link&&a.active==="naruto-air-j"&&a.frame===90&&!earlierRejected){
       const early=player.stepArcadeNarutoPlayer(a,mission,far,{skill:true},{...context,animation:true,tick:t});
       ok(!early.boundary&&early.actor.active==="naruto-air-j","no premature F90 air U");earlierRejected=true;
      }
      shadow.advance(animation,was);
      const r=player.stepArcadeNarutoPlayer(a,mission,far,input,{...context,animation,tick:t});ok(r&&!r.boundary,"source double K and modern dive");a=r.actor;shadow.observe(a);
      minY=Math.min(minY,a.y);for(const e of shadow.read().shadows)shadowFrames.add(e.frame);
      if(player.isArcadeNarutoPlayerAirJ(a,mission))jFrames.add(a.frame);
      if(player.isArcadeNarutoPlayerAirU(a,mission)){
       started=true;frames.add(a.frame);if(a.airUSound&&animation)cues.push(a.airUSound);if(a.airUState.looped)loops++;landed||=a.airUState.landed;
       if(a.frame===109&&!recoil)recoil=[a.vecX*facing,a.vecY,a.qi];
       if(a.frame===111&&!dive)dive=[a.vecX*facing,a.vecY,a.qi];
       if(a.airUState.phase==="air-u")ok(a.airUState.airHitTimes===0&&a.airUState.jumpTimes===0,"source dive consumes aerial budgets");
       else ok(a.airUState.airHitTimes===1&&a.airUState.jumpTimes===2,"source custom floor callback restores budgets");
       const h=player.readArcadeNarutoPlayerAirUHit(a,mission,pack);
       if(h&&animation&&a.frame===111&&!marker.length){const b=lane.body(far),edge=facing===1?h.rect.right-(b.left-far.x):h.rect.left-(b.right-far.x),rect=x=>({left:b.left-far.x+x,right:b.right-far.x+x,top:h.rect.top+1,bottom:h.rect.top+2});
        ok(!rects.stockSecondJIntersection(h.rect,rect(edge))&&Math.abs(rects.stockSecondJIntersection(h.rect,rect(edge-.001*facing)).width-.001)<1e-6&&!player.readArcadeNarutoPlayerAirUHit({...a},mission,pack),"strict signed dive marker");marker.push([h.frame,h.hitVO.id,h.hitVO.power,h.hitVO.hity]);}
      }
      if(started&&a.pose==="idle"&&!shadow.read().shadows.length)break;
     }
     ok(started&&high&&(!link||linked&&earlierRejected&&jFrames.has(92))&&landed&&loops>0&&minY<390&&a.pose==="idle"&&a.y===y&&a.qi===5&&cues.join(",")==="84"&&recoil.join(",")==="-4,-4,5"&&dive.join(",")==="16,12,5"&&marker.length===1&&shadowFrames.size>0&&frames.has(125),"source modern Air U and custom landing complete");
     let combat=null;if(airUHitTrial&&!link){
      for(const gap of [24,30,36,42,50]){
       let attacker=player.beginArcadeNarutoPlayer(mission,pos,500),victim=lane.beginTarget({x:pos.x+gap*facing,y,facing:-facing,hp:500}),began=false,ready=false,hitRow=null,maxY=y,phasesH=new Set(),framesH=new Set(),floorEvents=[],downHold=new Set();
       for(let t=1;t<400;t++){
        const c={...context,animation:t%2===0,tick:t},attack=!began&&attacker.inAir&&attacker.y<530,keys=attack?{skill:true}:!ready?{jump:true}:{};
        if(attacker.inAir)ready=true;
        const r=player.stepArcadeNarutoPlayer(attacker,mission,victim,keys,c);ok(r&&!r.boundary,"source low modern dive");attacker=r.actor;began||=attacker.active==="naruto-air-u";
        victim=lane.advance(victim,attacker,{action:"idle",left:false,right:false},c);maxY=Math.max(maxY,victim.y);
        if(victim.active==="air-u-heavy-down"){framesH.add(victim.frame);phasesH.add(victim.flyPhase);if(victim.flyPhase==="heavy-down")downHold.add(victim.downLeft);}
        if(victim.airUFloorEvents?.length)floorEvents.push(...victim.airUFloorEvents);
        const options={animation:true,opposingPair:true},h=c.animation?lane.sample(attacker,victim,options):null;
        if(h){ok(!hitRow&&!lane.sample({...attacker},victim,options)&&!lane.sample(attacker,{...victim},options)&&!lane.sample(attacker,victim,{...options,animation:false}),"signed single source dive hit");
         const prior=victim;victim=lane.beginHurt(h,victim);ok(victim&&!lane.beginHurt(h,prior)&&victim.hp===420&&victim.vecX===10*facing&&victim.vecY===10&&victim.actionState===22,"native Type3 heavy-down receipt and velocity");
         hitRow={frame:h.frame,hp:victim.hp,vo:h.hitVO,velocity:[victim.vecX*facing,victim.vecY]};framesH.add(victim.frame);phasesH.add(victim.flyPhase);}
        if(began&&attacker.pose==="idle"&&victim.pose==="idle")break;
       }
       if(hitRow){const idleEntryY=victim.y,settled=lane.advance(victim,attacker,{action:"idle",left:false,right:false},{...context,animation:false});ok(Math.abs(maxY-(y+5))<1e-8&&idleEntryY>y&&settled.y===y&&[...phasesH].join(",")==="beaten,land,heavy-down,get-up"&&downHold.has(30)&&downHold.has(1)&&floorEvents.length===1&&floorEvents[0].shakeY===2,"source no-bounce heavy-down 30 callbacks and exact floor "+JSON.stringify({maxY,phases:[...phasesH],floorEvents,down:[...downHold],finalY:victim.y}));combat={gap,hitRow,maxY,frames:[...framesH],phases:[...phasesH],floorEvents,idleEntryY,settledY:settled.y};break;}
      }
      ok(combat,"actual signed Air U contact");
      const fx=await load("original-stock-rukia-air-u-floor-effects"),audio=grant.p1.narutoAirUFloor.audio,canvas=new OffscreenCanvas(400,300),ctx=canvas.getContext("2d");
      for(const [kind,symbol] of [["heavy-floor",280],["floor-smoke",246]]){const p=fx.readOriginalRukiaAirUFloorEffectFrame(grant.p1.narutoAirUFloor.floor,kind,0);ok(p?.symbol===symbol&&!fx.readOriginalRukiaAirUFloorEffectFrame(grant.p1.narutoAirUFloor.floor,kind,17),"source heavy floor lifecycle");const c=p.cell;ctx.clearRect(0,0,400,300);ctx.drawImage(p.image,c.sx,c.sy,c.sw,c.sh,200+c.x,180+c.y,c.sw,c.sh);ok(ctx.getImageData(0,0,400,300).data.some((v,i)=>i%4===3&&v),"source heavy floor actual pixels");}
      ok(audio.length===33888&&audio.sampleRate===22050&&audio.getChannelData(0).some(x=>x!==0),"source heavy #19 PCM");
     }
     let chainCombat=null;if(airULinkHitTrial&&link){
      for(const gap of [24,30,36,42]){
       let attacker=player.beginArcadeNarutoPlayer(mission,pos,500),victim=lane.beginTarget({x:pos.x+gap*facing,y,facing:-facing,hp:500}),began=false,ready=false,follow=false,hits=[],floorEvents=[];
       for(let t=1;t<400;t++){
        const c={...context,animation:t%2===0,tick:t},attack=!began&&attacker.inAir&&attacker.y<500,skill=!follow&&attacker.active==="naruto-air-j"&&attacker.frame>=92,keys=attack?{attack:true}:skill?{skill:true}:!ready?{jump:true}:{};
        if(attacker.inAir)ready=true;if(skill)follow=true;
        const r=player.stepArcadeNarutoPlayer(attacker,mission,victim,keys,c);ok(r&&!r.boundary,"source Air J to Air U combat");attacker=r.actor;began||=attacker.active==="naruto-air-j";
        victim=lane.advance(victim,attacker,{action:"idle",left:false,right:false},c);if(victim.airUFloorEvents?.length)floorEvents.push(...victim.airUFloorEvents);
        const options={animation:true,opposingPair:true},h=c.animation?lane.sample(attacker,victim,options):null;
        if(h){ok(!lane.sample({...attacker},victim,options)&&!lane.sample(attacker,{...victim},options),"no cloned chained contact");const prior=victim;victim=lane.beginHurt(h,victim);ok(victim&&!lane.beginHurt(h,prior),"spent contact");
         hits.push({frame:h.frame,id:h.hitVO.id,hp:h.hpAfter,follow:h.airJFollow??false,victimY:h.victimYBefore??null,velocity:[victim.vecX*facing,victim.vecY]});}
        if(follow&&attacker.pose==="idle"&&victim.pose==="idle")break;
       }
       if(hits.length===2){ok(hits[0].id==="tk"&&hits[0].hp===470&&hits[1].id==="tz"&&hits[1].hp===390&&hits[1].follow&&hits[1].victimY>y&&hits[1].victimY<=y+4&&floorEvents.length===1,"source two-hit chain retains positive ordinary body displacement");chainCombat={gap,hits,floorEvents};break;}
      }
      ok(chainCombat,"both signed airborne chain contacts");
     }
     let fatalProof=null;if(airUFatalTrial){
      const deathApi=await load("stock-arcade-naruto-air-u-death");
      let attacker=player.beginArcadeNarutoPlayer(mission,pos,500),victim=lane.beginTarget({x:pos.x+24*facing,y,facing:-facing,hp:link?100:80}),began=false,ready=false,follow=false;
      for(let t=1;t<160;t++){
       const c={...context,animation:t%2===0,tick:t},attack=!began&&attacker.inAir&&attacker.y<(link?500:530),skill=link&&!follow&&attacker.active==="naruto-air-j"&&attacker.frame>=92,keys=attack?(link?{attack:true}:{skill:true}):skill?{skill:true}:!ready?{jump:true}:{};
       if(attacker.inAir)ready=true;if(skill)follow=true;
       const r=player.stepArcadeNarutoPlayer(attacker,mission,victim,keys,c);ok(r&&!r.boundary,"source lethal modern dive");attacker=r.actor;began||=["naruto-air-j","naruto-air-u"].includes(attacker.active);
       victim=lane.advance(victim,attacker,{action:"idle",left:false,right:false},c);
       const hit=c.animation?lane.sample(attacker,victim,{animation:true,opposingPair:true}):null;if(!hit)continue;
       if(hit.hpAfter>0){victim=lane.beginHurt(hit,victim);continue;}
       const args={mission,entry:grant.p2.stageTwo,resources:grant,receipts:state.completedReceipts,hit,victim,attacker,autoEndRoundAble:true,endLocked:false,isTimerOver:false};
       ok(!deathApi.beginArcadeNarutoAirUFatal({...args,attacker:{...attacker}})&&!deathApi.beginArcadeNarutoAirUFatal({...args,victim:{...victim}})&&!deathApi.beginArcadeNarutoAirUFatal({...args,hit:{...hit}})&&!deathApi.beginArcadeNarutoAirUFatal({...args,isTimerOver:true}),"fake source fatal and timeout refused");
       let d=deathApi.beginArcadeNarutoAirUFatal(args);ok(d&&d.actor.hp===0&&!d.actor.alive&&d.actionState===22&&d.actor.vecX===10*facing&&d.actor.vecY===10&&!deathApi.beginArcadeNarutoAirUFatal(args),"one signed direct heavy fatal");
       const phase=new Set([d.phase]),floor=[];for(let i=1;i<220&&d.phase!=="dead";i++){const step=deathApi.advanceArcadeNarutoAirUFatal(d,{animationTick:i%4===0,speedPlus:.25,camera:{zoom:camera.zoom,screenRect:camera.targetRect}});d=step.state;phase.add(d.phase);floor.push(...step.events);}
       ok(d.phase==="dead"&&[...phase].join(",")==="beaten,land,heavy-down,dead"&&floor.length===1&&floor[0].type==="heavy-floor"&&floor[0].shakeY===2,"source lethal heavy floor once, no bounce or recovery");fatalProof={frame:hit.frame,victimY:hit.victimYBefore??y,link:!!hit.airJFollow,phases:[...phase],floor};break;
      }
      ok(fatalProof&&fatalProof.link===link,"source direct and chained heavy fatal");
     }
     reportRows.push({facing,link,jFrames:[...jFrames],frames:[...frames],loops,recoil,dive,marker,cues,shadow:[...shadowFrames],landed,minY,...(combat?{combat}:{}),...(chainCombat?{chainCombat}:{}),...(fatalProof?{fatalProof}:{})});
    }
    report.airU=reportRows;
   }
   if(airJTrial||airJHitTrial||airJFatalTrial){
    const [player,strike,cam,rects]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","stock-second-j"].map(load)),stage=grant.map.stage,y=stage.playerBottom,pack=grant.p1.narutoAirJ,reportRows=[];
    for(const facing of [1,-1]){
     const lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),pos={slot:"p1",x:1000,y,facing};
     let a=player.beginArcadeNarutoPlayer(mission,pos,500),far=lane.beginTarget({x:1000-300*facing,y,facing:facing,hp:500});
     const camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,far),context={stage,camera,mode:20,actionEnabled:true,narutoAirJ:pack,narutoAirU:grant.p1.narutoAirU};
     let armed=false,started=false,landed=false,steered=false,grantLink=false,frames=new Set(),marker=[],cues=[],minY=y;
     for(let t=1;t<400;t++){
      const old=a,attack=!started&&a.inAir&&a.y<490,steer=started&&a.airJState?.phase==="air-j"&&a.frame===88,keys=attack?{attack:true,up:facing===1,down:facing===-1}:!armed?{jump:true}:steer?(facing===1?{left:true}:{right:true}):{};
      if(a.inAir)armed=true;
      const r=player.stepArcadeNarutoPlayer(a,mission,far,keys,{...context,animation:t%2===0,tick:t});ok(r&&!r.boundary,"source jump and airborne J control");a=r.actor;minY=Math.min(minY,a.y);
      if(player.isArcadeNarutoPlayerAirJ(a,mission)){
       started=true;frames.add(a.frame);if(a.airJSound&&t%2===0)cues.push(a.airJSound);landed||=a.move?.evidence?.event==="land";if(a.airJState.phase==="landing")ok(a.airJState.airHitTimes===1&&a.airJState.jumpTimes===2,"source touchFloor restores budgets");
       if(a.airJState.phase==="air-j"){
        ok(a.airJState.airHitTimes===0&&a.airJState.jumpTimes===0&&a.facing===facing,"source one air hit and jump budget consumed");
        if(steer){ok(Math.abs(a.x-old.x+4*facing)<1e-8&&a.vecX===0,"source air move changes position but not direct");steered=true;}
       }
       const hit=player.readArcadeNarutoPlayerAirJHit(a,mission,pack);
       if(hit&&t%2===0&&[89,91].includes(a.frame)){
        const body=lane.body(far),edge=facing===1?hit.rect.right-(body.left-far.x):hit.rect.left-(body.right-far.x),rect=x=>({left:body.left-far.x+x,right:body.right-far.x+x,top:hit.rect.top+1,bottom:hit.rect.top+2});
        ok(!rects.stockSecondJIntersection(hit.rect,rect(edge))&&!rects.stockSecondJIntersection(hit.rect,rect(edge+.001*facing))&&Math.abs(rects.stockSecondJIntersection(hit.rect,rect(edge-.001*facing)).width-.001)<1e-6&&!player.readArcadeNarutoPlayerAirJHit({...a},mission,pack),"strict frame-specific source marker and no cloned actor");
        marker.push([hit.frame,hit.hitVO.id,hit.hitVO.power,hit.hitVO.hity,hit.rect.right-hit.rect.left]);
       }
       if(a.frame===92&&!grantLink){const test=player.stepArcadeNarutoPlayer(a,mission,far,{skill:true},{...context,animation:true,tick:t});ok(!test.boundary&&player.isArcadeNarutoPlayerAirU(test.actor,mission)&&test.actor.frame===109&&test.actor.qi===5,"actual source air U grant despite spent air hit");grantLink=true;}
      }
      if(started&&a.pose==="idle")break;
     }
     ok(started&&steered&&landed&&grantLink&&a.pose==="idle"&&a.y===y&&a.airJSpent===false&&a.qi===0&&cues.join(",")==="58"&&marker.length===2&&marker[0][4]!==marker[1][4]&&frames.has(95)&&frames.has(69)&&frames.has(78),"signed Air J complete whiff and source land");
     let combat=null;if(airJHitTrial||airJFatalTrial){
      for(const gap of [24,30,36,42]){
       let attacker=player.beginArcadeNarutoPlayer(mission,pos,500),victim=lane.beginTarget({x:pos.x+gap*facing,y,facing:-facing,hp:airJFatalTrial?20:500}),began=false,ready=false,hitRow=null,maxY=y,framesHit=new Set();
       for(let t=1;t<400;t++){
        const c={...context,animation:t%2===0,tick:t},attack=!began&&attacker.inAir&&attacker.y<530,keys=attack?{attack:true}:!ready?{jump:true}:{};
        if(attacker.inAir)ready=true;
        const r=player.stepArcadeNarutoPlayer(attacker,mission,victim,keys,c);ok(r&&!r.boundary,"source low Air J");attacker=r.actor;began||=attacker.active==="naruto-air-j";
        victim=lane.advance(victim,attacker,{action:"idle",left:false,right:false},c);maxY=Math.max(maxY,victim.y);if(victim.active==="hurt"&&victim.frame!==1)framesHit.add(victim.frame);
        const options={animation:true,opposingPair:true},h=c.animation?lane.sample(attacker,victim,options):null;
        if(h){ok(!hitRow&&!lane.sample({...attacker},victim,options)&&!lane.sample(attacker,{...victim},options)&&!lane.sample(attacker,victim,{...options,animation:false}),"one source hit and counterfeit sample refusals");
         if(airJFatalTrial){
          const death=await load("stock-arcade-naruto-air-j-death"),args={mission,entry:grant.p2.stageTwo,resources:grant,receipts:state.completedReceipts,hit:h,victim,attacker,autoEndRoundAble:true,endLocked:false,isTimerOver:false};
          ok(!death.beginArcadeNarutoAirJFatal({...args,hit:{...h}})&&!death.beginArcadeNarutoAirJFatal({...args,victim:{...victim}})&&!death.beginArcadeNarutoAirJFatal({...args,attacker:{...attacker}})&&!death.beginArcadeNarutoAirJFatal({...args,endLocked:true})&&!death.beginArcadeNarutoAirJFatal({...args,isTimerOver:true}),"Air J fake receipt, actor or settled round rejected");
          let d=death.beginArcadeNarutoAirJFatal(args);
          ok(d&&death.ownsArcadeNarutoAirJFatal(d)&&!death.ownsArcadeNarutoAirJFatal({...d})&&!death.beginArcadeNarutoAirJFatal(args)&&d.actor.vecX===3*facing&&d.actor.vecY===8&&d.actor.qi===2.4,"signed authentic Air J KO at grounded target");
          let maxY=d.actor.y;const phases=new Set([d.phase]),events=[],frames=new Set([d.frame]);
          for(let n=1;n<100&&d.phase!=="dead";n++){const r=death.advanceArcadeNarutoAirJFatal(d,{animationTick:n%2===0,speedPlus:.5,camera:{zoom:camera.zoom,screenRect:camera.targetRect}});d=r.state;events.push(...r.events);phases.add(d.phase);frames.add(d.frame);maxY=Math.max(maxY,d.actor.y);}
          ok([...phases].join(",")==="beaten,bounce,down,dead"&&maxY===y+4&&d.actor.hp===0&&d.actor.actionState===30&&events.map(e=>e.type).join(",")==="floor-impact,death-voice"&&events[0].symbolId===261&&events[0].soundId===22&&events[0].shakeY===2&&frames.size===10,"Air J original low floor KO "+JSON.stringify({phases:[...phases],frames:[...frames],maxY,y,events,finalY:d.actor.y}));
          combat={gap,hitFrame:h.frame,maxY,phases:[...phases],frames:[...frames],events};break;
         }
         const prior=victim;victim=lane.beginHurt(h,victim);ok(victim&&!lane.beginHurt(h,prior)&&victim.hp===470&&victim.vecX===3*facing&&victim.vecY===8&&victim.hurtHold===15&&victim.actionState===21,"signed source tk receipt and positive vertical impulse");
         hitRow={frame:h.frame,hp:victim.hp,vo:h.hitVO,velocity:[victim.vecX*facing,victim.vecY],hold:victim.hurtHold};framesHit.add(victim.frame);}
        if(began&&attacker.pose==="idle"&&victim.pose==="idle")break;
       }
       if(combat)break;
       if(hitRow){ok(Math.abs(maxY-(y+4))<1e-8&&victim.y===y&&framesHit.size===8&&hitRow.frame>=89&&hitRow.frame<=92,"source floor-before-velocity hurt and resume "+JSON.stringify({maxY,y,finalY:victim.y,frames:[...framesHit],hitRow}));combat={gap,hitRow,maxY,frames:[...framesHit]};break;}
      }
      ok(combat,"authentic Air J against original first-stage target in both directions");
     }
     reportRows.push({facing,frames:[...frames],cues,marker,steered,landed,grantLink,minY,...(combat?{combat}:{})});
    }
    report.airJ=reportRows;
   }
   if(zhao3Trial){
    const [player,strike,cam,ai,rects]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","stock-arcade-candidate-ai","stock-second-j"].map(load)),stage=grant.map.stage,y=stage.playerBottom,pack=grant.p1.narutoZhao3,rows=[];
    for(const facing of [1,-1]){
     const lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),pos={slot:"p1",x:1000,y,facing};
     let a=player.beginArcadeNarutoPlayer(mission,pos,500),far=lane.beginTarget({x:1000+300*facing,y,facing:-facing,hp:500});
     const camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,far),context={stage,camera,mode:20,actionEnabled:true,narutoZhao3:pack,narutoChain:grant.p1.narutoChain,narutoJ4:grant.p1.narutoJ4};
     let minY=y,launch=null,aiChecked=false,land=false;const frames=new Set(),phase=new Set(),cues=[],marker=[];
     for(let t=1;t<300;t++){
      const r=player.stepArcadeNarutoPlayer(a,mission,far,t===1?{up:true,skill:true}:{},{...context,animation:t%2===0,tick:t});ok(r&&!r.boundary,"source W+U signed player");a=r.actor;
      if(player.isArcadeNarutoPlayerZhao3(a,mission)){frames.add(a.frame);phase.add(a.zhao3State.phase);if(t%2===0&&a.zhao3Sound)cues.push(a.zhao3Sound);minY=Math.min(minY,a.y);if(a.frame===496&&!launch)launch=[a.vecX*facing,a.vecY,a.dampingX,a.dampingY];
       if(a.inAir&&!aiChecked){const args={mission,map:grant.map,level:1,cpu:far,target:a,moveFrame:0,otherTargets:0,defenseWasHeld:false,rng:()=>.95};ok(ai.sampleArcadeBleachFirstNeutral(args)&&!ai.sampleArcadeBleachFirstNeutral({...args,target:{...a}}),"source AI accepts only authentic airborne action");aiChecked=true;}
       const h=player.readArcadeNarutoPlayerZhao3Hit(a,mission);if(h&&t%2===0&&[496,504].includes(a.frame)){
        const body=lane.body(far),edge=facing===1?h.rect.right-(body.left-far.x):h.rect.left-(body.right-far.x),rect=x=>({left:body.left-far.x+x,right:body.right-far.x+x,top:h.rect.top+1,bottom:h.rect.top+2});
        ok(!rects.stockSecondJIntersection(h.rect,rect(edge+.001*facing))&&!rects.stockSecondJIntersection(h.rect,rect(edge))&&Math.abs(rects.stockSecondJIntersection(h.rect,rect(edge-.001*facing)).width-.001)<1e-6&&!player.readArcadeNarutoPlayerZhao3Hit({...a},mission),"source marker strict edge and owned actor");
        marker.push([h.frame,h.hitVO.id,h.hitVO.power,h.hitVO.hurtType,h.hitVO.hity]);
       }
       land||=a.move?.evidence?.event==="land";
      }
      if(a.pose==="idle")break;
     }
     ok(aiChecked&&land&&a.qi===5&&a.pose==="idle"&&a.y===y&&minY<y-65&&launch.join(",")==="16,-19.2,0.4,0.8"&&cues.join(",")==="84,58,84,115","source launch, idle/land, cues");
     ok(marker.length===2&&marker[0].join(",")==="496,zh3,30,0,-7"&&marker[1].join(",")==="504,zh32,60,1,0","both native markers");
     let link=player.beginArcadeNarutoPlayer(mission,pos,500),j4Link=false;
     for(let t=1;t<300;t++){const follow=link.actionLabel==="砍4"&&link.frame>=204;const r=player.stepArcadeNarutoPlayer(link,mission,far,follow?{up:true,skill:true}:{attack:true},{...context,animation:t%2===0,tick:t});ok(r&&!r.boundary,"J4 source W+U grant");link=r.actor;if(link.active==="naruto-zhao3"){j4Link=true;break;}}
     ok(j4Link,"source J4 F204 grant");
     let steer=player.beginArcadeNarutoPlayer(mission,pos,500),steered=false;
     for(let t=1;t<300;t++){const inFall=steer.zhao3State?.phase==="fall",beforeX=steer.x,input=inFall?(facing===1?{left:true}:{right:true}):t===1?{up:true,skill:true}:{};
      const r=player.stepArcadeNarutoPlayer(steer,mission,far,input,{...context,animation:t%2===0,tick:t});ok(r&&!r.boundary,"source fall steering");steer=r.actor;
      if(inFall&&steer.zhao3State?.phase==="fall"&&Math.abs(steer.x-beforeX+4*facing)<1e-8&&steer.vecX===0){steered=true;break;}}
     ok(steered,"original horizontal fall grant");
     let combat=null;for(const gap of [24,32,36,44]){
      let actor=player.beginArcadeNarutoPlayer(mission,pos,500),victim=lane.beginTarget({x:pos.x+gap*facing,y,facing:-facing,hp:500}),hits=[],fly=new Set(),floor=[],negative=false;
      for(let t=1;t<360;t++){
       const c={...context,animation:t%2===0,tick:t};
       const r=player.stepArcadeNarutoPlayer(actor,mission,victim,t===1?{up:true,skill:true}:{},c);ok(r&&!r.boundary,"signed W+U against live target");actor=r.actor;
       victim=lane.advance(victim,actor,{action:"idle",left:false,right:false},c);
       if(victim.flyPhase)fly.add(victim.flyPhase);if(victim.downJFloorEvents)floor.push(...victim.downJFloorEvents.map(e=>e.symbol));
       const options={animation:true,opposingPair:true},hit=c.animation?lane.sample(actor,victim,options):null;
       if(hit){
        ok(!lane.sample({...actor},victim,options)&&!lane.sample(actor,{...victim},options)&&!lane.sample(actor,victim,{...options,animation:false}),"no cloned, stale or non-render contact");
        const before=victim;victim=lane.beginHurt(hit,victim);ok(victim&&!lane.beginHurt(hit,before),"contact is spent once");negative=true;
        hits.push({frame:hit.frame,vo:hit.hitVO.id,power:hit.power,hp:victim.hp,velocity:[victim.vecX*facing,victim.vecY],state:victim.actionState});
       }
       if(t>40&&actor.pose==="idle"&&victim.pose==="idle")break;
      }
      if(hits.length===2){
       ok(negative&&hits[0].frame===496&&hits[0].vo==="zh3"&&hits[0].hp===470&&hits[0].velocity.join(",")==="10,-13"&&hits[0].state===21&&hits[1].frame>=504&&hits[1].vo==="zh32"&&hits[1].hp===410&&hits[1].velocity.join(",")==="8,-3"&&hits[1].state===22&&fly.has("get-up")&&floor.join(",")==="543,261","source living two-hit and floor cues");
       combat={gap,hits,fly:[...fly],floor};break;
      }
     }
     ok(combat,"two signed actual source contacts in both directions");
     const deathApi=await load("stock-arcade-naruto-zhao3-death");
     let finisher=player.beginArcadeNarutoPlayer(mission,pos,500),weak=lane.beginTarget({x:pos.x+combat.gap*facing,y,facing:-facing,hp:60}),fatal=null;
     for(let t=1;t<120;t++){
      const c={...context,animation:t%2===0,tick:t},r=player.stepArcadeNarutoPlayer(finisher,mission,weak,t===1?{up:true,skill:true}:{},c);ok(r&&!r.boundary,"fatal source actor");finisher=r.actor;
      weak=lane.advance(weak,finisher,{action:"idle",left:false,right:false},c);
      const hit=c.animation?lane.sample(finisher,weak,{animation:true,opposingPair:true}):null;if(!hit)continue;
      if(hit.hpAfter>0){weak=lane.beginHurt(hit,weak);continue;}
      const args={mission,entry:grant.p2.stageTwo,resources:grant,receipts:state.completedReceipts,hit,victim:weak,attacker:finisher,autoEndRoundAble:true,endLocked:false,isTimerOver:false};
      ok(!deathApi.beginArcadeNarutoZhao3Fatal({...args,attacker:{...finisher}})&&!deathApi.beginArcadeNarutoZhao3Fatal({...args,victim:{...weak}})&&!deathApi.beginArcadeNarutoZhao3Fatal({...args,isTimerOver:true})&&!deathApi.beginArcadeNarutoZhao3Fatal({...args,hit:{...hit}}),"fatal forged or timeout rejected");
      let d=deathApi.beginArcadeNarutoZhao3Fatal(args);ok(d&&d.actionState===22&&d.actor.vecX===8*facing&&d.actor.vecY===-3&&d.actor.hp===0&&!d.actor.alive&&!deathApi.beginArcadeNarutoZhao3Fatal(args),"signed fatal receipt and exact airborne launch");
      const phases=new Set([d.phase]),floor=[];for(let i=1;i<420&&d.phase!=="dead";i++){const x=deathApi.advanceArcadeNarutoZhao3Fatal(d,{animationTick:i%4===0,speedPlus:.25,camera:{zoom:camera.zoom,screenRect:camera.targetRect}});d=x.state;phases.add(d.phase);floor.push(...x.events.map(e=>[e.symbolId,e.soundId]));}
      ok(d.phase==="dead"&&[...phases].join(",")==="beaten,fly,land,bounce,down,dead"&&JSON.stringify(floor)==="[[543,16],[261,22]]","real source death floor and no get-up");fatal={frame:hit.frame,phases:[...phases],floor};break;
     }
     ok(fatal,"original second hit lethal");
     let firstActor=player.beginArcadeNarutoPlayer(mission,pos,500),firstVictim=lane.beginTarget({x:pos.x+combat.gap*facing,y,facing:-facing,hp:20}),firstDeath=null,lockedSecond=null;
     for(let t=1;t<120;t++){
      const c={...context,animation:t%2===0,tick:t},r=player.stepArcadeNarutoPlayer(firstActor,mission,firstVictim,t===1?{up:true,skill:true}:{},c);firstActor=r.actor;
      firstVictim=lane.advance(firstVictim,firstActor,{action:"idle",left:false,right:false},c);
      const h=c.animation?lane.sample(firstActor,firstVictim,{animation:true,opposingPair:true}):null;if(!h)continue;
      firstDeath=deathApi.beginArcadeNarutoZhao3Fatal({mission,entry:grant.p2.stageTwo,resources:grant,receipts:state.completedReceipts,hit:h,victim:firstVictim,attacker:firstActor,autoEndRoundAble:true,endLocked:false,isTimerOver:false});
      ok(firstDeath?.first&&firstDeath.actionState===21&&firstDeath.actor.vecX===10*facing&&firstDeath.actor.vecY===-13&&firstDeath.actor.hp===0,"first lethal ordinary hold");break;
     }
     ok(firstDeath&&!deathApi.sampleArcadeNarutoZhao3Locked(firstDeath,firstActor),"first hit gap still locked");
     const firstPhases=new Set([firstDeath.phase]),firstFloor=[];
     for(let i=1;i<440&&firstDeath.phase!=="dead";i++){
      const slow=firstDeath.actionState>=22,animate=i%(slow?4:2)===0,speedPlus=slow?.25:.5,c={...context,animation:animate,tick:i,speedPlus,actionEnabled:false};
      const x=deathApi.advanceArcadeNarutoZhao3Fatal(firstDeath,{animationTick:animate,speedPlus,camera:{zoom:camera.zoom,screenRect:camera.targetRect}});firstDeath=x.state;firstPhases.add(firstDeath.phase);firstFloor.push(...x.events.map(e=>[e.symbolId,e.soundId]));
      const r=player.stepArcadeNarutoPlayer(firstActor,mission,firstDeath.actor,{},c);ok(r&&!r.boundary,"first lethal remaining caster action");firstActor=r.actor;
      if(animate){
       ok(!deathApi.sampleArcadeNarutoZhao3Locked(firstDeath,{...firstActor})&&!deathApi.sampleArcadeNarutoZhao3Locked({...firstDeath},firstActor),"no cloned locked actor/receipt");
       const c=deathApi.sampleArcadeNarutoZhao3Locked(firstDeath,firstActor);if(c){ok(!lockedSecond&&c.hit.frame===504&&c.hit.hpBefore===0&&c.hit.hpAfter===0&&c.death.actionState===22&&c.death.actor.vecX===8*facing&&c.death.actor.vecY===-3&&
        !deathApi.claimArcadeNarutoZhao3Locked({...c.death},firstDeath,firstActor,c.hit)&&deathApi.claimArcadeNarutoZhao3Locked(c.death,firstDeath,firstActor,c.hit)&&!deathApi.claimArcadeNarutoZhao3Locked(c.death,firstDeath,firstActor,c.hit),"single source corpse hit with unchanged hp and authentic receipt");lockedSecond={frame:c.hit.frame,qiBefore:firstDeath.actor.qi,qiAfter:c.death.actor.qi};firstDeath=c.death;}
      }
     }
     ok(lockedSecond&&firstDeath.phase==="dead"&&[...firstPhases].join(",")==="beaten,fly,land,bounce,down,dead"&&JSON.stringify(firstFloor)==="[[543,16],[261,22]]","first fatal remaining original second hit + no second death");
     rows.push({facing,frames:[...frames],phase:[...phase],launch,marker,cues,minY,land,j4Link,steered,combat,fatal,firstFatal:{lockedSecond,phases:[...firstPhases],floor:firstFloor}});
    }
    report.upU=rows;
   }
   if(downUTrial||downUFatalTrial||downUClashTrial){
    const [player,strike,cam,kernel]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","stock-arcade-naruto-down-u"].map(load)),stage=grant.map.stage,y=stage.playerBottom,pack=grant.p1.narutoDownU,results=[];
    for(const facing of [1,-1]){
     const lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),pos={slot:"p1",x:1000,y,facing};
     let a=player.beginArcadeNarutoPlayer(mission,pos,500),far=lane.beginTarget({x:1000+200*facing,y,facing:-facing,hp:500});
     const camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,far),context={stage,camera,mode:20,actionEnabled:true,narutoDownU:pack,narutoGroundU:grant.p1.narutoGroundU,narutoChain:grant.p1.narutoChain};
     let shot=null;
     for(let t=1;t<100;t++){const r=player.stepArcadeNarutoPlayer(a,mission,far,t===1?{down:true,skill:true}:{},{...context,animation:t%2===0,tick:t});ok(r&&!r.boundary,"original S+U action");a=r.actor;if(r.shot){shot=r.shot;break;}}
     ok(shot&&shot.hp===200&&shot.hpMax===200&&shot.hold===45&&shot.left===5&&shot.vecX===10*facing&&a.frame===445&&a.qi===10&&!kernel.spawnNarutoDownShot(pack,a,mission)&&!kernel.spawnNarutoDownShot(pack,{...a},mission),"signed single F445 spawn");
     const body=lane.body(far);let timeout=shot;for(let i=1;i<=45;i++)timeout=kernel.advanceNarutoDownShot(pack,timeout,i%2===0,stage);
     ok(timeout.phase==="timeout"&&timeout.frame===9&&timeout.hold===0&&Math.abs(timeout.x-shot.x-225*facing)<1e-8&&timeout.left===5&&kernel.isNarutoDownShotActive(timeout),"actual source still-mobile timeout");
     const timeoutEdge=pack.bulletArea(timeout.x,timeout.y,timeout.facing),e=facing===1?timeoutEdge.right-(body.left-far.x):timeoutEdge.left-(body.right-far.x),target=x=>lane.beginTarget({x,y,facing:-facing,hp:500});
     ok(!lane.sampleShot(a,target(e),timeout)&&!lane.sampleShot(a,target(e+.001*facing),timeout)&&!lane.sampleShot(a,target(e-.001*facing),{...timeout}),"strict timeout marker and fake shot rejected");
     let v=target(e-.001*facing),h=lane.sampleShot(a,v,timeout);ok(h&&h.hit.hitVO.id==="zh2"&&h.hit.frame===445&&h.hit.power===20&&Math.abs(h.hit.hitRect.width-.001)<1e-6&&h.shot.phase==="timeout"&&h.shot.left===4&&h.shot.vecX===5*facing,"authentic timeout is still contact-active");
     let damaged=lane.beginHurt(h.hit,v);ok(damaged.hp===480&&damaged.vecX===5*facing,"source detached recoil");
     // Separate full five-hit shot receipt progression at a true marker.
     let next=shot,remaining=[];for(let i=1;i<=5;i++){
      const b=pack.bulletArea(next.x,next.y,next.facing),edge=facing===1?b.right-(body.left-far.x):b.left-(body.right-far.x),v=target(edge-.001*facing),r=lane.sampleShot(a,v,next);
      ok(r&&r.hit.power===20&&r.hit.hitVO.hitx===5&&lane.beginHurt(r.hit,v),"signed each remaining contact");next=r.shot;remaining.push(next.left);
     }
     ok(next.phase==="hit"&&next.frame===10&&!kernel.isNarutoDownShotActive(next),"last hit extinguishes collision only then");const fixed=next.x;
     for(let i=1;i<=8;i++){next=kernel.advanceNarutoDownShot(pack,next,true,stage);ok(next?.x===fixed,"hit fade is motionless");}
     ok(!kernel.advanceNarutoDownShot(pack,next,true,stage),"real F19 removal");
     for(let i=1;i<=9;i++){timeout=kernel.advanceNarutoDownShot(pack,timeout,true,stage);ok(timeout&&timeout.phase==="timeout"&&timeout.frame===9+i,"timeout fade remains mobile");}
     ok(!kernel.advanceNarutoDownShot(pack,timeout,true,stage),"source timeout F19 removal");
     let link=player.beginArcadeNarutoPlayer(mission,pos,500),uLink=false,jLink=false;
     for(let i=1;i<200;i++){
      const follow=link.active==="naruto-u"&&link.frame>=411,r=player.stepArcadeNarutoPlayer(link,mission,far,follow?{down:true,skill:true}:{skill:true},{...context,animation:i%2===0,tick:i});ok(r&&!r.boundary,"neutral U follow grant");link=r.actor;if(link.active==="naruto-down-u"){uLink=true;break;}
     }
     link=player.beginArcadeNarutoPlayer(mission,pos,500);
     for(let i=1;i<200;i++){
      const follow=link.actionLabel==="砍3"&&link.frame>=178,r=player.stepArcadeNarutoPlayer(link,mission,far,follow?{down:true,skill:true}:{attack:true},{...context,animation:i%2===0,tick:i});ok(r&&!r.boundary,"J3 follow grant");link=r.actor;if(link.active==="naruto-down-u"){jLink=true;break;}
     }
     let fatalProof=null;
     if(downUFatalTrial){
      const api=await load("stock-normal-j-ko"),terminalLane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),victimAt=(s,hp)=>{
       const b=pack.bulletArea(s.x,s.y,s.facing),x=facing===1?b.right-(body.left-far.x)-.001:b.left-(body.right-far.x)+.001;
       return terminalLane.beginTarget({x,y,facing:-facing,hp});
      },args={mission,entry:grant.p2.stageTwo,resources:grant,receipts:state.completedReceipts,attacker:a,autoEndRoundAble:true,endLocked:false,isTimerOver:false};
      const early=victimAt(shot,10),earlyHit=terminalLane.sampleShot(a,early,shot);const earlyArgs={...args,hit:earlyHit.hit,victim:early,downShot:earlyHit.shot};
      ok(earlyHit.hit.hpAfter===0&&earlyHit.shot.left===4&&!api.beginArcadeBleachGroundKo({...earlyArgs,downShot:{...earlyHit.shot}}),"earlier lethal genuine residual signature");
      const earlyDeath=api.beginArcadeBleachGroundKo(earlyArgs);ok(earlyDeath&&!api.beginArcadeBleachGroundKo(earlyArgs)&&earlyDeath.initialHold===12&&earlyDeath.loserHp===0,"original early KO lock before residual contacts");
      let s=shot;
      for(let i=1;i<5;i++){const v=victimAt(s,500),h=terminalLane.sampleShot(a,v,s);ok(h&&terminalLane.beginHurt(h.hit,v),"source five-hit signed progression");s=h.shot;}
      const weak=victimAt(s,10),h=terminalLane.sampleShot(a,weak,s),real={...args,victim:weak,hit:h.hit,downShot:h.shot};
      ok(h?.hit.hpAfter===0&&h.shot.left===0&&h.shot.phase==="hit","last genuine projectile contact");
      for(const fake of [{downShot:{...h.shot}},{downShot:earlyHit.shot},{hit:{...h.hit}},{attacker:{...a}},{victim:{...weak}},{endLocked:true},{isTimerOver:true},{autoEndRoundAble:false}])ok(!api.beginArcadeBleachGroundKo({...real,...fake}),"exact final projectile terminal signature");
      let death=api.beginArcadeBleachGroundKo(real);ok(death&&!api.beginArcadeBleachGroundKo(real)&&api.ownsStockNormalJKo(death,20,mission,grant.p2.stageTwo)&&death.hurtVelocity.x===5*facing&&death.initialHold===12,"original ordinary lethal hurt hold");
      const phases=new Set(),frames=new Set(),cues=[];for(let i=1;i<120;i++){const v=api.advanceStockGroundJDeath(death,{animationTick:true,grounded:true});death=v.state;phases.add(death.phase);frames.add(death.frame);for(const ev of v.events)cues.push(ev.type);if(death.phase==="dead")break;}
      ok(death.phase==="dead"&&cues.includes("floor-impact")&&cues.includes("death-voice"),"actual ordinary source death");
      fatalProof={phases:[...phases],frames:[...frames],cues};
     }
     let clashProof=null;
     if(downUClashTrial){
      ok(rival==="uryuu","source arrow owner");
      const arrowPack=grant.p2.stageTwo.arrowCombat.arrow,clashLane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts});
      const makeArrow=x=>{let b=clashLane.beginTarget({x,y,facing:-facing,hp:500});for(let k=1;k<24;k++){b=clashLane.advance(b,a,{action:k===1?"attack":"idle",left:false,right:false},{animation:k%2===0,camera,actionEnabled:true});if(b.uryuuArrows?.length)return {owner:b,arrow:b.uryuuArrows[0]};}return null;};
      const at=makeArrow(1000+100*facing),ar=arrowPack.bulletArea(at.arrow.x,at.arrow.y,at.arrow.facing),rr=pack.bulletArea(shot.x,shot.y,shot.facing),edge=facing===1?rr.right-(ar.x-at.owner.x):rr.left-(ar.x+ar.width-at.owner.x);
      const test=(p=shot,x=edge-.001*facing)=>{const other=makeArrow(x);return {other,contact:kernel.clashNarutoDownShotWithUryuuArrow(pack,p,arrowPack,other.arrow)};};
      ok(!test(shot,edge).contact&&!test(shot,edge+.001*facing).contact&&!test({...shot}).contact,"strict projectile-pair edge and fake projectile");
      const c=test(shot);ok(c.contact&&Math.abs(c.contact.contact.width-.001)<1e-6&&!kernel.clashNarutoDownShotWithUryuuArrow(pack,shot,arrowPack,{...c.other.arrow}),"authentic two signed projectile rectangles");
      const q=c.contact,done=clashLane.replaceArrow(c.other.owner,0,c.other.arrow,q.arrow,q);
      ok(q.shot.hp===150&&q.shot.hpMax===200&&q.shot.left===5&&q.shot.vecX===5*facing&&q.shot.phase==="flight"&&q.arrow.hp===-150&&q.arrow.frame===5&&q.arrow.phase==="hit"&&done?.qi===0&&!clashLane.replaceArrow(c.other.owner,0,c.other.arrow,q.arrow,q)&&!clashLane.replaceArrow(c.other.owner,0,{...c.other.arrow},q.arrow,{...q}),"two original Bullet.beHit/hit callbacks, no Qi or hit consumption");
      const corpse=kernel.clashNarutoDownShotWithUryuuArrow(pack,q.shot,arrowPack,q.arrow);
      ok(corpse&&corpse.shot.hp===150&&corpse.shot.left===5&&corpse.arrow.hp===-350&&corpse.arrow.frame===5,"fading arrow body remains target but no second active return");
      let p=q.shot,hp=[p.hp];for(let i=1;i<=3;i++){const z=test(p).contact;ok(z&&z.shot.left===5,"independent live arrow HP collision");p=z.shot;hp.push(p.hp);}
      ok(p.hp===0&&p.phase==="hit"&&p.frame===10&&p.left===5&&!kernel.isNarutoDownShotActive(p),"zero projectile HP source hit phase independent of hitTimes");
      const after=test(p).contact;ok(after&&after.shot.hp===-50&&after.shot.frame===10&&after.arrow.hp===50&&after.arrow.phase==="flight","fading down shot body only receives active arrow");
      // The timeout film is still active on the same exact rectangle.
      const tb=pack.bulletArea(timeout.x,timeout.y,timeout.facing); // this variable was advanced through F18 (still active)
      const te=facing===1?tb.right-(ar.x-at.owner.x):tb.left-(ar.x+ar.width-at.owner.x),tq=test(timeout,te-.001*facing).contact;
      ok(tq&&tq.shot.phase==="timeout"&&tq.shot.hp===150&&tq.arrow.phase==="hit","authentic timeout sprite also clashes");
      clashProof={hp,post:[after.shot.hp,after.arrow.hp],corpseArrow:corpse.arrow.hp,timeoutHp:tq.shot.hp};
     }
     ok(uLink&&jLink,"both authentic source continuation gates");results.push({facing,spawn:[shot.x,shot.y,shot.hp,shot.hold,shot.left],timeoutFrame:9,timeoutHit:h.hit.power,remaining,uLink,jLink,...(fatalProof?{fatalProof}:{}),...(clashProof?{clashProof}:{})});
    }
    report.downU=results;
   }
   if(steelTrial||upSteelTrial||upCounterTrial||upAirCounterTrial){
    const [player,strike,cam,presentation,fx1,fx2]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","stock-arcade-naruto-down-j-fx","original-first-j-fx","original-naruto-j1-fx"].map(load)),stage=grant.map.stage,entry=grant.p2.stageTwo,reportRows=[];
    const firstFx=await fx1.loadOriginalFirstJFx({expectedManifestSha256:"15716c483476b9aecbbe303b477e7b397a3e3de44a90958a181a02c26467b04b"}),secondFx=await fx2.loadOriginalNarutoJ1Fx({expectedManifestSha256:"feec9939c19ee59917a74f9b1aa4f7b602f6f0986904d207b68bedea94bcf946"});
    const pack=upSteelTrial||upCounterTrial||upAirCounterTrial?grant.p1.narutoZhao3:grant.p1.narutoDownJ.action,y=stage.playerBottom,steelFrame=upAirCounterTrial?497:upCounterTrial?496:upSteelTrial?491:234,primary=upCounterTrial?16:upSteelTrial?0:9.6;
    for(const direction of [1,-1]){
     const lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),pos={slot:"p1",x:1000,y,facing:direction};
     const far=lane.beginTarget({x:1000+200*direction,y,facing:-direction,hp:500});
     let a=player.beginArcadeNarutoPlayer(mission,pos,500);
     const camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,far);
     const step=(a,input,animation,tick)=>player.stepArcadeNarutoPlayer(a,mission,far,input,{animation,stage,camera,tick,mode:20,actionEnabled:true,narutoDownJ:grant.p1.narutoDownJ.action,narutoZhao3:grant.p1.narutoZhao3,downJTargetBody:lane.body(far)}).actor;
     for(let t=1;t<100;t++){a=step(a,t===1?(upSteelTrial||upCounterTrial||upAirCounterTrial?{up:true,skill:true}:{down:true,attack:true}):{},t%2===0,t);if(a.frame===steelFrame)break;}
     ok(upAirCounterTrial?!a.steel&&a.inAir&&a.vecY>-19.2&&Math.abs(a.vecX)<16:(upCounterTrial?!a.steel&&!a.inAir&&a.vecY===-19.2:upSteelTrial?a.steel:a.downJSteel)&&a.vecX===primary*direction,"source exact attack window");
     let found=null;
     for(let gap=5;gap<=160&&!found;gap+=5){
      let b=lane.beginTarget({x:a.x+gap*direction,y,facing:-direction,hp:500});
      for(let t=1;t<100;t++){
       const animation=t%2===0;
       b=lane.advance(b,a,{action:t===1?"attack":"idle",left:false,right:false},{animation,camera,actionEnabled:true});b=lane.moveArrows(b,animation);
       if(!animation)continue;
       if(rival==="uryuu"){
        for(const arrow of b.uryuuArrows??[]){
         const r=player.receiveArcadeNarutoArrow(a,mission,entry,arrow,{animation:true,attacker:b});if(r?.actor){found={r,b,arrow,gap};break;}
        }
       }else if(b.candidateJ){const r=player.receiveArcadeNarutoMelee(a,mission,entry,b.candidateJ,{animation:true,attacker:b});if(r?.actor)found={r,b,j:b.candidateJ,gap};}
       if(found)break;
      }
     }
     ok(found,"actual authored opposing hit on steel");
     const {r,b,arrow,j,gap}=found,hit=r.hit,vo=hit.hitVO;
     const recv=(v,owner=b)=>arrow?player.receiveArcadeNarutoArrow(v,mission,entry,arrow,{animation:true,attacker:owner}):player.receiveArcadeNarutoMelee(v,mission,entry,j,{animation:true,attacker:owner});
     if(upAirCounterTrial){
      ok(hit.kind==="hit"&&hit.sourceAction==="naruto-zhao3-air-counter"&&hit.interruptedFrame===497&&r.actor.frame===1033&&r.actor.active==="zhao3-interrupted"&&r.actor.hp===500-vo.power&&r.actor.qi===5+vo.power*.08&&r.actor.vecX===-vo.hitx*direction&&r.actor.vecY===-3&&r.actor.dampingX===.1&&r.actor.dampingY===.5&&r.actor.hitGap===4&&!r.actor.zhao3State&&!r.actor.steel,"source airborne hurt uses -3 and clears old launch");
      ok(recv(a,{...b})?.boundary&&!recv({...a})&&!recv(r.actor)&&recv(player.retainArcadeNarutoGauges(a,mission,{hp:1}))?.boundary,"cloned or repeated airborne hit refusal");
      const seen=new Set([r.actor.frame]),phase=new Set([r.actor.active]);let v=step(r.actor,{},false,100),minY=v.y;
      ok(v.inAir&&Math.abs(v.y-(r.actor.y-1.5))<1e-8&&v.vecY===-2.5&&v.gravity===0,"source airborne vertical displacement and damping");
      for(let t=1;t<=80;t++){v=step(v,{},t%2===0,100+t);seen.add(v.frame);phase.add(v.active);minY=Math.min(minY,v.y);if(v.pose==="idle"&&v.canBeHit)break;}
      ok(v.pose==="idle"&&v.hp===r.actor.hp&&v.y===y&&!v.inAir&&v.canBeHit&&seen.has(1040)&&minY<r.actor.y,"source hurt recovery and actual floor");
      reportRows.push({direction,gap,hit,hold:r.actor.hurtHold,frames:[...seen],phase:[...phase],minY,hp:v.hp});continue;
     }
     if(upCounterTrial){
      ok(hit.kind==="hit"&&hit.sourceAction==="naruto-zhao3-ground-counter"&&hit.interruptedFrame===496&&hit.priorVelocity.join(",")===[16*direction,-19.2].join(",")&&r.actor.frame===1033&&r.actor.hp===500-vo.power&&r.actor.energy===100&&r.actor.qi===5+vo.power*.08&&r.actor.vecX===-vo.hitx*direction&&r.actor.vecY===0&&r.actor.dampingX===.1&&r.actor.dampingY===.5&&r.actor.hitGap===4&&!r.actor.zhao3State&&!r.actor.steel,"source ordinary interruption cancels pending launch");
      ok(recv(a,{...b})?.boundary&&!recv({...a})&&!recv(r.actor)&&recv(player.retainArcadeNarutoGauges(a,mission,{hp:1}))?.boundary,"cloned owner/target, repeated hit or unsupported fatal refused");
      const seen=new Set([r.actor.frame]);let v=step(r.actor,{},false,100);ok(v.y===a.y&&!v.inAir&&Math.abs(v.x-r.actor.x-r.actor.vecX*.5)<1e-8,"no launch movement after interruption");
      for(let t=1;t<=r.actor.hurtHold+1;t++){v=step(v,{},true,100+t);seen.add(v.frame);if(t<=4)ok(v.hitGap===4-t&&v.canBeHit===(t===4),"source four hit-gap animation callbacks");}
      ok(v.pose==="idle"&&v.hp===r.actor.hp&&v.y===a.y&&seen.has(1040),"original ordinary hurt resumes grounded idle");
      reportRows.push({direction,gap,hit,hold:r.actor.hurtHold,frames:[...seen],hp:v.hp});continue;
     }
     ok(hit.kind==="steel"&&r.actor.frame===steelFrame&&r.actor.hp===500-vo.power*.65&&r.actor.energy===100-vo.power*.4&&r.actor.qi===(upSteelTrial?5:10)+vo.power*.08&&r.actor.vecX===primary*direction&&r.actor.vec2X===-vo.hitx*direction&&Math.abs(r.actor.damping2X-vo.hitx*.3)<1e-8&&r.actor.hitGap===4&&(upSteelTrial?r.actor.steelContactFlash:r.actor.downJSteelTint),"original steel loss, action and independent impulse");
     ok(recv(a,{...b})?.boundary&&!recv({...a})&&!recv(r.actor),"cloned owner/target and hit gap refusal");
     ok(recv(player.retainArcadeNarutoGauges(a,mission,{hp:1}))?.boundary&&recv(player.retainArcadeNarutoGauges(a,mission,{energyOverLoad:true}))?.boundary,"unverified steel death/overload explicit");
     let v=step(r.actor,{},false,100);ok(Math.abs(v.x-(r.actor.x+(r.actor.vecX+r.actor.vec2X)*.5))<1e-8&&v.hitGap===4&&!(upSteelTrial?v.steelContactFlash:v.downJSteelTint),"source unscaled combined movement and freeze release");
     for(let t=1;t<=4;t++){v=step(v,{},true,100+t);ok(v.hitGap===4-t&&v.canBeHit===(t===4),"four animation callbacks only");}
     let tintPixels=0;if(upSteelTrial){
      ok(v.frame===495&&v.steel&&v.canBeHit&&step(v,{},true,105).frame===496&&!step(v,{},true,105).steel,"source closes steel on F496");
      const painter=await load("local-naruto-zhao3"),c=new OffscreenCanvas(1200,600),ctx=c.getContext("2d");
      painter.paintOriginalNarutoZhao3Frame(ctx,a,pack);const before=ctx.getImageData(0,0,1200,600).data;ctx.clearRect(0,0,1200,600);
      painter.paintOriginalNarutoZhao3Frame(ctx,r.actor,pack);const after=ctx.getImageData(0,0,1200,600).data;
      for(let i=0;i<before.length;i+=4)if(before[i+3]>0&&after[i+3]>0&&(after[i]>before[i]||after[i+1]>before[i+1]||after[i+2]>before[i+2]))tintPixels++;
      ok(tintPixels>0,"source white contact tint actual actor pixels");
     }
     const sounds=[],track=presentation.createNarutoDownJSteelFx(grant.p1.narutoDownJ,firstFx,secondFx,entry.arrowCombat,pcm=>sounds.push([pcm.length,pcm.sampleRate,pcm.numberOfChannels,pcm.getChannelData(0).some(x=>x!==0)]),()=>.25);
     ok(track?.contact(hit)&&!track.contact({...hit,kind:"hit"}),"same original steel presentation used by normal host");
     const canvas=new OffscreenCanvas(2048,600),ctx=canvas.getContext("2d"),frames=new Set(),symbol=({chad:662,ichigo_zero:519,uryuu:690})[rival];
     for(let k=0;k<12;k++){const w=track.witness();for(const e of w.effects){ok(e.source===symbol&&e.rotation===90&&w.shakeY===0,"source light film, no shake");frames.add(e.frame);}
      if(k===0){ok(w.shine===.2,"source white flash");ctx.clearRect(0,0,2048,600);track.draw(ctx);ok(ctx.getImageData(Math.floor(hit.hitCenter.x)-64,Math.floor(hit.hitCenter.y)-64,128,128).data.some((x,i)=>i%4===3&&x),"actual source steel effect pixels");}
      track.advance(true);
     }
     ok(frames.has(1)&&frames.has(rival==="ichigo_zero"?8:10)&&!track.witness().effects.length&&sounds.length===1&&sounds[0].join(",")==="30848,22050,1,true","source steel expiry and PCM");
     reportRows.push({direction,gap,hit,post:[v.frame,v.hitGap,v.vecX,v.vec2X,v.energyCooldown],effect:symbol,frames:[...frames],sounds,...(upSteelTrial?{tintPixels}: {})});
    }
    firstFx.dispose();secondFx.dispose();report[upAirCounterTrial?"upUAirCounter":upCounterTrial?"upUCounter":upSteelTrial?"upUSteel":"downJSteel"]=reportRows;
   }
   if(upTrial||upFatalTrial){
    const [player,strike,cam,rects,kernel]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","stock-second-j","stock-arcade-naruto-up-j"].map(load));
    const stage=grant.map.stage,pack=grant.p1.narutoUpJ,results=[],fatalApi=upFatalTrial?await load("stock-arcade-naruto-up-j-death"):null;
    for(const facing of [1,-1]){
     const lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),pos={slot:"p1",x:1000,y:stage.playerBottom,facing};
     let a=player.beginArcadeNarutoPlayer(mission,pos,500),far=lane.beginTarget({x:1000+200*facing,y:pos.y,facing:-facing,hp:500});
     const camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:stage.playerBottom}),a,far),rows=[],spawned=[],removed=[];
     const step=(actor,b,input,animation,tick)=>player.stepArcadeNarutoPlayer(actor,mission,b,input,{animation,stage,camera,tick,mode:20,actionEnabled:true,narutoUpJ:pack});
     const target=x=>lane.beginTarget({x,y:pos.y,facing:-facing,hp:500}),body=lane.body(far);
     let clones=[],early236=null,fatalProof=null;
     function testHit(frame,rect,vo,clone){
      const edge=facing===1?rect.right-(body.left-far.x):rect.left-(body.right-far.x);
      const sample=(v,actor=a)=>clone?lane.sampleClone(actor,v,clone):lane.sample(actor,v,{animation:true,opposingPair:true});
      ok(!sample(target(edge+.001*facing))&&!sample(target(edge)),"strict clone/original marker edge");
      const v=target(edge-.001*facing),h=sample(v);ok(h&&h.power===vo.power&&Math.abs(h.hitRect.width-.001)<1e-6&&!sample(v,{...a}),"signed interior and cloned owner rejection");
      if(clone)ok(!lane.sampleClone(a,v,{...clone}),"fake clone cannot hit");
      const hurt=lane.beginHurt(h,v);ok(hurt&&hurt.hp===500-vo.power&&hurt.vecX===vo.hitx*facing&&hurt.vecY===(vo.hity<0?vo.hity-6:0),"original motion and power");
      rows.push([clone?.symbol??737,frame,h.power,hurt.vecY]);
     }
     for(let t=1;t<=180;t++){
      const r=step(a,far,t===1?{up:true,attack:true}:{},t%2===0,t);ok(r&&!r.boundary,"actual W+J entry");a=r.actor;
      if(a.upJSpawn){const c=kernel.spawnNarutoClone(pack,a,mission);ok(c&&!kernel.spawnNarutoClone(pack,a,mission)&&!kernel.spawnNarutoClone(pack,{...a},mission),"single signed detached spawn");clones.push(c);spawned.push(c.symbol);}
      clones=clones.map(c=>{const v=kernel.advanceNarutoClone(pack,c,{animation:t%2===0,stage});if(!v)removed.push([c.symbol,c.frame]);return v;}).filter(Boolean);
      if(t%2)continue;
      const h=player.readArcadeNarutoPlayerJ(a,mission);if(h&&[297,303].includes(h.frame))testHit(h.frame,h.rect,h.hitVO);
      for(const c of clones){if(c.frame===2)ok(c.vecX===15*facing,"source detached motion");if(c.frame===(c.symbol===236?7:15))ok(c.dampingX===(c.symbol===236?2:4),"source damping callback");const row=pack.frame(c.symbol,c.frame);if(row.hit&&(c.symbol===236?[7,14].includes(c.frame):c.frame===15))testHit(c.frame,rects.stockSecondJWorldRect(row.hit.rect,c),row.hit.vo,c);}
      if(fatalApi){
       early236??=clones.find(c=>c.symbol===236&&c.frame===7)??null;
       const clone=clones.find(c=>c.symbol===249&&c.frame===15);
       if(clone){
        const terminalLane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),row=pack.frame(249,15),rect=rects.stockSecondJWorldRect(row.hit.rect,clone);
        const edge=facing===1?rect.right-(body.left-far.x):rect.left-(body.right-far.x),victim=terminalLane.beginTarget({x:edge-.001*facing,y:pos.y,facing:-facing,hp:20});
        const h=terminalLane.sampleClone(a,victim,clone),args={mission,entry:grant.p2.stageTwo,resources:grant,receipts:state.completedReceipts,attacker:a,victim,hit:h,clones,autoEndRoundAble:true,endLocked:false,isTimerOver:false};
        ok(h&&h.hpAfter===0&&fatalApi.admitNarutoLastCloneWindow(pack,a,h,clones),"authentic last clone fatal window");
        for(const changes of [{clones:[]},{clones:[{...clone}]},{clones:[early236,clone]},{hit:{...h}},{victim:{...victim}},{attacker:{...a}},{endLocked:true},{isTimerOver:true},{autoEndRoundAble:false}])ok(!fatalApi.beginArcadeNarutoUpJFatal({...args,...changes}),"reject live earlier marker, clone, and lock");
        let d=fatalApi.beginArcadeNarutoUpJFatal(args);ok(d&&!fatalApi.beginArcadeNarutoUpJFatal(args)&&!fatalApi.ownsArcadeNarutoUpJFatal({...d})&&d.actor.vecX===4*facing&&d.actor.vecY===-13&&d.actionState===21,"last clone ordinary fatal");
        const seq=new Set(),cues=[];let age=0;
        for(let i=1;i<400;i++){const z=fatalApi.advanceArcadeNarutoUpJFatal(d,{animationTick:i%4===0,speedPlus:.25,camera:{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}});d=z.state;seq.add(d.phase);if(d.phase==="beaten")age=d.actor.age;for(const ev of z.events)if(ev.soundId)cues.push(ev.soundId);if(d.actionState===30)break;}
        ok(d.actor.hp===0&&!d.actor.alive&&d.actionState===30&&age===18&&[...seq].join(",")==="beaten,fly,land,bounce,down,dead"&&cues.join(",")==="16,22","true original normal hurt, transfer and floor");
        fatalProof={phases:[...seq],age,cues,deadFrame:d.frame};
       }
      }
      if(a.pose==="idle"&&!clones.length)break;
     }
     ok(spawned.join(",")==="236,249"&&removed.map(x=>x.join(":")).join(",")==="236:34,249:40"&&rows.length===5&&a.pose==="idle","both complete independent clocks");
     let link=player.beginArcadeNarutoPlayer(mission,pos,500),fromJ2=false;
     for(let i=1;i<100;i++){
      const follow=link.actionLabel==="砍2"&&link.frame>=154;
      const r=player.stepArcadeNarutoPlayer(link,mission,far,follow?{attack:true,up:true}:{attack:true},{animation:i%2===0,stage,camera,tick:i,mode:20,actionEnabled:true,narutoChain:grant.p1.narutoChain,narutoUpJ:pack});
      ok(r&&!r.boundary,"original J2 to W+J grant");link=r.actor;
      if(link.active==="naruto-up-j"){fromJ2=true;break;}
     }
     ok(fromJ2,"original F154 skill2 chain");
     ok(!fatalApi||fatalProof,"verified last clone death");results.push({facing,rows,spawned,removed,fromJ2,...(fatalProof?{fatalProof}:{})});
    }
    report.upJ=results;
   }
   if(downTrial||downFatalTrial){
    const [player,strike,cam,rects]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","stock-second-j"].map(load));
    const stage=grant.map.stage,pack=grant.p1.narutoDownJ.action,results=[];
    for(const facing of [1,-1]){
     const lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),pos={slot:"p1",x:1000,y:stage.playerBottom,facing};
     let a=player.beginArcadeNarutoPlayer(mission,pos,500),far=lane.beginTarget({x:1000+200*facing,y:pos.y,facing:-facing,hp:500});
     const camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:stage.playerBottom}),a,far);
     const step=(actor,b,input,animation)=>player.stepArcadeNarutoPlayer(actor,mission,b,input,{animation,stage,camera,tick:10,mode:20,actionEnabled:true,narutoDownJ:pack,downJTargetBody:lane.body(b)});
     for(let t=1;t<100;t++){const r=step(a,far,t===1?{down:true,attack:true}:{},t%2===0);ok(r&&!r.boundary,"actual S+J entry");a=r.actor;if(a.frame===234)break;}
     ok(a.frame===234&&a.downJSteel&&a.downJChecker&&a.downJShadow&&Math.abs(a.vecX*facing-9.6)<1e-8&&a.qi===10&&!player.readArcadeNarutoPlayerJ(a,mission),"checker not hurt marker");
     const moved={...a,x:a.x+a.vecX*.5},checker=rects.stockSecondJWorldRect(pack.frame(234).checker,moved),body=lane.body(far),edge=facing===1?checker.right-(body.left-far.x):checker.left-(body.right-far.x);
     const target=x=>lane.beginTarget({x,y:pos.y,facing:-facing,hp:500});
     const absent=step(a,target(edge+.001*facing),{},false),touch=step(a,target(edge),{},false),found=step(a,target(edge-.001*facing),{},false);
     ok(!absent.actor.downJTrigger&&!touch.actor.downJTrigger&&found.actor.downJTrigger&&found.actor.frame===252&&found.actor.vecX===0&&!found.actor.downJShadow,"exact world checker edge and transition");
     const r=step(found.actor,target(edge-.001*facing),{},true);ok(r.actor.frame===253&&!r.actor.downJSteel,"actual F253 retract steel");
     const hit=player.readArcadeNarutoPlayerJ(r.actor,mission),e=facing===1?hit.rect.right-(body.left-far.x):hit.rect.left-(body.right-far.x);
     const options={animation:true,opposingPair:true},v=target(e-.001*facing);
     ok(!lane.sample(r.actor,target(e+.001*facing),options)&&!lane.sample(r.actor,target(e),options),"exact damage edge");
     const h=lane.sample(r.actor,v,options);ok(h&&h.power===100&&h.hitVO.id==="kj1"&&Math.abs(h.hitRect.width-.001)<1e-6&&!lane.sample({...r.actor},v,options),"actual damage interior");
     let victim=lane.beginHurt(h,v),phases=new Set(),frames=new Set(),floor=[];ok(victim.vecY===-7&&victim.vecX===8*facing&&victim.hp===400,"source type5 launch");
     for(let i=1;i<280;i++){victim=lane.advance(victim,r.actor,{action:"idle",left:false,right:false},{animation:i%2===0,camera,actionEnabled:false,tick:i});ok(victim,"source fly step");phases.add(victim.flyPhase);frames.add(victim.frame);for(const e of victim.downJFloorEvents??[])floor.push(e.symbol);if(victim.pose==="idle")break;}
     ok(victim.pose==="idle"&&victim.hp===400&&victim.y===stage.playerBottom&&floor.join(",")==="543,261","complete authentic fly, down and get-up");
     let fatalProof=null;
     if(downFatalTrial){
      const api=await load("stock-arcade-naruto-down-j-death");
      const fatalActor=step(r.actor,far,{},true).actor,fatalMarker=player.readArcadeNarutoPlayerJ(fatalActor,mission).rect,fatalEdge=facing===1?fatalMarker.right-(body.left-far.x):fatalMarker.left-(body.right-far.x);
      const victim=lane.beginTarget({x:fatalEdge-.001*facing,y:pos.y,facing:-facing,hp:80}),lethal=lane.sample(fatalActor,victim,options),args={mission,entry:grant.p2.stageTwo,resources:grant,receipts:state.completedReceipts,attacker:fatalActor,victim,hit:lethal,autoEndRoundAble:true,endLocked:false,isTimerOver:false};
      ok(lethal&&lethal.hpAfter===0&&!api.beginArcadeNarutoDownJFatal({...args,hit:{...lethal}})&&!api.beginArcadeNarutoDownJFatal({...args,endLocked:true})&&!api.beginArcadeNarutoDownJFatal({...args,isTimerOver:true})&&!api.beginArcadeNarutoDownJFatal({...args,victim:{...victim}})&&!api.beginArcadeNarutoDownJFatal({...args,attacker:{...fatalActor}})&&!api.beginArcadeNarutoDownJFatal({...args,autoEndRoundAble:false}),"fatal proof refuses clone/lock/time");
      let d=api.beginArcadeNarutoDownJFatal(args);ok(d&&api.ownsArcadeNarutoDownJFatal(d)&&!api.ownsArcadeNarutoDownJFatal({...d})&&!api.beginArcadeNarutoDownJFatal(args),"single death proof");
      ok(d.actionState===22&&d.actor.vecY===-7&&d.actor.vecX===8*facing&&d.actor.qi===8&&d.actor.flyLeft===15,"initial source fatal hurtFly");
      const seq=new Set(),cues=[];for(let i=1;i<400;i++){
       const result=api.advanceArcadeNarutoDownJFatal(d,{animationTick:i%4===0,speedPlus:.25,camera:{zoom:camera.zoom,screenRect:camera.targetRect}});d=result.state;seq.add(d.phase);for(const ev of result.events)cues.push(ev.soundId);if(d.actionState===30)break;
      }
      ok(d.actionState===30&&d.actor.hp===0&&!d.actor.alive&&[...seq].join(",")==="beaten,fly,land,bounce,down,dead"&&cues.join(",")==="16,22","true fatal airborne and source floor");
      fatalProof={phases:[...seq],cues,deadFrame:d.frame};
     }
     results.push({facing,checker:[checker.left,checker.right],damage:h.power,phases:[...phases],frames:[...frames],floor,...(fatalProof?{fatalProof}:{})});
    }
    report.downJ=results;
   }
   if(jChainTrial||j4Trial){
    const [player,strike,cam,ai,j4Death,seriesApi]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","stock-arcade-candidate-ai","stock-arcade-naruto-j4-death","stock-series-result"].map(load));
    const stage=grant.map.stage,lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),chain=grant.p1.narutoChain,results=[];
    for(const facing of [1,-1]){
     const pos={slot:"p1",x:1000,y:stage.playerBottom,facing};
     let a=player.beginArcadeNarutoPlayer(mission,pos,500),b=lane.beginTarget({x:1000+100*facing,y:pos.y,facing:-facing,hp:500});
     const camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:stage.playerBottom}),a,b);
     const rows={},geometry=[],vel=[],cues=[];let released=false;
     for(let t=1;t<200;t++){
      const r=player.stepArcadeNarutoPlayer(a,mission,b,released?{}:{attack:true},{animation:t%2===0,stage,camera,tick:t,mode:20,actionEnabled:true,narutoChain:chain,narutoJ4:grant.p1.narutoJ4});ok(r&&!r.boundary,"signed J continuation");a=r.actor;
      if(a.actionLabel===(j4Trial?"砍4":"砍3"))released=true;
      if(t%2===0){rows[a.frame]=a.actionState;if(a.chainCue)cues.push(a.chainCue);if([148,155,169,178,185,196,204,212].includes(a.frame))vel.push([a.frame,a.vecX*facing,a.dampingX??0]);}
      const h=player.readArcadeNarutoPlayerJ(a,mission);if(!h||t%2||!(j4Trial?[151,171,202]:[151,171]).includes(a.frame))continue;
      const body=lane.body(b),edge=facing===1?h.rect.right-(body.left-b.x):h.rect.left-(body.right-b.x);
      const target=x=>lane.beginTarget({x,y:pos.y,facing:-facing,hp:500});
      ok(!lane.sample(a,target(edge+.001*facing),{animation:true,opposingPair:true})&&!lane.sample(a,target(edge),{animation:true,opposingPair:true}),"exact edge excluded");
      const victim=target(edge-.001*facing),hit=lane.sample(a,victim,{animation:true,opposingPair:true});
      ok(hit&&Math.abs(hit.hitRect.width-.001)<1e-6&&!lane.sample({...a},victim,{animation:true,opposingPair:true})&&!lane.sample(a,{...victim},{animation:true,opposingPair:true}),"real signed one-thousandth interior");
      geometry.push([a.frame,hit.hitVO.id,hit.power,hit.pushX,hit.hitVO.hurtTime]);
      if(a.frame===202){
       ok(hit.hitVO.hity===-7&&hit.hitVO.hurtType===0&&hit.hitVO.hitType===3&&hit.power===50,"original heavy normal hurt");
       let h=lane.beginHurt(hit,victim),minY=h.y,fallFrames=[],maxAge=0,aiChecked=false;ok(h.vecY===-13&&h.hp===450&&h.hitGap===4,"real signed launch");
       for(let z=1;z<200;z++){h=lane.advance(h,a,{action:"idle",left:false,right:false},{animation:z%2===0,camera,actionEnabled:false,tick:z});ok(h,"actual heavy continuation");minY=Math.min(minY,h.y);if(h.active==="hurt")maxAge=Math.max(maxAge,h.age);if(h.active==="j4-fall"){fallFrames.push(h.frame);if(!aiChecked){const args={mission,map:grant.map,level:1,cpu:h,target:a,moveFrame:0,otherTargets:0,defenseWasHeld:false,rng:()=>.95};const roll=ai.sampleArcadeBleachFirstNeutral(args);ok(roll?.action==="jump-motion"&&!ai.sampleArcadeBleachFirstNeutral({...args,cpu:{...h}}),"source AI natural fall, cloned victim rejected");aiChecked=true;}}if(h.pose==="idle")break;}
       ok(h.pose==="idle"&&h.hp===450&&h.y===stage.playerBottom&&minY<stage.playerBottom-60&&maxAge===18&&aiChecked,"whole original launch / fall / land");
       results.push({facing,j4Trajectory:{minY,fallFrames:[...new Set(fallFrames)],hp:h.hp,maxAge}});
       const lethalLane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),weak=lethalLane.beginTarget({x:victim.x,y:pos.y,facing:-facing,hp:50}),lethal=lethalLane.sample(a,weak,{animation:true,opposingPair:true});
       ok(lethal?.hpAfter===0,"actual lethal fourth marker");
       const args={mission,entry:grant.p2.stageTwo,resources:grant,receipts:state.completedReceipts,hit:lethal,victim:weak,attacker:a,autoEndRoundAble:true,endLocked:false,isTimerOver:false};
       for(const fake of [{hit:{...lethal}},{attacker:{...a}},{victim:{...weak}},{endLocked:true},{isTimerOver:true},{autoEndRoundAble:false}])ok(!j4Death.beginArcadeNarutoJ4Fatal({...args,...fake}),"forgery/locked reject");
       let death=j4Death.beginArcadeNarutoJ4Fatal(args);ok(death&&!j4Death.beginArcadeNarutoJ4Fatal(args)&&death.actor.vecY===-13&&!j4Death.ownsArcadeNarutoJ4Fatal({...death}),"source owned exactly once");
       const series=seriesApi.openStockSeriesRound(seriesApi.createStockSeriesResult({mode:20,mission,candidateEntry:grant.p2.stageTwo})).state;
       ok(seriesApi.settleStockNormalJKoResult(series,{...death}).state===series,"cloned result receipt refused");
       const settled=seriesApi.settleStockNormalJKoResult(series,death).state;ok(settled.p1Wins===1&&settled.result.cause==="ko"&&seriesApi.settleStockNormalJKoResult(settled,death).state===settled,"original single round score once");
       const phases=new Set([death.phase]),events=[],frames=new Set([death.frame]);let div=0,slow=false,flightEntry=null;
       for(let i=1;i<1200&&death.actionState!==30;i++){if(death.actionState===22&&!slow){slow=true;div=0;}const anim=++div===(slow?4:2);if(anim)div=0;const n=j4Death.advanceArcadeNarutoJ4Fatal(death,{animationTick:anim,speedPlus:slow?.25:.5,camera:{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}});death=n.state;for(const e of n.events)events.push(e);if(death.phase==="fly"&&!flightEntry)flightEntry=[death.actor.age,death.actor.vecX,death.actor.vecY,death.actor.flyLeft];phases.add(death.phase);frames.add(death.frame);}
       ok([...phases].join(",")==="beaten,fly,land,bounce,down,dead"&&flightEntry.join(",")==="19,0,0,15"&&events.map(e=>e.type==="death-voice"?"voice":e.symbolId).join(",")==="voice,543,261"&&death.actor.hp===0&&death.actor.actionState===30,"source full ordinary beaten-to-fatal-fly state");
       results.push({facing,j4Death:{phases:[...phases],frames:[...frames],flightEntry,events:events.map(e=>e.type==="death-voice"?"voice":e.symbolId)}});
      }
     }
     ok(rows[148]===10&&rows[154]===10&&rows[169]===10&&rows[178]===10&&(j4Trial?rows[196]===10&&rows[204]===10&&rows[212]===40&&rows[216]===40:rows[185]===40&&rows[191]===40),"exact endAct timing");
     ok(vel.find(v=>v[0]===148)[1]===4&&Math.abs(vel.find(v=>v[0]===169)[1]-10.4)<1e-8&&vel.find(v=>v[0]===169)[2]===.8,"true J2/J3 velocity & damping");
     ok(geometry.length===(j4Trial?3:2)&&geometry[0][2]===20&&geometry[1][2]===40&&(!j4Trial||geometry[2][2]===50)&&cues.join(",")===(j4Trial?"149,167,200":"149,167"),"real source attack marker damage and audio callback");
     let stop=player.beginArcadeNarutoPlayer(mission,pos,500),released2=false;
     for(let t=1;t<120;t++){const r=player.stepArcadeNarutoPlayer(stop,mission,b,released2?{}:{attack:true},{animation:t%2===0,stage,camera,tick:t,mode:20,actionEnabled:true,narutoChain:chain,narutoJ4:grant.p1.narutoJ4});ok(r&&!r.boundary,"J2 recovery");stop=r.actor;if(stop.actionLabel==="砍2")released2=true;if(stop.frame===155)ok(stop.vecX===0,"source J2 F155 stop");if(released2&&stop.pose==="idle"){ok(stop.frame===1,"source J2 F163 idle");break;}}
     ok(stop.pose==="idle","J2 independent recovery");
     results.push({facing,geometry,vel,cues});
    }
    report.jChain=results;
   }
   if(uFatalTrial){
    const [player,strike,ko,u,cam]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","stock-normal-j-ko","stock-arcade-naruto-ground-u","game-camera"].map(load));
    const stage=grant.map.stage,receipts=state.completedReceipts,entry=grant.p2.stageTwo,pack=grant.p1.narutoGroundU;
    const rows=[];
    for(const hp of [20,40,60]){
     const lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts}),pos={slot:"p1",x:900,y:stage.playerBottom,facing:1};
     let a=player.beginArcadeNarutoPlayer(mission,pos),b=lane.beginTarget({x:970,y:pos.y,facing:-1,hp});
     a=player.retainArcadeNarutoGauges(a,mission,{energy:10,energyCooldown:2,energyMax:100});
     const camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:stage.playerBottom}),a,b);
     let shot,damage=0;const energy={},run=(tick,input)=>{const r=player.stepArcadeNarutoPlayer(a,mission,b,input,{animation:tick%2===0,stage,camera,tick,mode:20,actionEnabled:true,narutoGroundU:pack});ok(r&&!r.boundary,"ground U action");a=r.actor;if(tick%2===0&&a.active==="naruto-u")energy[a.frame]=a.energy;if(r.shot)shot=r.shot;};
     for(let t=1;t<100;t++){run(t,t===1?{skill:true}:{});if(b.active==="hurt")b=lane.stepHurt(b,{animation:t%2===0});if(!shot)continue;shot=u.advanceNarutoGroundShot(pack,shot,t%2===0,stage);if(!shot||t%2)continue;
      const contact=lane.sampleShot(a,b,shot);if(!contact)continue;
      ok(!lane.sampleShot(a,b,{...shot}),"forged shot refused");
      const h=contact.hit;damage+=h.power;shot=contact.shot;
      if(h.hpAfter===0){
       const options={mission,entry,resources:grant,receipts,hit:h,victim:b,attacker:a,autoEndRoundAble:true,endLocked:false,isTimerOver:false};
       for(const reject of [{hit:{...h}},{attacker:{...a}},{victim:{...b}},{endLocked:true},{isTimerOver:true},{autoEndRoundAble:false}])ok(!ko.beginArcadeBleachGroundKo({...options,...reject}),"false death");
       const death=ko.beginArcadeBleachGroundKo(options);ok(death&&death.initialHold===12&&death.hurtVelocity.x===3&&!ko.beginArcadeBleachGroundKo(options),"owned exactly-once source lethal");
       ok(damage===hp&&shot.left===3-hp/20,"exact authored hit count");
       let later=death;for(let i=0;i<4;i++)later=ko.advanceStockGroundJDeath(later,{animationTick:true,grounded:true}).state;
       const fake={...b,alive:false,hp:0,hitGap:0,frame:later.frame,phase:"beaten"};
       ok(!lane.sampleLockedShot(a,fake,shot,later)&&!ko.refreshStockGroundJLockedNarutoHurt(later,{...h,hpBefore:0,hpAfter:0},a,fake),"no forged locked KO body or receipt");
       rows.push([hp,damage,shot.left,shot.phase,death.frame,death.hurtVelocity.x]);break;
      }
      b=lane.beginHurt(h,b);ok(b,"real signed nonlethal");
     }
     ok(rows.length===hp/20,"death recorded");
     // Finish an independent U from its actual action state to check energy around the 420 callback.
     for(let t=100;t<=152&&a.pose!=="idle";t++)run(t,{});
     const close=(x,y)=>Math.abs(x-y)<.000001;
     ok(close(energy[402],10)&&close(energy[403],10)&&close(energy[404],11.1)&&close(energy[420]-energy[419],1.1)&&close(energy[421]-energy[420],2),"pre-MovieClip callback energy order");
    }
    report.uFatalRows=rows;
   }
   if(hitTrial){
    const [playerApi,strikeApi,cameraApi]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera"].map(load));
    const lane=strikeApi.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),stage=grant.map.stage,y=stage.playerBottom;
    ok(lane&&!strikeApi.createArcadeBleachNarutoStrike({resources:{...grant},receipts:state.completedReceipts}),"actual signed encounter");
    let p1=playerApi.beginArcadeNarutoPlayer(mission,{slot:"p1",x:900,y,facing:1},1000),p2=lane.beginTarget({x:930,y,facing:-1,hp:1000});
    const camera=cameraApi.stepBattleCamera(cameraApi.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:stage.playerBottom}),p1,p2);
    const contacts=[],hurtFrames=new Set(),canvas=new OffscreenCanvas(180,150),ctx=canvas.getContext("2d");
    for(let tick=1;tick<1000;tick++){
     const input=p1.pose==="idle"&&p2.pose==="idle"?(p2.x-p1.x>34?{right:true}:{attack:true}):{};
     p1=playerApi.stepArcadeNarutoPlayer(p1,mission,p2,input,{animation:true,stage,camera,tick,mode:20,actionEnabled:true}).actor;
     if(p2.active==="hurt"){p2=lane.stepHurt(p2,{animation:true});hurtFrames.add(p2.frame);if(p2.pose==="hurt"&&p2.frame>=985&&p2.frame<=992){ctx.clearRect(0,0,180,150);grant.p2.stageTwo.reactions.draw(ctx,p2.frame,90,110,p2.facing);ok(ctx.getImageData(0,0,180,150).data.some((v,i)=>i%4===3&&v),"original Uryuu hurt pose");}}
     if(contacts.length<6){const hit=lane.sample(p1,p2,{animation:true,opposingPair:true});if(hit){
      ok(!lane.beginHurt({...hit},p2),"lookalike hit rejected");const hurt=lane.beginHurt(hit,p2);ok(hurt&&!lane.beginHurt(hit,p2),"one real strike claim");contacts.push([hit.frame,hit.hpAfter,hit.hitVO.hitType,hit.hitRect.width]);p2=hurt;
     }}
     if(contacts.length===6&&p2.pose==="idle"&&p1.pose==="idle")break;
    }
    ok(contacts.length===6&&p2.hp===880&&p1.hp===1000,"six actual Naruto source contacts, not seeded wounded HP "+JSON.stringify({contacts,p1,p2}));report.contactProof={contacts,hurtFrames:[...hurtFrames],p1Hp:p1.hp,p2Hp:p2.hp};
    if(healTrial)report.healProof=await globalThis.trialArcadeBleachOrihimeHeal({load,grant,receipts:state.completedReceipts,mission,playerApi,p1,p2,camera,stage,ok});
   }
   if(jumpTrial){
    const [player,strike,ai,cam]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","stock-arcade-candidate-ai","game-camera"].map(load)),stage=grant.map.stage;
    const lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),p2=lane.beginTarget({x:1080,y:stage.playerBottom,facing:-1,hp:1000});
    let p1=player.beginArcadeNarutoPlayer(mission,{slot:"p1",x:900,y:stage.playerBottom,facing:1},1000);
    const camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:stage.playerBottom}),p1,p2),frames=new Set();
    for(let t=1;t<600;t++){
     const v=player.stepArcadeNarutoPlayer(p1,mission,p2,t<6?{jump:true}:{},{animation:t%2===0,stage,camera,tick:t,mode:20,actionEnabled:true});ok(v&&!v.boundary,"real signed jump");p1=v.actor;
     if(player.isArcadeNarutoPlayerJump(p1,mission)&&p1.cachedBodyFrame===p1.frame){
      const b=player.readArcadeNarutoPlayerBody(p1,mission),actual=[b.left-p1.x,b.top-p1.y,b.right-b.left,b.bottom-b.top],source=[-12.9,-44.714599609375,26.610044097900392,44.74601551797241];
      ok(source.every((n,i)=>Math.abs(actual[i]-n)<1e-8),"exact original F2 #737 bdmn depth32 F54..78");
      ok(!player.readArcadeNarutoPlayerBody({...p1},mission)&&!player.isArcadeNarutoPlayerJump({...p1},mission),"imitation jump rejected");
      const args={mission,map:grant.map,cpu:p2,target:p1,level:1,moveFrame:0,otherTargets:0,defenseWasHeld:false,rng:()=>.95};
      ok(ai.sampleArcadeBleachFirstNeutral(args)&&!ai.sampleArcadeBleachFirstNeutral({...args,target:{...p1}}),"source-owned actual airborne target only");frames.add(p1.frame);
     }
     if(frames.size>4&&p1.pose==="idle")break;
    }
    ok([54,59,64,75,78].every(f=>frames.has(f))&&p1.pose==="idle","actual complete source body route");
    report.jumpBodyProof={frames:[...frames],body:[-12.9,-44.714599609375,26.610044097900392,44.74601551797241]};
   }
   if(airHitTrial){
    const [player,strike,cam]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera"].map(load)),stage=grant.map.stage;
    const lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts});
    let p1=player.beginArcadeNarutoPlayer(mission,{slot:"p1",x:900,y:stage.playerBottom,facing:1},1000),p2=lane.beginTarget({x:930,y:stage.playerBottom,facing:-1,hp:1000});
    const camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:stage.playerBottom}),p1,p2);
    let found=null;
    for(let t=1;t<30;t++){
     const animation=t%2===0;
     p1=player.stepArcadeNarutoPlayer(p1,mission,p2,t<6?{jump:true}:{},{animation,stage,camera,tick:t,mode:20,actionEnabled:true}).actor;
     p2=lane.advance(p2,p1,{action:t===2?"attack":"idle",left:false,right:false},{animation,camera,actionEnabled:true});
     if(animation&&p2.candidateJ){const h=player.receiveArcadeNarutoMelee(p1,mission,grant.p2.stageTwo,p2.candidateJ,{animation:true,attacker:p2});if(h){found={t,frame:p1.frame,y:p1.y,inAir:p1.inAir,candidateFrame:p2.frame,boundary:h.boundary??null};break;}}
    }
    ok(found?.inAir&&found.boundary==="naruto-first-airborne-hit"&&p1.hp===1000,"real overlapping airborne hit must stop, not ignore or invent reaction "+JSON.stringify(found));
    report.airHitBoundary=found;
   }
   if(groundTrial){
    const [api,cameraApi,clockApi,fxApi,firstFxApi,paint]=await Promise.all(["stock-arcade-bleach-ground","game-camera","battle-clock","original-naruto-j1-fx","original-first-j-fx","first-j-fx-playback"].map(load));
    const firstFx=await firstFxApi.loadOriginalFirstJFx({expectedManifestSha256:"15716c483476b9aecbbe303b477e7b397a3e3de44a90958a181a02c26467b04b"}),fx=await fxApi.loadOriginalNarutoJ1Fx({expectedManifestSha256:"feec9939c19ee59917a74f9b1aa4f7b602f6f0986904d207b68bedea94bcf946"}),stage=grant.map.stage,y=stage.playerBottom;
    const cast=[{id:"naruto",x:900,y,facing:1,hp:1000},{id:rival,x:groundTrial==="cpu"&&rival==="uryuu"?1013:930,y,facing:-1,hp:groundTrial==="super-host"?3000:1000}];
    const camera=cameraApi.stepBattleCamera(cameraApi.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:stage.playerBottom}),...cast),clock=clockApi.createBattleClock({fightTime:60}),sounds=[];
    let host=null;const rng=()=>groundTrial==="cpu"&&!(host?.read().contacts.length)?.0499:.95;
    const ac=new AudioContext(),buffers=[];host=api.createArcadeBleachGround({resources:grant,receipts:state.completedReceipts,cast,camera,clock,effect1:firstFx,effect2:fx,createFx:paint.createFirstJFx,playBuffer:b=>{ok(b instanceof AudioBuffer,"source buffer");sounds.push(b.length);const n=ac.createBufferSource();n.buffer=b;n.connect(ac.destination);n.start();buffers.push(n);},getSfxGain:()=>.5,rng});
    ok(host,"actual source ordinary ground");const canvas=new OffscreenCanvas(2048,600),ctx=canvas.getContext("2d");
    for(let t=0;t<600;t++){
     const v=host.read();if(v.reason)throw Error("source ground boundary "+JSON.stringify(v));
     if(v.contacts.length&&v.p1.pose==="idle"&&v.p2.pose==="idle")break;
     host.step(groundTrial==="cpu"?{}:v.contacts.length?{}:v.p1.pose==="idle"?{attack:true}:{},{animation:t%2===0});
     if(t%10===0){ctx.clearRect(0,0,2048,600);host.draw(ctx);ok(ctx.getImageData(800,450,400,150).data.some((v,i)=>i%4===3&&v),"source normal Canvas");}
    }
    const g=host.read();ok(!g.reason&&g.contacts.length===1,"one actual reciprocal normal event "+JSON.stringify(g));
    ok(groundTrial==="cpu"?g.contacts[0].hitType===(rival==="uryuu"?4:rival==="chad"?2:1)&&g.p1.hp===(rival==="ichigo_zero"?960:980)&&g.p2.hp===1000:g.contacts[0].hitType===2&&g.p2.hp===(groundTrial==="super-host"?2980:980)&&g.p1.hp===1000,"actual HP");
    report.groundProof={type:groundTrial,hit:g.contacts[0],p1:g.p1.hp,p2:g.p2.hp,sounds,assist:g.orihime.decision};
    if(groundTrial==="upper-host"){
     let start=null,seen=false,charged=false;
     for(let t=0;t<2600;t++){
      const v=host.read();ok(!v.reason,"upper host "+v.reason);let input={};
      if(!charged&&v.p1.qi<100)input={down:true,skill:true};else charged=true;
      if(charged&&!start&&v.p1.pose==="idle"&&v.p2.pose==="idle"&&!v.shots.length){start=[v.p1.qi,v.p2.hp];input={super:true,up:true};}
      if(start&&!seen)input={super:true,up:true};seen||=v.p1.active==="naruto-upper-bisha";
      if(seen&&v.p1.pose==="idle"&&v.p2.pose==="idle"&&v.cloneEvents.some(e=>e.kind==="remove"&&e.symbol===518))break;
      host.step(input,{animation:t%2===0});
      if(t%8===0)host.draw(ctx);
     }
     const v=host.read(),h=v.contacts.filter(r=>r.cloneSymbol===518);ok(seen&&h.length===11&&v.p2.hp===start[1]-330&&Math.abs(v.p1.qi-start[0]+100-42.9)<1e-7,"host #518 spawn/contact/draw "+JSON.stringify({start,h,reason:v.reason,events:v.cloneEvents,pose:v.p1.pose}));
     report.upperHost={start,hits:h.map(r=>[r.frame,r.hpAfter]),end:[v.p1.qi,v.p2.hp],events:v.cloneEvents};
    }
    if(groundTrial==="super-host"){
     let start=null,seen=false,charged=false;for(let t=0;t<5000;t++){
      const v=host.read();ok(!v.reason,"super host "+v.reason+" "+JSON.stringify({p:v.p1,d:v.p2,contacts:v.contacts.slice(-3)}));let input={};
      if(!charged&&v.p1.qi<300)input={down:true,skill:true};else charged=true;
      if(charged&&!start&&v.p1.pose==="idle"&&v.p2.pose==="idle"&&!v.shots.length){start=[v.p1.qi,v.p2.hp];input={super:true,down:true};}
      if(start&&!seen)input={super:true,down:true};seen||=v.p1.active==="naruto-down-bisha";
      if(seen&&v.p1.pose==="idle"&&v.p2.pose==="idle"&&v.cloneEvents.some(e=>e.kind==="remove"&&e.symbol===581))break;
      host.step(input,{animation:t%2===0});if(t%8===0)host.draw(ctx);
     }
     const v=host.read(),h=v.contacts.filter(r=>r.cloneSymbol===581),own=v.contacts.filter(r=>r.sourceId&&!r.cloneSymbol);ok(seen&&v.p2.hp===start[1]-560&&v.p1.qi===65&&v.p1.pose==="idle"&&own.map(r=>r.frame+":"+r.sourceId).join(",")==="922:cbs1,938:cbs2,942:cbs2,969:cbs3"&&h.map(r=>r.frame+":"+r.hitType).join(",")==="2:4,6:4,10:4,14:4,18:4,22:4,26:4,30:4,34:5","host real super "+JSON.stringify({start,h,reason:v.reason,events:v.cloneEvents,pose:v.p1.pose,contacts:v.contacts.slice(-10)}));
     report.superHost={start,own:own.map(r=>[r.frame,r.sourceId,r.hpAfter]),hits:h.map(r=>[r.frame,r.hitType,r.hpAfter]),end:[v.p1.qi,v.p2.hp],events:v.cloneEvents,sounds:sounds.slice(-32)};
    }host.dispose();fx.dispose();firstFx.dispose();for(const b of buffers)try{b.stop();}catch{};void ac.close();
   }
   grant.dispose();ok(!ex.ownsStockBattleLoadingReceipts(grant,state.completedReceipts)&&!enemy.isOriginalArcadeOrihime(grant.enemyOrihime),"release all six");return report;
  }finally{clearTimeout(timeout);runtime.dispose();grant?.dispose();}
 },{rival,bad,hitTrial:process.env.BVN_BLEACH_HITS==="1"||process.env.BVN_BLEACH_HEAL==="1",healTrial:process.env.BVN_BLEACH_HEAL==="1",groundTrial:process.env.BVN_BLEACH_GROUND??"",jumpTrial:process.env.BVN_BLEACH_JUMP_BODY==="1",airHitTrial:process.env.BVN_BLEACH_AIR_HIT==="1",uFatalTrial:process.env.BVN_BLEACH_U_FATAL==="1",jChainTrial:process.env.BVN_BLEACH_J_CHAIN==="1",j4Trial:process.env.BVN_BLEACH_J4==="1",downTrial:process.env.BVN_BLEACH_DOWN_J==="1",upTrial:process.env.BVN_BLEACH_UP_J==="1",downFatalTrial:process.env.BVN_BLEACH_DOWN_J_FATAL==="1",upFatalTrial:process.env.BVN_BLEACH_UP_J_FATAL==="1",steelTrial:process.env.BVN_BLEACH_DOWN_J_STEEL==="1",upSteelTrial:process.env.BVN_BLEACH_UP_U_STEEL==="1",upCounterTrial:process.env.BVN_BLEACH_UP_U_COUNTER==="1",upAirCounterTrial:process.env.BVN_BLEACH_UP_U_AIR_COUNTER==="1",downUTrial:process.env.BVN_BLEACH_DOWN_U==="1",downUFatalTrial:process.env.BVN_BLEACH_DOWN_U_FATAL==="1",downUClashTrial:process.env.BVN_BLEACH_DOWN_U_CLASH==="1",zhao3Trial:process.env.BVN_BLEACH_UP_U==="1",airJTrial:process.env.BVN_BLEACH_AIR_J==="1",airJHitTrial:process.env.BVN_BLEACH_AIR_J_HIT==="1",airJFatalTrial:process.env.BVN_BLEACH_AIR_J_FATAL==="1",throw1Trial:process.env.BVN_BLEACH_THROW1==="1",throw1FatalTrial:process.env.BVN_BLEACH_THROW1_FATAL==="1",throw2Trial:process.env.BVN_BLEACH_THROW2==="1",throw2FatalTrial:process.env.BVN_BLEACH_THROW2_FATAL==="1",throw2EarlyTrial:process.env.BVN_BLEACH_THROW2_EARLY==="1",airUTrial:process.env.BVN_BLEACH_AIR_U==="1",airUHitTrial:process.env.BVN_BLEACH_AIR_U_HIT==="1",airULinkHitTrial:process.env.BVN_BLEACH_AIR_U_LINK_HIT==="1",airUFatalTrial:process.env.BVN_BLEACH_AIR_U_FATAL==="1"});
 if(bad){assert.equal(out.selected,rival);assert.equal(out.completed,{oneAirJArt:0,oneAirUArt:0,oneReplacementArt:0,oneWIArt:0,oneGuardArt:0,oneDashShadow:0,oneSIArt:0,oneIArt:0,oneThrow2:0,oneThrow2Art:0,oneThrow1:0,oneThrow1Art:0,oneUpJ:0,oneUpJArt:0,oneUpJAudio:0,oneDownJ:0,oneDownJArt:0,oneDownJAudio:0,chadArcadeAir:1,chadArcadeAirArt:1,chadArcadeAirVoice:0,chadArcadeAirAudio:1,oneUpU:0,oneUpUArt:0,oneUpUAudio:0,oneDownU:0,oneDownUArt:0,oneDownUAudio:0,oneU:0,oneUArt:0,oneUAudio:0,fourGuard:0,fourGuardArt:0,fourAirU:0,fourAirUArt:0,fourAirUAudio:0,fourAirJ:0,fourAirJArt:0,fourAirJAudio:0,fourJump:0,fourJumpArt:0,fourDash:0,fourDashArt:0,fourThrow2:0,fourThrow2Art:0,fourThrow1:0,fourThrow1Art:0,fourSI:0,fourSIArt:0,fourI:0,fourIArt:0,fourWI:0,fourWIArt:0,fourWIFace:0,fourSJ:0,fourSJArt:0,fourWU:0,fourWUArt:0,fourWJ:0,fourWJArt:0,fourU:0,fourUArt:0,wankaiChain:0,wankaiChainArt:0,fourDownU:0,fourDownUArt:0,fourWinner:0,fourWinArt:0,fourJ4:0,fourJ4Art:0,fourJ4Voice:0,fourJ:0,fourJArt:0,fourTransform:0,fourFace:0,fourClock:0,fourMotion:0,wankai:0,wankaiFace:0,wankaiVoice:0,wankaiForm:0,superMedia:0,superContact:0,superCue:0,superRecovery:0,upper:0,upperFace:0,upperAudio:0,bisha:0,bishaface:0,bishacutin:0,bishaaudio:0,throw2:0,throw2audio:0,throw2magic:0,throw1:0,catch1:0,catch1audio:0,airufloor:0,airuflooraudio:0,airu:0,airj:0,upumedia:0,downu:0,downumanifest:0,steel:0,up:0,upmanifest:0,down:0,downimpact:0,floor:0,j4:0,heavy:0,chain:0,u:0,player:0,magic:0,break:0,jumpfx:0,rival:1,assist:3,map:4,bgm:5}[bad]);}
 else{assert.equal(out.selected,rival);assert.deepEqual(out.receipts.map(r=>r[0]),["naruto",rival,"kon","orihime","jianchang",null]);assert.deepEqual(out.tracks.map(r=>r.slice(0,3)),[["naruto","assets/bgm/minren.mp3",1],[rival,rival==="ichigo_zero"?"assets/bgm/ichigo.mp3":"assets/bgm/bleach.mp3",rival==="ichigo_zero"?1:.7],["map","assets/bgm/wind.mp3",1]]);assert(out.tracks.every(r=>r[3]>0));assert.equal(out.map[2],0);assert.deepEqual(out.rate,[1,1]);}
 console.log(JSON.stringify(out));
}finally{await b.close();}
