import {isFirstGhostActive} from "./stock-first-ghost-step.mjs";
import {createStockGhostStepFx,isOriginalStockGhostStepFx} from "./stock-ghost-step-fx.mjs";
import {createStockPoseShadow} from "./stock-pose-shadow.mjs";
import {makeStockShadowAtlas} from "./stock-ground-dash-shadow-paint.mjs";
import {createStockTrainingGarraPainter} from "./stock-training-garra-paint.mjs";
import {createStockTrainingGarraVoices} from "./stock-training-garra-voices.mjs";
import {createStockTrainingKonPainter} from "./stock-training-kon-paint.mjs";
import {createStockTrainingKonVoices} from "./stock-training-kon-voices.mjs";
import {isRukiaBurstContact} from "./stock-rukia-burst-lane.mjs";
import {stockSteelGlow} from "./stock-steel-glow.mjs";
import {isOriginalRukiaTrainingAirU} from "./original-rukia-training-air-u.mjs";
import {isStockRukiaPracticeAirUContact} from "./stock-rukia-practice-air-u.mjs";
import {isOriginalRukiaTrainingAirJ} from "./original-rukia-training-air-j.mjs";
import {isStockRukiaPracticeAirJContact} from "./stock-rukia-practice-air-j.mjs";
import {isVerifiedOriginalFistHeavyGuard} from "./original-zhao3-contact-fx.mjs";
import {isStockRukiaJ2GuardContact,isStockRukiaJ3GuardContact} from "./stock-rukia-j1-guard.mjs";
import {isStockRukiaGuardPoseContact} from "./stock-rukia-guard.mjs";
import {isOriginalRukiaSteelHitAudio} from "./original-stock-rukia-steel-hit.mjs";
import {isStockRukiaShikaiGuardContact} from "./stock-rukia-shikai-guard.mjs";
import {isStockRukiaShikaiSuperBishaHit} from "./stock-rukia-shikai-super-bisha.mjs";
import {isStockRukiaShikaiUpperBishaHit} from "./stock-rukia-shikai-upper-bisha.mjs";
import {isStockRukiaShikaiGroundBishaHit} from "./stock-rukia-shikai-ground-bisha.mjs";
import {isStockRukiaShikaiUpJContact} from "./stock-rukia-shikai-up-j.mjs";
import {isOriginalStockRukiaShikaiHurt} from "./original-stock-rukia-shikai-hurt.mjs";
import {isVerifiedOriginalFirstJFx} from "./original-first-j-fx.mjs";
import {isOriginalStockRukiaShikaiJ1} from "./original-stock-rukia-shikai-j1.mjs";
import {isStockRukiaShikaiDownJContact} from "./stock-rukia-shikai-down-j.mjs";
import {isStockRukiaShikaiUpUContact} from "./stock-rukia-shikai-up-u.mjs";
import {isStockRukiaShikaiDownUContact} from "./stock-rukia-shikai-down-u.mjs";
import {isStockRukiaShikaiBulletHit} from "./stock-rukia-shikai-ground-u.mjs";
import {isStockRukiaShikaiJ1Hit} from "./stock-rukia-shikai-j1-hit.mjs";
import {isOriginalStockRukiaShikaiJump} from "./original-stock-rukia-shikai-jump.mjs";
import {isOriginalStockRukiaShikaiWalk} from "./original-stock-rukia-shikai-walk.mjs";
import {isOriginalStockWalkSounds} from "./original-stock-walk-sounds.mjs";
import {isOriginalStockRukiaWankai} from "./original-stock-rukia-wankai.mjs";
import {isOriginalStockRukiaShikaiDefinition} from "./original-stock-rukia-shikai-definition.mjs";
import {isOriginalAirDashClip} from "./stock-ground-dash-fx.mjs";
import {isOriginalStockRukiaDash} from "./original-stock-rukia-dash.mjs";
import {isOriginalStockRukiaThrows} from "./original-stock-rukia-throws.mjs";
import {isStockRukiaThrowHit} from "./stock-rukia-throw-hit.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
import {createStockRukiaSuperPlayback} from "./stock-rukia-super-playback.mjs";
import {isStockRukiaSuperBishaHit} from "./stock-rukia-super-bisha-hit.mjs";
import {beginStockSingleFocus,stepStockSingleFocus} from "./stock-settlement-stage.mjs";
import {isOriginalStockHeavyFloorAudio} from "./original-stock-rukia-air-u-contact-audio.mjs";
import {isStockRukiaAirBishaHit} from "./stock-rukia-air-bisha-hit.mjs";
import {isOriginalStockRukiaAirBisha} from "./original-stock-rukia-air-bisha.mjs";
import {isVerifiedOriginalRukiaAirUFloorEffects,readOriginalRukiaAirUFloorEffectFrame} from "./original-stock-rukia-air-u-floor-effects.mjs";
import {isStockRukiaGroundBishaHit} from "./stock-rukia-ground-bisha-hit.mjs";
import {createStockRukiaBishaPlayback} from "./stock-rukia-bisha-playback.mjs";
import {stockGestureCodes,stockKeyEvent} from "./stock-player-key-config.mjs";
import {isStockRukiaJ1GuardContact} from "./stock-rukia-j1-guard.mjs";
import {isStockRukiaDownUContact} from "./stock-rukia-down-u.mjs";
import {isOriginalStockRukiaDownU} from "./original-stock-rukia-down-u.mjs";
import {findOriginalNarutoGuardCell,isVerifiedOriginalNarutoGuardPack} from "./original-naruto-guard-pack.mjs";
import {isStockRukiaUpUContact} from "./stock-rukia-up-u.mjs";
import {isOriginalStockRukiaUpU} from "./original-stock-rukia-up-u.mjs";
import {isStockRukiaUpJContact} from "./stock-rukia-up-j.mjs";
import {isOriginalStockRukiaUpJ} from "./original-stock-rukia-up-j.mjs";
import {createRukiaUpJShadowView,createRukiaShadowView} from "./stock-rukia-up-j-shadow-view.mjs";
import {isStockRukiaDownJContact} from "./stock-rukia-down-j.mjs";
import {isOriginalRukiaTrainingDownJ} from "./original-rukia-training-down-j.mjs";
import {createRukiaDownJClock} from "./stock-rukia-down-j-clock.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {isStockRukiaGroundUContact,isStockRukiaGroundUGuardContact} from "./stock-rukia-ground-u-contact.mjs";
import {isOriginalRukiaTrainingSkill} from "./original-rukia-training-skill.mjs";
import {createStockRukiaHeavyHitFx} from "./stock-rukia-heavy-hit-fx.mjs";
// Native private two-seat drill. Sequential original J1s only; no
// simultaneous arbitration, stage loading, series results or live roster.
import {createStockRukiaNarutoPractice,stepStockRukiaNarutoPractice,isStockRukiaNarutoPracticeReceipt} from "./stock-rukia-naruto-practice.mjs";
import {stepBattleCamera} from "./game-camera.mjs";
import {createNativeLoop} from "./native-loop.mjs";
import {bindSampledTouchControls} from "./touch-controls.mjs";
import {bindLocalDuelInput} from "./local-duel-input.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {createFirstJFx} from "./first-j-fx-playback.mjs";
import {groundJumpFxSource} from "./original-stock-ground-jump-fx.mjs";

export function startRukiaNarutoPracticePreview({
  canvas,controls,hpOutput,playerHp,camera,initialPortrait,burstPack=null,konResources=null,sharedAudio=null,stand,attack,gigaiAirJ=null,gigaiAirU=null,secondJ=null,finisher=null,groundU=null,downJ=null,upJ=null,upU=null,downU=null,dash=null,airDash=null,throwsMedia=null,wankai=null,shikai=null,shikaiWalk=null,shikaiJump=null,shikaiHurt=null,shikaiJ1=null,kanFx=null,stepSounds=null,bisha=null,airBisha=null,superArt=null,superAudio=null,superEffects=null,heavyAudio=null,steelAudio=null,heavyFloor=null,cutIn=null,commonEffects=null,jump,rukiaHurt,cue,effect,jumpFx,ghostStepFx=null,dispose,draw,guard=null,guardMedia=null,staminaOutput=null,training=null,getSfxGain,
}){
  if(gigaiAirU&&(!training||!airBisha||!isOriginalRukiaTrainingAirU(gigaiAirU)))throw new TypeError("Signed original training Air U required");
  if(gigaiAirJ&&(!training||!upJ||!isOriginalRukiaTrainingAirJ(gigaiAirJ)))throw new TypeError("Signed original training Air J required");
  if(groundU&&(!training||!isOriginalRukiaTrainingSkill(groundU)))throw new TypeError("Signed training Ground U required");
  if(downJ&&(!groundU||!isOriginalRukiaTrainingDownJ(downJ)))throw new TypeError("Signed training Down+J required");
  if(upJ&&(!downJ||!finisher||!isOriginalStockRukiaUpJ(upJ)))throw new TypeError("Signed training Up+J required");
  if(upU&&(!groundU||!isOriginalStockRukiaUpU(upU)))throw new TypeError("Signed training Up+U required");
  if(downU&&(!training||!isOriginalStockRukiaDownU(downU)||!isVerifiedOriginalNarutoGuardPack(guardMedia)))
    throw new TypeError("Signed training Down+U and Naruto guard required");
  const cinema=bisha?createStockRukiaBishaPlayback(bisha,cutIn,commonEffects,superArt):null;
  if(bisha&&(!training||!cinema||!groundU))throw new TypeError("Signed training super required");
  if(airBisha&&(!cinema||!isOriginalStockRukiaAirBisha(airBisha)||!isVerifiedOriginalRukiaAirUFloorEffects(heavyFloor)||!isOriginalStockHeavyFloorAudio(heavyAudio)))
    throw new TypeError("Signed training air super required");
  const superView=superArt?createStockRukiaSuperPlayback({art:superArt,audio:superAudio,effects:superEffects,cutIn,upJ,groundU}):null;
  if(superArt&&(!training||!cinema||!superView||!isVerifiedOriginalNarutoGuardPack(guardMedia)))throw new TypeError("Signed training super required");
  const fallFx=airBisha?createStockHitEffectTrack(e=>readOriginalRukiaAirUFloorEffectFrame(heavyFloor,e.source===280?"heavy-floor":"floor-smoke",e.age)):null;
  const catchFx=downU?createStockHitEffectTrack(e=>downU.readImpact(e.age)):null;
  if(dash&&(!training||!downJ||!isOriginalStockRukiaDash(dash)))throw new TypeError("Signed main-floor Rukia dash required");
  if(airDash&&(!dash||!airBisha||!isOriginalAirDashClip(airDash)))throw new TypeError("Signed airborne Rukia dash required");
  const airJShadow=gigaiAirJ?createRukiaShadowView({image:gigaiAirJ.shadow.image,find:gigaiAirJ.shadow.find,
    start:e=>e.chain==="air-j"&&e.type==="swing"&&e.frame===87,end:e=>e.chain==="air-j"&&e.type==="land"&&e.frame===68}):null;
  const dashShadow=dash?createRukiaShadowView({image:dash.shadowImage,find:dash.find,start:e=>e.type==="dash-launch"&&e.frame===29,
    end:e=>e.type==="dash-fall"||e.type==="dash-hurt"||e.type==="dash-idle"||e.from==="dash"&&(e.type==="bisha-request"||e.type==="super-bisha-request")}):null;
  if(throwsMedia&&(!training||!isOriginalStockRukiaThrows(throwsMedia)||!downU||!groundU||!finisher))throw TypeError("Signed throws require original source impact and sound packs");
  const throwShadow=throwsMedia?createRukiaShadowView({image:throwsMedia.shadowImage,find:throwsMedia.find,
    start:e=>e.chain==="throw"&&e.type==="throw-shadow-start"&&e.frame===515,end:e=>e.chain==="throw"&&e.type==="throw-shadow-end"&&e.frame===530}):null;
  const catchShines=[],shineQuality=stockQualityProfile(loadStockQuality());
  const markSourceShine=(owner,frame,color,alpha)=>{if(catchShines.length>3)catchShines.shift();catchShines.push({owner,frame,color,alpha,percent:Math.round(100*alpha)});};
  const markFireShine=(frame,color)=>markSourceShine("shikai-u",frame,color,.2);
  const upShadow=upJ?createRukiaUpJShadowView(upJ):null;
  const allowGuard=!!guard,allowJ1Guard=!!training&&isVerifiedOriginalNarutoGuardPack(guardMedia);
  // Both #679 and sound #6 are already signed by this fighter's ground-U job.
  // Borrow its media, not the ground-U contact, spin, flash or vertical shake.
  const allowJ1GuardBreak=allowJ1Guard&&isOriginalRukiaTrainingSkill(groundU);
  const guardAudio=allowGuard||allowJ1Guard;
  if((wankai||shikai)&&!(training&&superView&&isOriginalRukiaSteelHitAudio(steelAudio)&&isOriginalStockRukiaWankai(wankai)&&isOriginalStockRukiaShikaiDefinition(shikai)&&isOriginalStockRukiaShikaiJ1(shikaiJ1)&&isVerifiedOriginalFirstJFx(kanFx)&&isOriginalStockRukiaShikaiJump(shikaiJump)&&shikaiJump.groundFx===jumpFx&&isOriginalStockRukiaShikaiWalk(shikaiWalk)&&isOriginalStockRukiaShikaiHurt(shikaiHurt)&&isOriginalStockWalkSounds(stepSounds)))throw TypeError("Signed WanKai requires BOTH original outer forms");
  const firePack=shikaiJ1?.chain?.groundU,shikaiCatchPack=shikaiJ1?.chain?.downU,shikaiUpUPack=shikaiJ1?.chain?.upU,shikaiDownJPack=shikaiJ1?.chain?.downJ,shikaiUpJPack=shikaiJ1?.chain?.upJ,shikaiBishaPack=shikaiJ1?.chain?.bisha,shikaiUpperBishaPack=shikaiJ1?.chain?.upperBisha,shikaiSuperBishaPack=shikaiJ1?.chain?.superBisha,shikaiDashPack=shikaiJ1?.chain?.dash,shikaiGuardPack=shikaiJ1?.chain?.guard,shikaiThrowPack=shikaiJ1?.chain?.throws;
  const shikaiDashShadow=shikaiDashPack?createRukiaShadowView({image:shikaiDashPack.shadow,find:shikaiDashPack.shadowCell,
    start:e=>e.type==="shikai-dash-launch"&&e.frame===34,end:e=>e.type==="shikai-dash-idle"||e.type==="shikai-dash-fall"||e.type==="shikai-dash-hurt"||e.type==="shikai-dash-cancel"}):null;
  const shikaiCatchShadow=shikaiCatchPack?createRukiaShadowView({image:shikaiCatchPack.shadow,find:shikaiCatchPack.shadowCell,
    start:e=>e.type==="shikai-down-u-shadow-start"&&e.frame===451,end:e=>e.type==="shikai-down-u-shadow-end"&&e.frame===457}):null;
  const formCues=wankai?[...wankai.cue(499,1080),...wankai.cue(952,1037)]:[];
  const formIds=formCues.map(c=>"wankai"+c.id),formBuffers=Object.fromEntries(formCues.map((c,i)=>[formIds[i],c.buffer])),
    formSegments=Object.fromEntries(formCues.map((c,i)=>[formIds[i],c]));
  let current=createStockRukiaNarutoPractice({initialPortrait,initialDefinition:shikai,burstPack,konResources,idleChildFrame:stand.initialChildFrame,allowDash:!!dash,allowAirJump:isOriginalStockRukiaShikaiJump(shikaiJump),allowAirJ:!!gigaiAirJ,allowAirU:!!gigaiAirU,allowAirDash:!!airDash,allowThrows:!!throwsMedia,allowWanKai:!!wankai,allowSuperBisha:!!superView,allowAirBisha:!!airBisha,allowGroundBisha:!!cinema,allowGuard,allowJ1Guard,allowJ1GuardBreak,allowMode40J1Hp:!!training,allowMode40DownUHp:!!(training&&downU),training:!!training,allowChain:!!(training&&secondJ),allowFinisher:!!(training&&finisher),allowGroundU:!!groundU,allowDownJ:!!downJ,allowUpJ:!!upJ,allowUpU:!!upU,allowDownU:!!downU});
  let ready=false,pending=[],rows=Object.freeze([]),painted=null,dust=[];
  const lifecycle=new AbortController();
  const enabled=()=>ready&&!training?.paused();
  const touch=bindSampledTouchControls(controls,{enabled,bufferTaps:false});
  const input=bindLocalDuelInput(window,{touch,enabled,p1Assist:!!burstPack,p2Assist:!!konResources,p1Skill:!!(groundU||downU),p1Super:!!cinema,dashSeat:dash?"p1":null});
  const garraPainter=konResources?createStockTrainingGarraPainter(konResources.garra):null;
  const garraVoice=garraPainter?createStockTrainingGarraVoices(konResources,{getSfxGain,sharedAudio}):null;
  const konPainter=konResources?createStockTrainingKonPainter(konResources.kon):null;
  const konVoice=konPainter?createStockTrainingKonVoices(konResources,{getSfxGain,narutoJ1Fx:effect,sharedAudio}):null;
  const konHit=konPainter?createFirstJFx({frames:effect.frames,atlas:effect.atlas,hitType:2,play:()=>{}}):null;
  const burstAudio=burstPack?createLocalRoundAudio(burstPack.sounds,[12,24],{getSfxGain}):null;
  const ghostAudio=isOriginalStockGhostStepFx(ghostStepFx)?createLocalRoundAudio(ghostStepFx.audio,[21],{getSfxGain,sharedAudio}):null;
  const ghostFx=ghostAudio?createStockGhostStepFx(ghostStepFx,id=>ghostAudio.play(id)):null;
  const ghostAtlases=new WeakMap();
  const ghostShadow=createStockPoseShadow(isFirstGhostActive,a=>a.ghostChildFrame??0,(ctx,row)=>{
    const {cell,image}=rukiaPose({...row,actorSymbol:row.source,pose:row.frame>=53?"jump":"walk",ghostChildFrame:row.child},"ghost-step");
    if(!cell)throw Error("Missing own source ghost shadow pose");
    let atlas=ghostAtlases.get(image);
    // #952 contains true translucent source pixels. Preserve their rendered
    // alpha and use the same RGB offset on the browser bitmap as the source.
    if(!atlas){atlas=makeStockShadowAtlas(image,[0,0,255],{allowPartialAlpha:true});ghostAtlases.set(image,atlas);}
    ctx.translate(row.x,row.y);ctx.scale(row.facing,1);
    ctx.drawImage(atlas,cell.sx,cell.sy,cell.sw,cell.sh,cell.x,cell.y,cell.width,cell.height);
  },a=>a.actorSymbol??499);
  const voices=createLocalRoundAudio({...(gigaiAirU?{"air-u-77":gigaiAirU.audio[77],"air-u-82":gigaiAirU.audio[82]}:{}),...(gigaiAirJ?{"air-j-71":gigaiAirJ.audio[71],"air-j-72":gigaiAirJ.audio[72]}:{}),...(steelAudio?{31:steelAudio.audio}:{}),...(kanFx?{27:kanFx.audio.hit}:{}),...shikaiJ1?.chain?.audio,...firePack?.audio,...(shikaiCatchPack?{633:shikaiCatchPack.sound}:{}),...(shikaiUpUPack?{"shikai-up-u-729":shikaiUpUPack.sound}:{}),...(shikaiUpJPack?{"shikai-up-j-670":shikaiUpJPack.sound}:{}),...(shikaiSuperBishaPack?{"shikai-super-851":shikaiSuperBishaPack.sound}:{}),...(shikaiJump?{"air-u-563":shikaiJump.airUSound}:{}),72:cue,58:effect.audio.swing,3:effect.audio.hit,...jumpFx.audio,...(airBisha?{19:heavyAudio}:{}),...formBuffers,...stepSounds,...superView?.buffers,...cinema?.audio,...finisher?.cues,...finisher?.heavy.audio,...groundU?.audio,...downU?.audio,
    ...(downJ?{18:downJ.dash.audio[18],"down-j-152":downJ.actor.audio[152],"down-j-82":downJ.actor.audio[82]}:{}),...(guardAudio?{14:guardMedia.audio.contact}:{})},[72,58,3,7,17,...(gigaiAirU?["air-u-77","air-u-82"]:[]),...(gigaiAirJ?["air-j-71","air-j-72"]:[]),...(steelAudio?[31]:[]),...(kanFx?[27]:[]),...(shikaiJ1?[13]:[]),...(firePack?[558,563,15]:[]),...(shikaiCatchPack?[633]:[]),...(shikaiUpUPack?["shikai-up-u-729"]:[]),...(shikaiUpJPack?["shikai-up-j-670"]:[]),...(shikaiSuperBishaPack?["shikai-super-851"]:[]),...(shikaiJump?["air-u-563"]:[]),...formIds,...Object.keys(stepSounds??{}),...(superView?.ids??[]),...(airBisha?[19]:[]),...(cinema?["bs8","bs284","bs285","bs82"]:[]),...(guardAudio?[14]:[]),...(finisher?[142,143,9,1]:[]),...(groundU?[77,82,1,6,16,22]:[]),...(downU?[222,229,25]:[]),...(downJ?[18,"down-j-152","down-j-82"]:[])],{getSfxGain,segments:{...superView?.segments,...formSegments}});
  let ice=null,fire=null,steelTint=null;
  let heavy=null,skillShine=0,skillColor="#2ab3fb",shineOwner=null;
  const groundFx=groundU?createStockHitEffectTrack(e=>e.source===825?(e.age<22?firePack.effect(825,Math.max(0,e.age-1)):null):e.source===765?(e.age<10?shikaiJ1.chain.effect(765,Math.max(0,e.age-1)):null):e.source===678?superEffects?.sample(678,e.age):e.source===663?groundU.readGuard?.(e.age):e.source===554?finisher?.guard?.sample(e.age):e.source===651?(e.age<16?{image:finisher.heavy.image,cell:finisher.heavy.frames[Math.max(0,e.age-1)]}:null):e.source===690?upJ.readImpact(e.age):e.source===365?airDash.read(e.age):e.source===386?downJ.dash.read(e.age):e.source===679?groundU.readImpact(e.age):
    groundU.readFloor(e.source===543?"normal-floor":"low-floor",e.age)):null;
  const kan=kanFx?createFirstJFx({frames:kanFx.frames,atlas:kanFx.atlas,hitType:1,play:()=>voices.play(27)}):null;
  const steelFx=steelAudio?createFirstJFx({frames:effect.frames,atlas:effect.atlas,hitType:2,play:()=>voices.play(31)}):null;
  const hit=createFirstJFx({frames:effect.frames,atlas:effect.atlas,hitType:2,
    guardFrames:guardMedia?.layout.contact,guardAtlas:guardMedia?.images.contact,guardBreakFrame:allowJ1GuardBreak?groundU.readImpact:null,
    play:id=>{if(id==="hit")voices.play(3);else if(id==="contact"&&guardAudio)voices.play(14);else if(id==="break"&&allowJ1GuardBreak)voices.play(6);}});
  for(let i=0;i<90;i++)camera=stepBattleCamera(camera,current.p1,current.p2);
  const keyUnlock=new Set(stockGestureCodes([...(dash?["KeyL"]:[]),...(cinema?["KeyI"]:[]),...(burstPack?["KeyO"]:[]),...(garraPainter?["Numpad6"]:[]),"KeyJ","KeyK","KeyS","Numpad1",...((groundU||downU)?["KeyU"]:[])]));
  const unlock=e=>{if(e.isTrusted&&(e.type!=="keydown"||keyUnlock.has(stockKeyEvent(e)?.code))){voices.unlock();ghostAudio?.unlock();burstAudio?.unlock();konVoice?.unlock(e);garraVoice?.unlock(e);}};
  window.addEventListener("keydown",unlock,{signal:lifecycle.signal});
  controls.addEventListener("pointerdown",unlock,{signal:lifecycle.signal});

  const skills={"throw":throwsMedia,"ground-u":groundU?.art,"down-j":downJ?.actor,"up-u":upU,"down-u":downU};
  function rukiaPose(a,mode){
    if(mode==="ghost-step"){
      if(a.pose==="jump")return a.actorSymbol===952?{image:shikaiJump.image,cell:shikaiJump.find(a.frame,a.ghostChildFrame??0)}:
        {image:jump.image,cell:jump.find("jump",a.frame)};
      return a.actorSymbol===952?{image:shikaiWalk.image,cell:shikaiWalk.find(a.frame)}:
        {image:stand.image,cell:stand.find("walk",a.frame)};
    }
    if(mode==="shikai-jump"&&a.frame===1)return {image:wankai.image,cell:wankai.find(952,1,a.idleChildFrame??2)};
    if(mode==="shikai"&&a.phase==="hurt")return {image:shikaiHurt.image,cell:shikaiHurt.find(a.frame)};
    if(mode==="throw"&&a.actorSymbol===952)return {image:shikaiThrowPack.image,cell:shikaiThrowPack.find(a.frame)};
    if(mode==="shikai-guard")return {image:shikaiGuardPack.image,cell:shikaiGuardPack.find(a.frame)};
    if(mode==="shikai-dash"||mode==="shikai-air-dash")return {image:shikaiDashPack.image,cell:shikaiDashPack.find(a.frame)};
    if(mode==="shikai-super-bisha")return {image:shikaiSuperBishaPack.image,cell:shikaiSuperBishaPack.find(a.frame)};
    if(mode==="shikai-upper-bisha")return {image:shikaiUpperBishaPack.image,cell:shikaiUpperBishaPack.find(a.frame)};
    if(mode==="shikai-bisha")return {image:shikaiBishaPack.image,cell:shikaiBishaPack.find(a.frame)};
    if(mode==="shikai-up-j")return {image:shikaiUpJPack.image,cell:shikaiUpJPack.hidden(a.frame)?{visible:false}:shikaiUpJPack.find(a.frame)};
    if(mode==="shikai-down-j")return {image:shikaiDownJPack.image,cell:shikaiDownJPack.find(a.frame)};
    if(mode==="shikai-up-u")return {image:shikaiUpUPack.image,cell:shikaiUpUPack.find(a.frame)};
    if(mode==="shikai-down-u")return {image:shikaiCatchPack.art,cell:shikaiCatchPack.actorCell(a.frame)};
    if(mode==="shikai-u")return {image:firePack.actor,cell:firePack.actorCell(a.frame)};
    if(mode==="shikai-j1")return a.frame<178?{image:shikaiJ1.image,cell:shikaiJ1.find(952,a.frame)}:{image:shikaiJ1.chain.image,cell:shikaiJ1.chain.find(952,a.frame)};
    if(mode==="shikai-jump")return a.phase==="air-j"?{image:shikaiJump.airJImage,cell:shikaiJump.airJCell(a.frame)}:a.phase==="air-u"?{image:shikaiJump.airUImage,cell:shikaiJump.airUCell(a.frame)}:{image:shikaiJump.image,cell:shikaiJump.find(a.frame,a.childFrame)};
    if(mode==="shikai"&&a.phase==="walk")return {image:shikaiWalk.image,cell:shikaiWalk.find(a.frame)};
    if(mode==="wankai"||mode==="shikai")return {image:wankai.image,cell:wankai.find(a.actorSymbol,a.frame,a.childFrame??a.idleChildFrame??1)};
    if(mode==="dash"||mode==="air-dash"&&a.phase==="air-dash")return {image:dash.image,cell:dash.find(a.frame)};
    if(mode==="super-bisha")return {image:superArt.image,cell:superArt.find(a.frame)};
    if(mode==="air-u"&&a.phase==="air-u")return {image:gigaiAirU.art.image,cell:gigaiAirU.art.find(a.frame)};
    if(mode==="air-j"&&a.phase==="air-j")return {image:gigaiAirJ.art.image,cell:gigaiAirJ.art.find(a.frame,a.childFrame??0)};
    if(mode==="air-bisha"&&a.phase==="air-bisha")return {image:airBisha.image,cell:airBisha.find(a.frame)};
    if(mode==="ground-bisha"){const c=bisha.find(a.frame);return {image:bisha.image,cell:{...c,width:c.sw,height:c.sh}};}
    if(Object.hasOwn(skills,mode)){
      const art=skills[mode];return {cell:art?.find(a.frame),image:art?.image};
    }
    if(mode==="up-j"&&a.frame>=302&&a.frame<=328)return {cell:upJ.actor.find(a.frame,a.childFrame),image:upJ.actor.image};
    const aerial=mode==="air-u"||mode==="air-j"||mode==="air-dash"||mode==="air-bisha"||mode==="platform-fall"||mode==="up-j"||mode==="jump";
    const kind=a.pose==="hurt"?"hurt":mode==="guard"?"guard":aerial&&a.frame!==1?"jump":
      mode==="j3"?"finish":mode==="j2"?"chain":a.pose==="attack"?"attack":a.pose==="walk"?"walk":"stand";
    const art={hurt:rukiaHurt,guard,jump,finish:finisher?.finish,chain:secondJ,attack,walk:stand,stand}[kind];
    const slash=kind==="finish"?finisher.slash.find(a.frame):null;
    return {cell:slash??art?.find(kind,kind==="stand"?a.idleChildFrame??2:a.frame),image:slash?.image??art?.image};
  }
  let burstGlowKey=null,burstGlowImage=null;
  function paint(){
    const {p1:a,p2:b}=current;
    const {cell,image}=rukiaPose(a,current.p1Mode);
    const burst=current.p1Burst,burstFrame=burst?.fx?burstPack.sample(burst.fx,burst.fxAge):null;
    if(!cell)throw new Error("Missing signed two-seat Rukia pose");
    const flying=(current.p2Mode==="shikai-super-bisha-fly"||current.p2Mode==="shikai-upper-bisha-fly"||current.p2Mode==="shikai-bisha-fly"||current.p2Mode==="shikai-up-u-fly"||current.p2Mode==="shikai-u-fly"||current.p2Mode==="throw-u-fly"||current.p2Mode==="super-bisha-fly"||current.p2Mode==="air-bisha-heavy"||current.p2Mode==="air-u-heavy"||current.p2Mode==="ground-u-fly"||current.p2Mode==="up-u-fly"||current.p2Mode==="ground-bisha-fly")&&b.frame!==1;
    let victimCell=flying?groundU.victimCell(b.frame,b.childFrame??0):null;
    if(flying&&!victimCell)throw new Error("Missing signed ordinary fly frame "+b.frame);
    if((allowJ1Guard||downU)&&(b.frame>=1015&&b.frame<=1018||b.frame===1021)){
      const guardCell=findOriginalNarutoGuardCell(guardMedia,b.frame);
      if(!guardCell)throw new Error("Missing signed Naruto guard frame "+b.frame);
      victimCell={image:guardMedia.images.naruto,cell:guardCell};
    }
    if(superView)victimCell=superView.victim(victimCell);
    const heavyScreen=heavy?.read(),groundScreen=groundFx?.witness();
    const light=current.p1Mode==="shikai-down-j"?shikaiDownJPack.lightCell(a.frame):null;
    draw(camera,a,b,cell,image,world=>{
      for(const d of dust){
        const frame=Math.max(1,d.age);
        if(d.key==="air-jump"){
          const c=shikaiJump.airCell(frame);if(c){world.save();world.globalCompositeOperation="lighter";
            world.drawImage(shikaiJump.airImage,c.sx,c.sy,c.sw,c.sh,d.x+c.x,d.y+c.y,c.width,c.height);world.restore();}continue;
        }
        const p=groundJumpFxSource[d.key];
        if(frame<=p.visible)world.drawImage(jumpFx.images[d.key],(frame-1)*p.w,0,p.w,p.h,d.x+p.x,d.y+p.y,p.w,p.h);
      }
      for(const b of current.shikaiBullets){const c=firePack.bulletCell(b.frame);if(!c)throw Error("Missing original fire projectile cell");world.save();world.translate(b.x,b.y);world.scale(b.facing,1);if(b.air){const r=46340/65536;world.transform(r,r,-r,r,0,0);}world.drawImage(firePack.bullet,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);world.restore();}
      if(fire){const frame=firePack.effect(73,fire.display);if(frame){const c=frame.cell;world.save();world.translate(fire.x,fire.y);world.globalCompositeOperation="lighter";world.drawImage(frame.image,c.sx,c.sy,c.width,c.height,c.x,c.y,c.width,c.height);world.restore();}}
      if(ice){const frame=shikaiJ1.chain.effect(48,ice.display);if(frame){const c=frame.cell;world.save();world.translate(ice.x,ice.y);world.globalCompositeOperation="lighter";world.drawImage(frame.image,c.sx,c.sy,c.width,c.height,c.x,c.y,c.width,c.height);world.restore();}}
      if(burstFrame){const c=burstFrame.cell;world.drawImage(burstFrame.image,c.sx,c.sy,c.sw,c.sh,burst.x+c.x,burst.y+c.y,c.sw,c.sh);}
      if(garraPainter&&current.garra)garraPainter.draw(world,{...current.garra.actor,child:current.garra.child,visualEffects:current.garra.visualEffects});
      ghostFx?.draw(world);konPainter?.draw(world,current.kon);konHit?.draw(world);cinema?.drawFlash(world);hit.draw(world);steelFx?.draw(world);kan?.draw(world);heavy?.draw(world);groundFx?.draw(world);fallFx?.draw(world);catchFx?.draw(world);superView?.draw(world);
    },groundFx?{shakeX:hit.shiftX()+groundFx.shiftX()+(superView?.shiftX()??0),shakeY:(superView?.shiftY()??0)+(heavyScreen?.shakeY??0)+groundScreen.shakeY,shine:Math.max(heavyScreen?.shine??0,groundScreen.shine),
      skillShine:skillShine/100,skillColor,catchShines,steelTint,...(light?{p1Overlay:{image:shikaiDownJPack.light,cell:light.cell,operation:shikaiDownJPack.operation}}:{}),iceTint:ice&&!ice.finished,fireTint:fire&&!fire.finished}:downU?{...heavyScreen,catchShines}:heavyScreen,victimCell,world=>{ghostShadow.draw(world);upShadow?.draw(world);airJShadow?.draw(world);dashShadow?.draw(world);shikaiDashShadow?.draw(world);throwShadow?.draw(world);shikaiCatchShadow?.draw(world);if(a.superSteel||a.steel&&current.p1Mode==="shikai-super-bisha")superView?.glowBefore(world,a,cell,image);
        if(burst?.steelFrames){const key=[a.actorSymbol??499,cell.sx,cell.sy,cell.sw,cell.sh,a.frame,a.idleChildFrame].join("/");
          if(key!==burstGlowKey){burstGlowKey=key;burstGlowImage=stockSteelGlow(image,cell,0xffff00);}world.save();world.translate(a.x,a.y);world.scale(a.facing,1);world.drawImage(burstGlowImage,cell.x-10,cell.y-10);world.restore();}
      },burst?.hold?{drawBack(ctx){ctx.save();ctx.fillStyle="#000";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.restore();}}:superView?.active()?superView:cinema?.active()?cinema:null,isFirstGhostActive(a)||current.kon?.actor?.cinematic===true||current.garra?.actor?.cinematic===true,garraPainter?{stageShiftY:current.garra.stageShiftY,drawShines:ctx=>garraPainter.drawShines(ctx,current.garra)}:null);
    if(hpOutput)hpOutput.value=String(b.hp);if(playerHp)playerHp.value=String(a.hp);if(staminaOutput)staminaOutput.value=String(a.energy);
    painted=Object.freeze({rukiaFrame:a.frame,narutoFrame:b.frame,rukiaX:a.x,narutoX:b.x,rukiaHp:a.hp,narutoHp:b.hp,stamina:a.energy??null});
    if(pending.length){rows=Object.freeze([...rows,...pending].slice(-700));pending=[];}
  }
  const skillClock=createRukiaDownJClock();
  const loop=createNativeLoop({
    onWorldStep({world,animation:nativeAnimation}){
      if(training&&!training.beforeWorld(current,nativeAnimation))return;
      const timing=skillClock.step(nativeAnimation,current.freeze<=1);
      const {animation,effectAnimation,speedPlus,cameraTween}=timing;
      if(cameraTween!==null)camera={...camera,tweenDivisor:cameraTween};
      ghostShadow.advance(effectAnimation,current.p1);ghostFx?.advance(effectAnimation);upShadow?.advance(effectAnimation,current.p1);airJShadow?.advance(effectAnimation,current.p1);dashShadow?.advance(effectAnimation,current.p1);shikaiDashShadow?.advance(effectAnimation,current.p1);throwShadow?.advance(effectAnimation,current.p1);shikaiCatchShadow?.advance(effectAnimation,current.p1);
      const [p1,p2]=input.sample();
      if(effectAnimation)dust=dust.map(d=>({...d,age:d.age+1})).filter(d=>d.age<9);
      superView?.advance(effectAnimation,current.p2);
      if(current.p1.casterOnly&&(current.p1Mode==="shikai-super-bisha"||current.p1Mode==="super-bisha"||current.p1Mode==="wankai"||current.p1Mode==="shikai"))camera=stepStockSingleFocus(camera,current.p1);
      else if(!current.p1.casterOnly&&(cameraTween!==null||heavy||current.p1Mode==="throw"||current.p2Mode==="throw-u-fly"||current.p1Mode==="shikai-super-bisha"||current.p1Mode==="super-bisha"||current.p2Mode==="super-bisha-fly"||current.p2Mode==="ground-u-fly"||current.p2Mode==="shikai-super-bisha-fly"||current.p2Mode==="shikai-upper-bisha-fly"||current.p2Mode==="shikai-bisha-fly"||current.p2Mode==="shikai-up-u-fly"||current.p2Mode==="shikai-u-fly"||current.p2Mode==="up-u-fly"||current.p2Mode==="ground-bisha-fly"||current.freeze<=1))camera=stepBattleCamera(camera,current.p1,current.p2);
      const {state,receipt}=stepStockRukiaNarutoPractice(current,{p1,p2:{
        attack:p2.attack,left:p2.left,right:p2.right,up:p2.up,down:p2.down,jump:p2.jump,assist:p2.assist,
      }},{animation:current.p1.casterOnly?effectAnimation:animation,effectAnimation,speedPlus,camera:{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}});
      if(!isStockRukiaNarutoPracticeReceipt(receipt))throw new Error("Two-seat source receipt required");
      const priorBurst=current.p1Burst;ghostShadow.observe(current.p1,state.p1);ghostFx?.observe(current.p1,state.p1);current=state;cinema?.advance(effectAnimation);
      if(konVoice&&receipt.kon){konVoice.consume(receipt.kon);konHit.advance({animation:effectAnimation,contact:receipt.kon.contact});}
      if(garraVoice&&receipt.garra)garraVoice.consume(receipt.garra);
      if(state.p1Burst!==priorBurst&&state.p1Burst?.playSound)burstAudio?.play(state.p1Burst.playSound);
      if(receipt.burstContact){const c=receipt.burstContact;groundFx.mark({source:679,owner:"energy-burst",...c.hitCenter,rotation:Math.trunc(Math.random()*360),age:0,add:true});voices.play(6);groundFx.startShake(6,400);shineOwner="energy-burst";skillColor="#ffffff";skillShine=20;}
      const incomingSteel=receipt.gigaiSteelContact??receipt.shikaiSteelContact;
      const steelContact=incomingSteel?.kind==="steel"?incomingSteel:null;
      if(!steelContact&&!state.freeze)steelTint=null;
      if(stepSounds&&receipt.footstepFrame)voices.play("step"+(1+Math.trunc(Math.random()*3)));
      upShadow?.consume(receipt);airJShadow?.consume(receipt);dashShadow?.consume(receipt);shikaiDashShadow?.consume(receipt);throwShadow?.consume(receipt);shikaiCatchShadow?.consume(receipt);
      heavy?.advance(effectAnimation);groundFx?.advance(effectAnimation);fallFx?.advance(effectAnimation);catchFx?.advance(effectAnimation);
      // Source iterates forward; a removed shine skips its shifted successor.
      for(let i=0;i<catchShines.length;i++){
        const shine=catchShines[i];shine.percent-=(shine.owner==="super-bisha"||shine.owner==="shikai-u"||shine.owner==="shikai-down-u"||shine.owner==="shikai-ice"||shine.owner==="steel-hit"||shine.owner==="j3-guard"||shine.owner==="ground-u-guard"||shine.owner==="direction-guard")?stockShineLoss(shineQuality,effectAnimation):2;
        if(shine.percent<=5)catchShines.splice(i,1);
        else shine.alpha=shine.percent/100;
      }
      if(skillShine>0){skillShine-=2;if(skillShine<=5)skillShine=0;}
      const addShine=(frame,color,alpha)=>{if(catchShines.length>3)catchShines.shift();catchShines.push({owner:"super-bisha",frame,color:"#"+color.toString(16).padStart(6,"0"),alpha,percent:Math.round(alpha*100)});};
      if(receipt.shikaiHit&&!isStockRukiaShikaiJ1Hit(receipt.shikaiHit)||receipt.shikaiUpUHit&&!isStockRukiaShikaiUpUContact(receipt.shikaiUpUHit)||receipt.shikaiDownJHit&&!isStockRukiaShikaiDownJContact(receipt.shikaiDownJHit)||receipt.shikaiUpJHit&&!isStockRukiaShikaiUpJContact(receipt.shikaiUpJHit)||receipt.shikaiUpperBishaHit&&!isStockRukiaShikaiUpperBishaHit(receipt.shikaiUpperBishaHit)||receipt.shikaiSuperBishaHit&&!isStockRukiaShikaiSuperBishaHit(receipt.shikaiSuperBishaHit))throw Error("Unverified transformed contact");
      const bladeGuard=receipt.j1GuardContact?.hitType===1&&isStockRukiaJ1GuardContact(receipt.j1GuardContact);
      kan?.advance({animation:effectAnimation,contact:(receipt.shikaiHit?.hitType===1?receipt.shikaiHit:null)??(receipt.shikaiUpUHit?.hitType===1?receipt.shikaiUpUHit:null)??(receipt.shikaiUpJHit?.hitType===1?receipt.shikaiUpJHit:null)??(receipt.throwContact?.hitType===1&&isStockRukiaThrowHit(receipt.throwContact)?receipt.throwContact:null)??(bladeGuard&&receipt.j1GuardContact.kind==="hit"?receipt.j1GuardContact:null)});
      if(ice){
        if(!ice.finished&&[0,23,24].includes(current.p2.actionState)){ice.finished=true;ice.next=6;}
        if(!ice.finished){ice.x=current.p2.x;ice.y=current.p2.y;}
        if(effectAnimation){if(!ice.finished&&ice.next===5)ice.next=1;
          if(ice.next>=24)ice=null;else{ice.display=ice.next;ice.next++;}
        }
      }
      if(fire){
        if(!fire.finished&&[0,23,24].includes(current.p2.actionState)){fire.finished=true;fire.next=13;}
        if(!fire.finished){fire.x=current.p2.x;fire.y=current.p2.y;}
        if(effectAnimation){if(!fire.finished&&fire.next===12)fire.next=1;
          if(fire.next>=23)fire=null;else{fire.display=fire.next;fire.next++;}}
      }
      if(receipt.shikaiUHit){
        const c=receipt.shikaiUHit;if(!isStockRukiaShikaiBulletHit(c)||c.effect.symbolId!==825||c.effect.soundId!==15)throw Error("Unverified original fire contact");
        groundFx.mark({source:825,owner:"shikai-u",...c.hitCenter,rotation:0,age:0,add:true});
        groundFx.startShake(6,400);voices.play(15);
        fire={display:0,next:0,finished:false,x:current.p2.x,y:current.p2.y};
        markFireShine(c.sourceFrame,"#ffff67");
      }
      // Original F876/F877 caster shine precedes that frame's collision.
      for(const e of receipt.events)if(e.chain==="shikai-super-bisha"&&e.seat===1&&e.type==="super-shine")superView.consume(e,current,camera,voices.play,addShine);
      if(receipt.shikaiDownJHit?.hitType===4){const c=receipt.shikaiDownJHit;groundFx.mark({source:690,owner:"shikai-down-j",...c.hitCenter,rotation:Math.trunc(Math.random()*360),age:0,add:true});voices.play(3);}
      // FighterMC's original F739 StartSound executes before that frame's
      // collision pass. Play the signed second segment before the ICE sound.
      for(const e of receipt.events)if(e.seat===1&&e.chain==="shikai-upper-bisha"&&e.type==="upper-bisha-voice"&&e.frame===739){
        if(!superView||e.soundId!==330||e.segment!==785)throw Error("Unsigned original upper impact voice portion");voices.play("super785");
      }
      function paintShikaiIce(c){
        groundFx.mark({source:765,owner:"ice",...c.hitCenter,rotation:0,age:0,add:true});
        markSourceShine("shikai-ice",c.sourceFrame,"#a3e5f5",.2);groundFx.startShake(6,400);voices.play(13);
        ice={display:0,next:0,finished:false,x:current.p2.x,y:current.p2.y};
      }
      const normalIce=receipt.shikaiUpJHit??receipt.shikaiDownJHit??receipt.shikaiUpUHit??receipt.shikaiHit;
      if(normalIce?.hitType===8)paintShikaiIce(normalIce);
      let hitUpdated=false;
      for(const e of receipt.events){
        if(e.chain==="shikai-up-j"&&e.seat===1){
          if(e.type==="shikai-up-j-swing"){if(!shikaiUpJPack||!(e.frame===357&&e.soundId===670||e.frame===366&&[142,143].includes(e.soundId)))throw Error("Unsigned transformed up J cue");voices.play(e.soundId===670?"shikai-up-j-670":e.soundId);}
          if(e.type==="shikai-up-j-dash"){if(!downJ||e.frame!==356||e.effect!==386||e.sound!==18)throw Error("Unsigned transformed up J dash");groundFx.mark({source:386,x:e.x,y:e.y,facing:e.facing,age:0,add:false});voices.play(18);}
          if(e.type==="shikai-up-j-slow"){if(e.frame!==361||e.ratio!==1.5||e.durationMs!==300)throw Error("Unsigned transformed up J slow");skillClock.trigger(300);}
          if(e.type!=="contact")continue;
        }
        if(e.chain==="shikai-down-j"&&e.seat===1){
          if(e.type==="shikai-down-j-swing"){if(!shikaiDownJPack||!(e.frame===293&&e.soundId===633||e.frame===297&&e.soundId===651))throw Error("Unsigned transformed down J sound");voices.play(e.soundId===651?"wankai651":633);}
          if(e.type!=="contact")continue;
        }
        if(e.chain==="shikai-up-u"&&e.seat===1){
          if(e.type==="shikai-up-u-swing"){if(!shikaiUpUPack||e.frame!==497||![729,651].includes(e.soundId))throw Error("Unsigned transformed up U voice");voices.play(e.soundId===729?"shikai-up-u-729":"wankai651");}
          if(e.type!=="contact")continue;
        }
        if(e.chain==="shikai-down-u"&&e.seat===1){
          if(e.type==="shikai-down-u-swing"){if(!shikaiCatchPack||!(e.frame===444&&e.soundId===633||e.frame===461&&e.soundId===229))throw Error("Unsigned original transformed catch sound");voices.play(e.soundId);}
          if(e.type==="shikai-down-u-shine"){if(e.frame!==459||e.color!==0xffffff||e.alpha!==.3)throw Error("Unsigned transformed catch shine");markSourceShine("shikai-down-u",459,"#ffffff",.3);}
          if(e.type!=="contact")continue;
        }
        if(e.chain==="shikai-u"&&e.seat===1){
          if(e.type==="shikai-u-swing"){if(!firePack.cue(e.frame,e.soundId))throw Error("Unsigned original fire sound");voices.play(e.soundId);}
          if(e.type==="shikai-u-fire")markFireShine(407,"#ff0000");
          if(e.type==="shikai-u-bullet-floor")groundFx.startShake(1,200);
          if(e.type!=="contact")continue;
        }
        if(e.seat===1&&(e.chain==="shikai-jump"||e.type==="air-launch")){
          const key={"shikai-jump-launch":"launch","shikai-jump-land":"land","shikai-air-jump":"air-jump","air-launch":"air-jump"}[e.type];
          if(e.type==="shikai-air-j-swing"){if(!shikaiJump.airJCue(e.frame,e.soundId))throw Error("Unsigned air slash sound");voices.play(e.soundId);}
          if(e.type==="shikai-air-u-swing"){if(!shikaiJump.airUCue(e.frame,e.soundId))throw Error("Unsigned airborne fire sound");voices.play(e.soundId===563?"air-u-563":558);}
          if(e.type==="shikai-u-fire"&&e.air)markFireShine(122,"#ff0000");
          if(key){
            const spec=key==="air-jump"?{sound:7,symbol:172}:groundJumpFxSource[key];
            if(e.soundId!==spec.sound||e.effectId!==spec.symbol)throw Error("Unexpected stock jump effect");
            dust.push({key,age:0,x:e.x??state.p1.x,y:e.y??state.p1.y});voices.play(e.soundId);
          }
          continue;
        }
        if((e.chain==="wankai"||e.chain==="shikai")&&e.seat===1){
          if(!wankai)throw Error("Unsigned transformation");
          superView.consume(e,current,camera,voices.play,addShine);
          if(e.type==="wankai-start")camera=beginStockSingleFocus(camera);
          if(e.type==="wankai-start"||e.type==="shikai-voice"){
            const symbol=e.type==="wankai-start"?499:952;
            for(const cue of wankai.cue(symbol,e.frame))voices.play("wankai"+cue.id);
          }
          continue;
        }
        if((e.chain==="super-bisha"||e.chain==="shikai-super-bisha")&&e.seat===1){
          if(e.chain==="shikai-super-bisha"&&e.type==="shikai-super-swing"){if(!shikaiSuperBishaPack||e.frame!==870||e.soundId!==851)throw Error("Unsigned original #851");voices.play("shikai-super-851");}
          if(!(e.chain==="shikai-super-bisha"&&e.type==="super-shine"))superView.consume(e,current,camera,voices.play,addShine);
          if(e.type==="super-bisha-start")camera=beginStockSingleFocus(camera);
          if(e.type!=="contact")continue;
        }
        if((e.chain==="ground-bisha"||e.chain==="air-bisha"||e.chain==="shikai-bisha"||e.chain==="shikai-upper-bisha")&&e.seat===1){
          if(e.type==="air-bisha-start"||e.type==="air-bisha-end"||e.type==="bisha-start"||e.type==="bisha-end"||e.type==="swing")cinema.consume(e,current,camera,voices.play);
          if(e.type==="shine"){shineOwner=e.chain;skillColor="#28e0f8";skillShine=16;}
          if(e.chain==="shikai-upper-bisha"&&e.type==="upper-bisha-voice"){if(!superView||e.soundId!==330||!(e.frame===684&&e.segment===726||e.frame===739&&e.segment===785))throw Error("Unsigned original upper voice portion");if(e.frame===684)voices.play("super"+e.segment);}
          if(e.type!=="contact"&&e.type!=="land")continue;
        }
        if(e.type==="down-j-slow"){
          if(e.frame!==257||e.ratio!==1.5||e.durationMs!==500)throw new Error("Unowned Rukia slowdown");
          skillClock.trigger();
        }
        if(Object.hasOwn(groundJumpFxSource,e.type)){
          const d=groundJumpFxSource[e.type];
          if(d.sound!==e.soundId||d.symbol!==e.effectId)throw new Error("Wrong original jump event");
          const foot=e.seat===2?state.p2:state.p1;
          dust.push({key:e.type,age:0,x:e.x??foot.x,y:e.y??foot.y});voices.play(d.sound);
        }else if(e.type==="shikai-dash-launch"){
          if(!shikaiDashPack||e.frame!==34||!(e.effect===386||airDash&&e.effect===365)||e.sound!==18)throw Error("Unsigned transformed shunpo");
          groundFx.mark({source:e.effect,owner:"shikai-dash",x:e.x,y:e.y,facing:e.facing,age:0,add:false});voices.play(18);
        }else if(e.type==="dash-launch"){
          if(!dash||e.frame!==29||!(e.effect===386||airDash&&e.chain==="air-dash"&&e.effect===365)||e.sound!==18)throw Error("Unexpected ground shunpo effect");
          groundFx.mark({source:e.effect,owner:"dash",x:e.x,y:e.y,facing:e.facing,age:0,add:false});voices.play(18);
        }else if(e.type==="down-j-dash"){
          if(!downJ||e.frame!==257||e.chain!=="down-j"||![1,-1].includes(e.facing))throw new Error("Unexpected ground dash cue");
          groundFx.mark({source:386,x:e.x,y:e.y,facing:e.facing,age:0,add:false});voices.play(18);
        }else if(e.type==="down-u-shine"){
          const white=e.frame===403,expected=white?0xffffff:0xe0c8f8;
          if(!downU||e.chain!=="down-u"||(!white&&e.frame!==404)||e.color!==expected||e.alpha!==(white ? .3 : .2))
            throw new Error("Unexpected Rukia Down+U shine");
          catchShines.push({frame:e.frame,color:white?"#ffffff":"#e0c8f8",alpha:e.alpha,percent:Math.round(e.alpha*100)});
        }else if(e.type==="air-u-shine"){if(!gigaiAirU||e.chain!=="air-u"||e.frame!==116||e.color!==0x28e0f8||e.alpha!==.2)throw Error("Unexpected original Air U shine");shineOwner="air-u";skillColor="#28e0f8";skillShine=16;
        }else if(e.type==="down-j-shine"||e.type==="up-u-shine"){
          const upper=e.type==="up-u-shine";
          if(!(upper?upU&&e.frame===445&&e.chain==="up-u":downJ&&e.frame===262&&e.chain==="down-j")||e.color!==0x28e0f8||e.alpha!==.2)
            throw new Error("Unexpected Rukia cyan skill shine");
          shineOwner=e.chain;skillColor="#28e0f8";skillShine=16;
        }else if(e.type==="hurt-voice"){
          if(!(isStockRukiaDownJContact(receipt.downJContact)||e.chain==="shikai-super-bisha"&&isStockRukiaShikaiSuperBishaHit(receipt.shikaiSuperBishaHit)&&receipt.shikaiSuperBishaHit.hitType===8||e.chain==="shikai-up-j"&&isStockRukiaShikaiUpJContact(receipt.shikaiUpJHit)&&receipt.shikaiUpJHit.hitType===8||e.chain==="shikai-down-j"&&isStockRukiaShikaiDownJContact(receipt.shikaiDownJHit)&&receipt.shikaiDownJHit.hitType===8||e.chain==="shikai-j1"&&isStockRukiaShikaiJ1Hit(receipt.shikaiHit)&&receipt.shikaiHit.hitType===8||e.chain==="throw"&&isStockRukiaThrowHit(receipt.throwContact)&&(receipt.throwContact.hitType===3||receipt.throwContact.hitType===8&&receipt.throwContact.hitVO.hurtType===0))||e.soundId!==1||e.probability!==.5)
            throw new Error("Unexpected living Down+J hurt cue");
          if(!voices.isPlaying(1)&&Math.random()<=e.probability)voices.play(1);
        }else if(e.type==="ground-u-shine"){
          if(!groundU||e.color!==0x2ab3fb||e.alpha!==.2)throw new Error("Unexpected Rukia ground U shine");
          shineOwner="ground-u";skillColor="#2ab3fb";skillShine=16;
        }else if(e.type==="hurt-fly-voice"){
          const ownedFly=e.chain==="energy-burst"?isRukiaBurstContact(receipt.burstContact):e.chain==="shikai-super-bisha"?isStockRukiaShikaiSuperBishaHit(receipt.shikaiSuperBishaHit):e.chain==="shikai-upper-bisha"?isStockRukiaShikaiUpperBishaHit(receipt.shikaiUpperBishaHit):e.chain==="shikai-bisha"?isStockRukiaShikaiGroundBishaHit(receipt.shikaiBishaHit):e.chain==="shikai-up-u"?isStockRukiaShikaiUpUContact(receipt.shikaiUpUHit):e.chain==="shikai-u"?isStockRukiaShikaiBulletHit(receipt.shikaiUHit):e.chain==="throw"?isStockRukiaThrowHit(receipt.throwContact)&&(receipt.throwContact.hitType===5||receipt.throwContact.hitType===8&&receipt.throwContact.hitVO.hurtType===1):e.chain==="super-bisha"?isStockRukiaSuperBishaHit(receipt.superContact):e.chain==="air-u"?isStockRukiaPracticeAirUContact(receipt.airUContact):e.chain==="air-bisha"?isStockRukiaAirBishaHit(receipt.airBishaContact):e.chain==="ground-bisha"?isStockRukiaGroundBishaHit(receipt.bishaContact):e.chain==="up-u"?isStockRukiaUpUContact(receipt.upUContact):isStockRukiaGroundUContact(receipt.groundUContact);
          if(!ownedFly||e.soundId!==1||e.probability!==1)throw new Error("Unexpected ordinary fly voice");
          if(!voices.isPlaying(1)&&Math.random()<e.probability)voices.play(1);
        }else if(e.type==="heavy-floor"){
          if(!fallFx||e.seat!==2||!(e.chain==="air-bisha"||e.chain==="air-u"&&gigaiAirU)||e.effects[0]?.symbol!==280||e.effects[0].soundId!==19||e.effects[1]?.symbol!==246)
            throw new Error("Unexpected heavy floor cue");
          for(const cue of e.effects)fallFx.mark({source:cue.symbol,owner:e.chain,x:e.x,y:e.y,age:0,blendMode:cue.blendMode});
          groundFx.startShake(e.shakeY,500);voices.play(19);
        }else if(e.type==="normal-floor"||e.type==="low-floor"){
          const normal=e.type==="normal-floor",cue=e.effects[0];
          if(!groundFx||e.seat!==2||!(e.chain==="ground-u"||e.chain==="shikai-up-u"&&shikaiUpUPack||e.chain==="shikai-u"&&firePack||e.chain==="throw"&&throwsMedia||e.chain==="super-bisha"&&superView||e.chain==="ground-bisha"&&cinema||e.chain==="shikai-bisha"&&shikaiBishaPack||e.chain==="shikai-upper-bisha"&&shikaiUpperBishaPack||e.chain==="shikai-super-bisha"&&shikaiSuperBishaPack||e.chain==="up-u"&&upU)||cue?.symbol!==(normal?543:261)||cue.soundId!==(normal?16:22))throw new Error("Unexpected ordinary floor effect");
          groundFx.mark({source:cue.symbol,owner:e.chain,x:e.x,y:e.y,age:0,add:false});groundFx.startShake(e.shakeY,500);voices.play(cue.soundId);
        }else if(e.type==="swing"){
          if(e.chain==="shikai-j1"){
          if(!(e.soundId===72&&shikaiJ1.cue(952,e.frame))&&!shikaiJ1.chain.cue(e.frame,e.soundId))throw Error("Unexpected transformed swing");
          voices.play(e.soundId);continue;
          }
          if(e.chain==="air-u"){if(!gigaiAirU||!(e.frame===114&&e.soundId===77||e.frame===116&&e.soundId===82))throw Error("Unexpected original Air U sound");voices.play("air-u-"+e.soundId);continue;}
          if(e.chain==="air-j"){
            if(!gigaiAirJ||!(e.frame===87&&e.soundId===71||e.frame===88&&e.soundId===72))throw Error("Unexpected original Air J sound");
            voices.play("air-j-"+e.soundId);continue;
          }
          if(e.chain==="throw"){
            if(!throwsMedia||!(e.frame===522||current.p1.actorSymbol===952&&[537,564].includes(e.frame))||![142,143].includes(e.soundId))throw Error("Unexpected throw swing");
            voices.play(e.soundId);continue;
          }
          if(e.chain==="down-u"){
            if(!downU||!(e.frame===387&&e.soundId===222||e.frame===402&&e.soundId===229))throw new Error("Unexpected Down+U StartSound");
            voices.play(e.soundId);continue;
          }
          if(e.chain==="up-u"){
            if(!upU||!(e.frame===443&&e.soundId===77||e.frame===445&&e.soundId===82))throw new Error("Unexpected Up+U StartSound");
            voices.play(e.soundId);continue;
          }
          if(e.chain==="up-j"){
            if(!upJ||e.frame!==306||![152,143].includes(e.soundId))throw new Error("Unexpected Up+J swing");
            voices.play(e.soundId===152?"down-j-152":143);continue;
          }
          if(e.chain==="down-j"){
            if(!downJ||![152,82].includes(e.soundId))throw new Error("Unexpected Rukia Down+J swing");
            voices.play("down-j-"+e.soundId);continue;
          }
          if(!(groundU&&e.chain==="ground-u"&&[77,82].includes(e.soundId))&&![58,72].includes(e.soundId)&&!(finisher&&e.chain==="j3"&&[142,143].includes(e.soundId)))throw new Error("Wrong original two-seat swing cue");
          voices.play(e.soundId);
        }else if(e.type==="contact"||e.type==="block"||e.type==="break"){
          if(hitUpdated)throw new Error("Unadmitted simultaneous contacts");
          if(steelContact||receipt.shikaiSuperBishaHit||receipt.shikaiUpperBishaHit||receipt.shikaiBishaHit||receipt.shikaiUpJHit||receipt.shikaiDownJHit||receipt.shikaiUpUHit||receipt.shikaiDownUHit||receipt.shikaiUHit||receipt.shikaiHit||receipt.throwContact||receipt.superContact||receipt.airBishaContact||receipt.bishaContact||receipt.downUContact||receipt.groundUContact||receipt.groundUGuardContact||receipt.upUContact||receipt.downJContact||receipt.upJContact||receipt.airJContact||receipt.airUContact)hit.advance({animation:effectAnimation});
          else if(receipt.heavyContact){
            heavy=createStockRukiaHeavyHitFx(finisher.heavy,voices.play);
            if(!heavy.begin(receipt.heavyContact))throw new Error("Unverified Rukia J3 contact");
            hit.advance({animation:effectAnimation});
          }else if(receipt.gigaiGuardContact){
            const c=receipt.gigaiGuardContact,broken=c.kind==="break",guarded=broken||c.kind==="block";
            if(!isStockRukiaGuardPoseContact(c)||c.effect.symbolId!==(guarded?571:662)||c.effect.soundId!==(guarded?14:3)||broken&&(!allowJ1GuardBreak||c.breakFx.symbolId!==679||c.breakFx.soundId!==6))throw Error("Unsigned original Gigai guard contact");
            hit.advance({animation:effectAnimation,contact:broken?{...c,attacker:"p2",target:"p1"}:c});
          }else if(receipt.shikaiGuardContact){
            const c=receipt.shikaiGuardContact,broken=c.kind==="break",guarded=broken||c.kind==="block";
            if(!isStockRukiaShikaiGuardContact(c)||c.effect.symbolId!==(guarded?571:662)||c.effect.soundId!==(guarded?14:3)||broken&&(!allowJ1GuardBreak||c.breakFx.symbolId!==679||c.breakFx.soundId!==6))throw Error("Unsigned original transformed guard contact");
            hit.advance({animation:effectAnimation,contact:broken?{...c,attacker:"p2",target:"p1"}:c});
          }else if(receipt.j3GuardContact){
            const c=receipt.j3GuardContact,broken=c.kind==="break",guarded=broken||c.kind==="block";
            if(!allowJ1Guard||!isStockRukiaJ3GuardContact(c)||c.hitType!==3||c.effect.symbolId!==(guarded?554:651)||c.effect.soundId!==(guarded?26:9)||
              broken&&(!allowJ1GuardBreak||c.breakFx?.symbolId!==679||c.breakFx.soundId!==6)||!isVerifiedOriginalFistHeavyGuard(finisher?.guard))throw Error("Unsigned original Gigai third-strike guard");
            if(guarded){
              groundFx.mark({source:554,owner:"j3-guard",...c.hitCenter,facing:c.effectFacing,age:0,add:true});
              markSourceShine("j3-guard",c.sourceFrame,"#ffffff",.1);groundFx.startShake(6,400);voices.play(26);
              if(broken){groundFx.mark({source:679,owner:"j3-guard",...c.hitCenter,facing:c.breakFx.facing,age:0,add:true});voices.play(6);groundFx.startShakeX(6,400);}
            }else{heavy=createStockRukiaHeavyHitFx(finisher.heavy,voices.play);if(!heavy.begin(c))throw Error("Unverified original rear heavy contact");}
            hit.advance({animation:effectAnimation});
          }else if(receipt.j2GuardContact){
            const c=receipt.j2GuardContact,broken=c.kind==="break",guarded=broken||c.kind==="block";
            if(!allowJ1Guard||!isStockRukiaJ2GuardContact(c)||c.hitType!==2||c.effect.symbolId!==(guarded?571:662)||c.effect.soundId!==(guarded?14:3)||
              broken&&(!allowJ1GuardBreak||c.breakFx?.symbolId!==679||c.breakFx.soundId!==6))throw Error("Unsigned original Gigai second-strike guard");
            hit.advance({animation:effectAnimation,contact:broken?{...c,attacker:"p1",target:"p2"}:c});
          }else if(receipt.j1GuardContact){
            const c=receipt.j1GuardContact,broken=c.kind==="break",guarded=broken||c.kind==="block";
            if(!allowJ1Guard||!isStockRukiaJ1GuardContact(c)||(!bladeGuard&&c.hitType!==2)||
              c.effect.symbolId!==(guarded?571:bladeGuard?519:662)||c.effect.soundId!==(guarded?14:bladeGuard?27:3)||
              broken&&(!allowJ1GuardBreak||c.breakFx?.symbolId!==679||c.breakFx.soundId!==6))
              throw new Error("Unverified Rukia J1 defense contact");
            hit.advance({animation:effectAnimation,contact:broken?{...c,attacker:"p1",target:"p2"}:bladeGuard&&!guarded?null:c});
          }else hit.advance({animation:effectAnimation,contact:{...(e.contact??receipt.contact??e),hitType:2}});
          hitUpdated=true;
        }
      }
      // doHurt plays the living victim's original reaction voice before
      // doHitEffect. Keep that ordering for the transformed supers too.
      const superIce=receipt.shikaiSuperBishaHit??receipt.shikaiUpperBishaHit;
      if(superIce?.hitType===8)paintShikaiIce(superIce);
      if(receipt.throwContact?.hitType===8&&isStockRukiaThrowHit(receipt.throwContact))paintShikaiIce(receipt.throwContact);
      if(receipt.shikaiSuperBishaHit?.hitType===4){const c=receipt.shikaiSuperBishaHit;groundFx.mark({source:690,owner:"shikai-super-bisha",...c.hitCenter,rotation:Math.trunc(Math.random()*360),age:0,add:true});voices.play(3);}
      // Source victim voice is dispatched before the randomized Type-5 spark.
      if(receipt.superContact)superView.contact(receipt.superContact,current,voices.play,addShine);
      const uGuard=receipt.groundUGuardContact;
      if(uGuard&&uGuard.kind!=="hit"){
        if(!isStockRukiaGroundUGuardContact(uGuard)||!groundU?.readGuard||uGuard.guardFx.symbolId!==663||uGuard.guardFx.soundId!==26)throw Error("Unsigned original U magic guard");
        groundFx.mark({source:663,owner:"ground-u-guard",...uGuard.hitCenter,facing:uGuard.effectFacing,age:0,add:true});
        markSourceShine("ground-u-guard",uGuard.sourceFrame,"#ffffff",.15);groundFx.startShake(6,400);voices.play(26);
        if(uGuard.breakFx){groundFx.mark({source:679,owner:"ground-u-guard",...uGuard.hitCenter,facing:uGuard.breakFx.facing,age:0,add:true});voices.play(6);groundFx.startShakeX(6,400);}
      }
      const directionGuard=(receipt.downJContact??receipt.upJContact??receipt.upUContact??receipt.airJContact??receipt.airUContact)?.kind!=="hit"?(receipt.downJContact??receipt.upJContact??receipt.upUContact??receipt.airJContact??receipt.airUContact):null;
      if(directionGuard){
        const c=directionGuard,e=c.guardFx;
        if(!(receipt.downJContact?isStockRukiaDownJContact(c):receipt.upJContact?isStockRukiaUpJContact(c):receipt.airJContact?isStockRukiaPracticeAirJContact(c):receipt.airUContact?isStockRukiaPracticeAirUContact(c):isStockRukiaUpUContact(c))||!(e.symbolId===663&&e.soundId===26||e.symbolId===678&&e.soundId===14))throw Error("Unsigned original directional guard");
        groundFx.mark({source:e.symbolId,owner:"direction-guard",...c.hitCenter,facing:c.effectFacing,age:0,add:true});voices.play(e.soundId);
        if(e.shine)markSourceShine("direction-guard",c.sourceFrame,"#ffffff",e.shine.alpha);
        if(e.shake)groundFx.startShake(e.shake.y,e.freezeMs);
        if(c.breakFx){groundFx.mark({source:679,owner:"direction-guard",...c.hitCenter,facing:c.breakFx.facing,age:0,add:true});voices.play(6);groundFx.startShakeX(6,400);}
      }
      const airUHit=receipt.airUContact?.kind==="hit"?receipt.airUContact:null,groundHit=receipt.groundUContact,upperUHit=receipt.upUContact?.kind==="hit"?receipt.upUContact:null,downHit=receipt.downJContact?.kind==="hit"?receipt.downJContact:null,bishaHit=receipt.shikaiBishaHit??receipt.bishaContact,airHit=receipt.airBishaContact,type5=airUHit??airHit??bishaHit??groundHit??upperUHit??downHit;
      if(type5){
        if(!groundFx||!(airUHit?isStockRukiaPracticeAirUContact(airUHit):airHit?isStockRukiaAirBishaHit(airHit):bishaHit?(receipt.shikaiBishaHit?isStockRukiaShikaiGroundBishaHit(bishaHit):isStockRukiaGroundBishaHit(bishaHit)):groundHit?isStockRukiaGroundUContact(groundHit):upperUHit?isStockRukiaUpUContact(upperUHit):isStockRukiaDownJContact(downHit)))
          throw new Error("Unverified Rukia Type-5 contact");
        const owner=airUHit?"air-u":airHit?"air-bisha":bishaHit?(receipt.shikaiBishaHit?"shikai-bisha":"ground-bisha"):groundHit?"ground-u":upperUHit?"up-u":"down-j";
        const effect=type5.effect;
        groundFx.mark({source:effect.symbolId,owner,...type5.hitCenter,
          rotation:Math.trunc(Math.random()*360),age:0,add:true});
        groundFx.flash(effect.shine.alpha);groundFx.startShake(effect.shake.y,effect.freezeMs);voices.play(effect.soundId);
      }
      if(receipt.throwContact){
        const c=receipt.throwContact;if(!isStockRukiaThrowHit(c)||!throwsMedia)throw Error("Unsigned throw contact");
        const e=c.effect;
        if(c.hitType===11)catchFx.mark({source:e.symbolId,owner:"throw",...c.hitCenter,age:0,add:false});
        else if(c.hitType!==1&&c.hitType!==8){groundFx.mark({source:e.symbolId,owner:"throw",...c.hitCenter,rotation:Math.random()*360,age:0,add:true});
          groundFx.flash(e.shine.alpha);groundFx.startShake(e.shake.y,e.freezeMs);}
        if(c.hitType!==1&&c.hitType!==8)voices.play(e.soundId);
      }
      const catchHit=receipt.downUContact;
      if(catchHit){
        if(!catchFx||!isStockRukiaDownUContact(catchHit)||catchHit.effect.symbolId!==397||catchHit.effect.soundId!==25)
          throw new Error("Unverified Rukia Type-11 catch contact");
        catchFx.mark({source:397,...catchHit.hitCenter,age:0,add:false});voices.play(25);
      }
      const shikaiCatchHit=receipt.shikaiDownUHit;
      if(shikaiCatchHit){
        if(!shikaiCatchPack||!isStockRukiaShikaiDownUContact(shikaiCatchHit)||shikaiCatchHit.effect.symbolId!==397||shikaiCatchHit.effect.soundId!==25)
          throw Error("Unsigned transformed catch impact");
        catchFx.mark({source:397,owner:"shikai-down-u",...shikaiCatchHit.hitCenter,age:0,add:false});voices.play(25);
      }
      const airJHit=receipt.airJContact?.kind==="hit"?receipt.airJContact:null;
      const upHit=airJHit??(receipt.upJContact?.kind==="hit"?receipt.upJContact:null);
      if(upHit){
        if(!upJ||!(airJHit?isStockRukiaPracticeAirJContact(upHit):isStockRukiaUpJContact(upHit))||upHit.effect.symbolId!==690||upHit.effect.soundId!==3)
          throw new Error("Unverified Rukia Type-4 contact");
        groundFx.mark({source:690,owner:airJHit?"air-j":"up-j",...upHit.hitCenter,rotation:Math.trunc(Math.random()*360),age:0,add:true});
        voices.play(3);
      }
      if(steelContact){
        if(!steelFx||steelContact.effect.soundId!==31||steelContact.effect.symbolId!==662)throw Error("Unsigned original steel reaction");
        steelTint=steelContact.superSteel?"super-steel":"steel";
        markSourceShine("steel-hit",steelContact.sourceFrame,"#ffffff",.2);
        if(steelContact.superSteel)markSourceShine("steel-hit",steelContact.sourceFrame,"#ffff00",.3);
      }
      steelFx?.advance({animation:effectAnimation,contact:steelContact});
      if(!hitUpdated)hit.advance({animation:effectAnimation});
      const skillFx=groundFx?.witness();
      const {p1:a,p2:b}=current;
      pending.push(Object.freeze({world,animation,...(receipt.p1.ghostStep?{ghostShadow:ghostShadow.read(),ghostFx:ghostFx?.read()??Object.freeze({available:false})}:{}),...(receipt.kon?{kon:{...receipt.kon,hit:receipt.kon.contact},garra:{...receipt.garra,hit:receipt.garra.contact},fzqi:state.p1Fz}:{}),...(burstPack?{burst:receipt.burst??null,burstContact:receipt.burstContact??null,p1Qi:state.p1Qi,burstWorldRan:receipt.worldRan}:{}),...(fire?{fireStatus:Object.freeze({...fire,tinted:!fire.finished})}:{}),...(firePack?{shikaiBullets:state.shikaiBullets,fireShines:catchShines.filter(e=>e.owner==="shikai-u").map(({frame,color,alpha})=>({frame,color,alpha}))}:{}),...(ice?{iceStatus:Object.freeze({...ice,tinted:!ice.finished})}:{}),...(cameraTween!==null?{skillClock:timing}:{}),freeze:state.freeze,p1Mode:state.p1Mode,p2Mode:state.p2Mode,
        p1:Object.freeze({...(receipt.p1.ghostStep?{ghostStep:receipt.p1.ghostStep,ghostCross:receipt.p1.ghostCross,ghostCanBeHit:receipt.p1.ghostCanBeHit,ghostOverload:receipt.p1.ghostOverload,ghostVy:receipt.p1.ghostVy,ghostDampingY:receipt.p1.ghostDampingY,ghostJumpChild:receipt.p1.ghostJumpChild}:{}),...(wankai?{fighterId:a.fighterId??"rukia",actorSymbol:a.actorSymbol??499,outerFrame:a.actorSymbol===952?3:2,actionState:a.actionState??0,casterOnly:!!a.casterOnly}:{}),x:a.x,y:a.y,facing:a.facing,frame:a.frame,pose:a.pose,phase:a.phase??null,...((current.p1Mode==="shikai-jump"||current.p1Mode==="shikai-air-dash"||current.p1Mode==="jump")?{jumpTimes:a.jumpTimes,bodyWarm:a.bodyWarm,isApplyG:a.isApplyG}:{}),...(a.phase==="air-u"?{isApplyG:a.isApplyG,gravity:a.gravity,dampingX:a.dampingX,dampingY:a.dampingY}:{}),...(current.p1Mode==="shikai-guard"?{bodyWarm:a.bodyWarm,allowBeHit:a.allowBeHit,hitGap:a.hitGap,defenseHold:a.defenseHold}:{}),...((current.p1Mode==="shikai-dash"||current.p1Mode==="shikai-air-dash")?{bodyWarm:a.bodyWarm,allowBeHit:a.allowBeHit,dampingX:a.dampingX,childFrame:a.childFrame}:{}),...((current.p1Mode==="shikai-super-bisha"||current.p1Mode==="super-bisha")?{bodyWarm:a.bodyWarm,steel:!!a.steel,superSteel:!!a.superSteel,allowBeHit:a.allowBeHit,hitGap:a.hitGap,vec2X:a.vec2X,damping2X:a.damping2X}:{}),...(current.p1Mode==="shikai-upper-bisha"?{bodyWarm:a.bodyWarm,steel:!!a.steel,superSteel:!!a.superSteel,allowBeHit:a.allowBeHit,hitGap:a.hitGap,vec2X:a.vec2X,damping2X:a.damping2X}:{}),...(current.p1Mode==="shikai-bisha"?{bodyWarm:a.bodyWarm}:{}),...(current.p1Mode==="shikai-up-j"?{bodyWarm:a.bodyWarm}:{}),...(current.p1Mode==="shikai-up-u"?{bodyWarm:a.bodyWarm,gravity:a.gravity,dampingX:a.dampingX,dampingY:a.dampingY}:{}),...(upJ?{childFrame:a.childFrame??0,vecY:a.vecY??0,inAir:a.inAir===true}:{}),hp:a.hp,...(receipt.kon?{fzqi:state.p1Fz,hitPowerRate:state.p1HitRate,hurtAge:a.hurtAge??null}:{}),vecX:a.vecX??0,energy:a.energy??null,defenseActive:!!a.defenseActive,defenseHiting:!!a.defenseHiting}),
        p2:Object.freeze({x:b.x,y:b.y,facing:b.facing,frame:b.frame,pose:b.pose,hp:b.hp,...(receipt.garra?{fzqi:state.p2Fz}:{}),...((downU||allowJ1Guard)?{defenseActive:b.defenseActive===true,defenseHiting:b.defenseHiting===true,defenseHold:b.defenseHold??0,energy:b.energy??null}:{}),vecX:b.vecX??0,...(groundU?{childFrame:b.childFrame??null,phase:b.phase??null,inAir:b.inAir===true,vecY:b.vecY??0}:{})}),
        held:Object.freeze({...(dash?{l:p1.dash}:{}),...(cinema?{i:p1.super}:{}),left:p1.left,right:p1.right,k:p1.jump,j:p1.attack,s:p1.down,...((upJ||upU)?{w:p1.up}:{}),...((groundU||downU)?{u:p1.skill}:{}),...((downU||allowJ1Guard)?{p2Down:p2.down}:{}),p2J:p2.attack}),events:receipt.events,
        contact:receipt.contact??null,...(gigaiAirU?{airUContact:receipt.airUContact??null,airUFx:skillFx.effects.filter(e=>e.owner==="air-u"),airUFloor:fallFx.witness().effects.filter(e=>e.owner==="air-u"),airUShine:shineOwner==="air-u"?skillShine:0}:{}),...(airJShadow?{airJContact:receipt.airJContact??null,airJShadow:airJShadow.read(),airJFx:skillFx.effects.filter(e=>e.owner==="air-j")}:{}),...(receipt.gigaiGuardContact?{gigaiGuardContact:receipt.gigaiGuardContact}:{}),...(kan?{shikaiSpark:kan.witness({placement:true})}:{}),...(dash?{dashShadow:dashShadow.read(),dashFx:skillFx.effects.filter(e=>e.owner==="dash"),dashCross:a.cross===true,dashOverload:current.p1Overload}:{}),...(throwsMedia?{throwContact:receipt.throwContact??null,throwShadow:throwShadow.read(),
          throwFx:[...catchFx.witness().effects,...skillFx.effects].filter(e=>e.owner==="throw")}:{}),...(superView?{superContact:receipt.superContact??null,superScreen:superView.read(),superSteel:!!a.superSteel,cameraZoom:camera.zoom,cameraScale:camera.scale,superShines:catchShines.filter(x=>x.owner==="super-bisha").map(({frame,color,alpha})=>({frame,color,alpha}))}:{}),...(airBisha?{airBishaContact:airHit??null,airBishaFloor:fallFx.witness().effects}:{}),...(cinema?{bishaContact:bishaHit??null,bishaScreen:cinema.read(),worldRan:receipt.worldRan}:{}),...(allowJ1Guard?{j1GuardContact:receipt.j1GuardContact??null,j2GuardContact:receipt.j2GuardContact??null,j3GuardContact:receipt.j3GuardContact??null,j3GuardFx:skillFx?.effects.filter(e=>e.owner==="j3-guard")??[],j3GuardShake:groundFx?{x:groundFx.shiftX(),y:groundFx.shiftY()}:null}:{}),...(allowJ1GuardBreak?{j1GuardBreakFx:hit.breakWitness(),j1BreakShakeX:hit.shiftX()}:{}),...(training?{restore:receipt.restore}:{}),
        ...(groundU?{groundUContact:groundHit??null,groundUGuardContact:uGuard??null,groundUGuardFx:skillFx.effects.filter(e=>e.owner==="ground-u-guard"),groundImpactFx:skillFx.effects.findLast(e=>e.source===679&&e.owner==="ground-u")??null,
          groundFloorFx:skillFx.effects.filter(e=>e.owner==="ground-u"&&(e.source===543||e.source===261)),groundShine:shineOwner==="ground-u"?skillShine:0}:{}),
        ...(steelFx?{shikaiSteelContact:receipt.shikaiSteelContact??null,gigaiSteelContact:receipt.gigaiSteelContact??null,shikaiSteelFx:steelFx.witness({placement:true}),steelTint,steelShines:catchShines.filter(x=>x.owner==="steel-hit").map(({frame,color,alpha})=>({frame,color,alpha}))}:{}),
        ...(shikaiGuardPack?{shikaiGuardContact:receipt.shikaiGuardContact??null,shikaiGuardFx:hit.witness({placement:true}),shikaiGuardBreak:hit.breakWitness()}:{}),
        ...(shikaiDashPack?{shikaiDashShadow:shikaiDashShadow.read(),shikaiDashFx:skillFx.effects.filter(e=>e.owner==="shikai-dash")}:{}),
        ...(shikaiSuperBishaPack?{shikaiSuperBishaContact:receipt.shikaiSuperBishaHit??null,shikaiSuperMagic:skillFx.effects.filter(e=>e.owner==="shikai-super-bisha")}:{}),
        ...(shikaiUpperBishaPack?{shikaiUpperBishaContact:receipt.shikaiUpperBishaHit??null}:{}),
        ...(shikaiBishaPack?{shikaiBishaContact:receipt.shikaiBishaHit??null}:{}),
        ...(shikaiUpJPack?{shikaiUpJContact:receipt.shikaiUpJHit??null,shikaiUpJHidden:state.p1Mode==="shikai-up-j"&&shikaiUpJPack.hidden(a.frame),shikaiUpJSlow:timing.slowLeft}:{}),
        ...(shikaiDownJPack?{shikaiDownJContact:receipt.shikaiDownJHit??null,shikaiDownJLight:state.p1Mode==="shikai-down-j"?shikaiDownJPack.lightCell(a.frame)?.child??null:null,shikaiDownJImpactFx:skillFx.effects.filter(e=>e.owner==="shikai-down-j")}:{}),
        ...(shikaiUpUPack?{shikaiUpUContact:receipt.shikaiUpUHit??null,shikaiIceShines:catchShines.filter(x=>x.owner==="shikai-ice").map(({frame,color,alpha})=>({frame,color,alpha}))}:{}),
        ...(shikaiCatchPack?{shikaiDownUContact:shikaiCatchHit??null,shikaiDownUImpact:catchFx.witness().effects.find(e=>e.owner==="shikai-down-u")??null,shikaiDownUShadow:shikaiCatchShadow.read(),shikaiDownUShines:catchShines.filter(x=>x.owner==="shikai-down-u").map(({frame,color,alpha})=>({frame,color,alpha}))}:{}),
        ...(downU?{downUContact:catchHit??null,downUImpactFx:catchFx.witness().effects.at(-1)??null,
          downUShines:Object.freeze(catchShines.filter(x=>!x.owner).map(({frame,color,alpha})=>Object.freeze({frame,color,alpha})))}:{}),
        ...(upU?{upUContact:receipt.upUContact??null,upUImpactFx:skillFx.effects.findLast(e=>e.source===679&&e.owner==="up-u")??null,
          upUFloorFx:skillFx.effects.filter(e=>e.owner==="up-u"&&(e.source===543||e.source===261)),
          upUShine:shineOwner==="up-u"?skillShine:0,upUShineColor:shineOwner==="up-u"&&skillShine>0?skillColor:null}:{}),
        ...(upJ?{upJContact:receipt.upJContact??null,directionGuardFx:skillFx.effects.filter(e=>e.owner==="direction-guard"),upJImpactFx:skillFx.effects.findLast(e=>e.source===690)??null,upJImpacts:skillFx.effects.filter(e=>e.source===690),upJShadow:upShadow.read()}:{}),
        ...(downJ?{downJContact:receipt.downJContact??null,downJDashFx:skillFx.effects.find(e=>e.source===386&&e.owner!=="dash")??null,
          downJImpactFx:skillFx.effects.findLast(e=>e.source===679&&e.owner==="down-j")??null}:{}),fx:hit.witness({placement:allowJ1Guard}),...(finisher?{heavyFx:heavy?.read()??null}:{})}));
    },onPaint:paint,onResetInput:input.reset,
  });
  const read=()=>Object.freeze({
    scope:allowGuard?"signed-rukia-naruto-two-seat-guard":"signed-rukia-naruto-two-seat-practice",combatRosterAdmission:false,painted,rows,
    actors:Object.freeze(["rukia","naruto"]),manifests:Object.freeze({stand:stand.manifest,attack:attack.manifest,
      jump:jump.manifest,hurt:rukiaHurt.manifest,...(allowGuard?{guard:guard.manifest}:{})}),
  });
  if(!training)Object.defineProperty(window,"bvnRukiaNarutoPracticeEvidence",{configurable:false,get:read});
  training?.bind({resetInput:input.reset,setPaused:open=>touch.setEnabled(ready&&!open)});
  function sync(){ready=!document.hidden;touch.setEnabled(enabled());if(ready)loop.resume();else loop.pause();}
  controls.querySelector('[data-key="Numpad1"]').hidden=false;controls.hidden=false;if(playerHp)playerHp.hidden=false;
  if(allowGuard){controls.querySelector('[data-key="KeyS"]').hidden=false;if(staminaOutput)staminaOutput.hidden=false;}
  canvas.setAttribute("aria-label","BVN 3.3 露琪亚义骸与鸣人 双席普攻练习");
  document.addEventListener("visibilitychange",sync,{signal:lifecycle.signal});
  function teardown(){
    if(lifecycle.signal.aborted)return;
    lifecycle.abort();ready=false;loop.pause();touch.teardown();input.teardown();voices.destroy();ghostAudio?.destroy();ghostFx?.clear();ghostShadow.clear();burstAudio?.destroy();konVoice?.dispose({preserveTails:false});garraVoice?.dispose({preserveTails:false});dispose();
  }
  window.addEventListener("pagehide",e=>{if(!e.persisted)teardown();},{signal:lifecycle.signal});
  paint();sync();
  return Object.freeze({dispose:teardown,read});
}
