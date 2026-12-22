import {stockGestureCodes,stockKeyEvent} from "./stock-player-key-config.mjs";
import {isStockRukiaUpUContact} from "./stock-rukia-up-u.mjs";
import {isOriginalStockRukiaUpU} from "./original-stock-rukia-up-u.mjs";
import {isStockRukiaUpJContact} from "./stock-rukia-up-j.mjs";
import {isOriginalStockRukiaUpJ} from "./original-stock-rukia-up-j.mjs";
import {createRukiaUpJShadowView} from "./stock-rukia-up-j-shadow-view.mjs";
import {isStockRukiaDownJContact} from "./stock-rukia-down-j.mjs";
import {isOriginalRukiaTrainingDownJ} from "./original-rukia-training-down-j.mjs";
import {createRukiaDownJClock} from "./stock-rukia-down-j-clock.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {isStockRukiaGroundUContact} from "./stock-rukia-ground-u-contact.mjs";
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
  canvas,controls,hpOutput,playerHp,camera,stand,attack,secondJ=null,finisher=null,groundU=null,downJ=null,upJ=null,upU=null,jump,rukiaHurt,cue,effect,jumpFx,dispose,draw,guard=null,guardMedia=null,staminaOutput=null,training=null,getSfxGain,
}){
  if(groundU&&(!training||!isOriginalRukiaTrainingSkill(groundU)))throw new TypeError("Signed training Ground U required");
  if(downJ&&(!groundU||!isOriginalRukiaTrainingDownJ(downJ)))throw new TypeError("Signed training Down+J required");
  if(upJ&&(!downJ||!finisher||!isOriginalStockRukiaUpJ(upJ)))throw new TypeError("Signed training Up+J required");
  if(upU&&(!groundU||!isOriginalStockRukiaUpU(upU)))throw new TypeError("Signed training Up+U required");
  const upShadow=upJ?createRukiaUpJShadowView(upJ):null;
  const allowGuard=!!guard;
  let current=createStockRukiaNarutoPractice({idleChildFrame:stand.initialChildFrame,allowGuard,training:!!training,allowChain:!!(training&&secondJ),allowFinisher:!!(training&&finisher),allowGroundU:!!groundU,allowDownJ:!!downJ,allowUpJ:!!upJ,allowUpU:!!upU});
  let ready=false,pending=[],rows=Object.freeze([]),painted=null,dust=[];
  const lifecycle=new AbortController();
  const enabled=()=>ready&&!training?.paused();
  const touch=bindSampledTouchControls(controls,{enabled,bufferTaps:false});
  const input=bindLocalDuelInput(window,{touch,enabled,p1Skill:!!groundU});
  const voices=createLocalRoundAudio({72:cue,58:effect.audio.swing,3:effect.audio.hit,...jumpFx.audio,...finisher?.cues,...finisher?.heavy.audio,...groundU?.audio,
    ...(downJ?{18:downJ.dash.audio[18],"down-j-152":downJ.actor.audio[152],"down-j-82":downJ.actor.audio[82]}:{}),...(allowGuard?{14:guardMedia.audio.contact}:{})},[72,58,3,7,17,...(allowGuard?[14]:[]),...(finisher?[142,143,9,1]:[]),...(groundU?[77,82,1,6,16,22]:[]),...(downJ?[18,"down-j-152","down-j-82"]:[])],{getSfxGain});
  let heavy=null,skillShine=0,skillColor="#2ab3fb",shineOwner=null;
  const groundFx=groundU?createStockHitEffectTrack(e=>e.source===690?upJ.readImpact(e.age):e.source===386?downJ.dash.read(e.age):e.source===679?groundU.readImpact(e.age):
    groundU.readFloor(e.source===543?"normal-floor":"low-floor",e.age)):null;
  const hit=createFirstJFx({frames:effect.frames,atlas:effect.atlas,hitType:2,
    guardFrames:guardMedia?.layout.contact,guardAtlas:guardMedia?.images.contact,
    play:id=>{if(id==="hit")voices.play(3);else if(id==="contact"&&allowGuard)voices.play(14);}});
  for(let i=0;i<90;i++)camera=stepBattleCamera(camera,current.p1,current.p2);
  const keyUnlock=new Set(stockGestureCodes(["KeyJ","KeyK","KeyS","Numpad1",...(groundU?["KeyU"]:[])]));
  const unlock=e=>{if(e.isTrusted&&(e.type!=="keydown"||keyUnlock.has(stockKeyEvent(e)?.code)))voices.unlock();};
  window.addEventListener("keydown",unlock,{signal:lifecycle.signal});
  controls.addEventListener("pointerdown",unlock,{signal:lifecycle.signal});

  function paint(){
    const {p1:a,p2:b}=current;
    const kind=current.p1Mode==="up-u"?"up-u":current.p1Mode==="platform-fall"&&a.frame!==1?"jump":current.p1Mode==="up-j"?(a.frame>=302&&a.frame<=328?"up-j":a.frame===1?"stand":"jump"):current.p1Mode==="down-j"?"down-j":current.p1Mode==="ground-u"?"ground-u":a.pose==="hurt"?"hurt":current.p1Mode==="guard"?"guard":current.p1Mode==="jump"&&a.frame!==1?"jump":
      current.p1Mode==="j3"?"finish":current.p1Mode==="j2"?"chain":a.pose==="attack"?"attack":a.pose==="walk"?"walk":"stand";
    const pack=kind==="up-u"?upU:kind==="up-j"?upJ.actor:kind==="down-j"?downJ.actor:kind==="ground-u"?groundU.art:kind==="hurt"?rukiaHurt:kind==="guard"?guard:kind==="jump"?jump:kind==="finish"?finisher.finish:kind==="chain"?secondJ:kind==="attack"?attack:stand;
    const slash=kind==="finish"?finisher.slash.find(a.frame):null;
    const cell=kind==="up-j"?pack.find(a.frame,a.childFrame):slash??((kind==="ground-u"||kind==="down-j"||kind==="up-u")?pack.find(a.frame):pack.find(kind,kind==="stand"?a.idleChildFrame??2:a.frame));
    if(!cell)throw new Error("Missing signed two-seat Rukia pose");
    const flying=(current.p2Mode==="ground-u-fly"||current.p2Mode==="up-u-fly")&&b.frame!==1;
    const victimCell=flying?groundU.victimCell(b.frame,b.childFrame??0):null;
    if(flying&&!victimCell)throw new Error("Missing signed ordinary fly frame "+b.frame);
    const heavyScreen=heavy?.read(),groundScreen=groundFx?.witness();
    draw(camera,a,b,cell,slash?.image??pack.image,world=>{
      for(const d of dust){
        const p=groundJumpFxSource[d.key],frame=Math.max(1,d.age);
        if(frame<=p.visible)world.drawImage(jumpFx.images[d.key],(frame-1)*p.w,0,p.w,p.h,d.x+p.x,d.y+p.y,p.w,p.h);
      }
      hit.draw(world);heavy?.draw(world);groundFx?.draw(world);
    },groundFx?{shakeY:(heavyScreen?.shakeY??0)+groundScreen.shakeY,shine:Math.max(heavyScreen?.shine??0,groundScreen.shine),
      skillShine:skillShine/100,skillColor}:heavyScreen,victimCell,upShadow?.draw);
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
      upShadow?.advance(effectAnimation,current.p1);
      const [p1,p2]=input.sample();
      if(effectAnimation)dust=dust.map(d=>({...d,age:d.age+1})).filter(d=>d.age<9);
      if(cameraTween!==null||heavy||current.p2Mode==="ground-u-fly"||current.p2Mode==="up-u-fly"||current.freeze<=1)camera=stepBattleCamera(camera,current.p1,current.p2);
      const {state,receipt}=stepStockRukiaNarutoPractice(current,{p1,p2:{
        attack:p2.attack,left:p2.left,right:p2.right,up:p2.up,down:p2.down,jump:p2.jump,
      }},{animation,speedPlus,camera:{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}});
      if(!isStockRukiaNarutoPracticeReceipt(receipt))throw new Error("Two-seat source receipt required");
      current=state;
      upShadow?.consume(receipt);
      heavy?.advance(effectAnimation);groundFx?.advance(effectAnimation);
      if(skillShine>0){skillShine-=2;if(skillShine<=5)skillShine=0;}
      let hitUpdated=false;
      for(const e of receipt.events){
        if(e.type==="down-j-slow"){
          if(e.frame!==257||e.ratio!==1.5||e.durationMs!==500)throw new Error("Unowned Rukia slowdown");
          skillClock.trigger();
        }
        if(Object.hasOwn(groundJumpFxSource,e.type)){
          const d=groundJumpFxSource[e.type];
          if(d.sound!==e.soundId||d.symbol!==e.effectId)throw new Error("Wrong original jump event");
          const foot=e.seat===2?state.p2:state.p1;
          dust.push({key:e.type,age:0,x:e.x??foot.x,y:e.y??foot.y});voices.play(d.sound);
        }else if(e.type==="down-j-dash"){
          if(!downJ||e.frame!==257||e.chain!=="down-j"||![1,-1].includes(e.facing))throw new Error("Unexpected ground dash cue");
          groundFx.mark({source:386,x:e.x,y:e.y,facing:e.facing,age:0,add:false});voices.play(18);
        }else if(e.type==="down-j-shine"||e.type==="up-u-shine"){
          const upper=e.type==="up-u-shine";
          if(!(upper?upU&&e.frame===445&&e.chain==="up-u":downJ&&e.frame===262&&e.chain==="down-j")||e.color!==0x28e0f8||e.alpha!==.2)
            throw new Error("Unexpected Rukia cyan skill shine");
          shineOwner=e.chain;skillColor="#28e0f8";skillShine=16;
        }else if(e.type==="hurt-voice"){
          if(!isStockRukiaDownJContact(receipt.downJContact)||e.soundId!==1||e.probability!==.5)
            throw new Error("Unexpected living Down+J hurt cue");
          if(!voices.isPlaying(1)&&Math.random()<=e.probability)voices.play(1);
        }else if(e.type==="ground-u-shine"){
          if(!groundU||e.color!==0x2ab3fb||e.alpha!==.2)throw new Error("Unexpected Rukia ground U shine");
          shineOwner="ground-u";skillColor="#2ab3fb";skillShine=16;
        }else if(e.type==="hurt-fly-voice"){
          const ownedFly=e.chain==="up-u"?isStockRukiaUpUContact(receipt.upUContact):isStockRukiaGroundUContact(receipt.groundUContact);
          if(!ownedFly||e.soundId!==1||e.probability!==1)throw new Error("Unexpected ordinary fly voice");
          if(!voices.isPlaying(1)&&Math.random()<e.probability)voices.play(1);
        }else if(e.type==="normal-floor"||e.type==="low-floor"){
          const normal=e.type==="normal-floor",cue=e.effects[0];
          if(!groundFx||e.seat!==2||!(e.chain==="ground-u"||e.chain==="up-u"&&upU)||cue?.symbol!==(normal?543:261)||cue.soundId!==(normal?16:22))throw new Error("Unexpected ordinary floor effect");
          groundFx.mark({source:cue.symbol,owner:e.chain,x:e.x,y:e.y,age:0,add:false});groundFx.startShake(e.shakeY,500);voices.play(cue.soundId);
        }else if(e.type==="swing"){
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
        }else if(e.type==="contact"||e.type==="block"){
          if(hitUpdated)throw new Error("Unadmitted simultaneous contacts");
          if(receipt.groundUContact||receipt.upUContact||receipt.downJContact||receipt.upJContact)hit.advance({animation:effectAnimation});
          else if(receipt.heavyContact){
            heavy=createStockRukiaHeavyHitFx(finisher.heavy,voices.play);
            if(!heavy.begin(receipt.heavyContact))throw new Error("Unverified Rukia J3 contact");
            hit.advance({animation:effectAnimation});
          }else hit.advance({animation:effectAnimation,contact:{...(e.contact??receipt.contact??e),hitType:2}});
          hitUpdated=true;
        }
      }
      // Source victim voice is dispatched before the randomized Type-5 spark.
      const groundHit=receipt.groundUContact,upperUHit=receipt.upUContact,downHit=receipt.downJContact,type5=groundHit??upperUHit??downHit;
      if(type5){
        if(!groundFx||!(groundHit?isStockRukiaGroundUContact(groundHit):upperUHit?isStockRukiaUpUContact(upperUHit):isStockRukiaDownJContact(downHit)))
          throw new Error("Unverified Rukia Type-5 contact");
        const owner=groundHit?"ground-u":upperUHit?"up-u":"down-j";
        const effect=type5.effect;
        groundFx.mark({source:effect.symbolId,owner,...type5.hitCenter,
          rotation:Math.trunc(Math.random()*360),age:0,add:true});
        groundFx.flash(effect.shine.alpha);groundFx.startShake(effect.shake.y,effect.freezeMs);voices.play(effect.soundId);
      }
      const upHit=receipt.upJContact;
      if(upHit){
        if(!upJ||!isStockRukiaUpJContact(upHit)||upHit.effect.symbolId!==690||upHit.effect.soundId!==3)
          throw new Error("Unverified Rukia Type-4 contact");
        groundFx.mark({source:690,...upHit.hitCenter,rotation:Math.trunc(Math.random()*360),age:0,add:true});
        voices.play(3);
      }
      if(!hitUpdated)hit.advance({animation:effectAnimation});
      const skillFx=groundFx?.witness();
      const {p1:a,p2:b}=current;
      pending.push(Object.freeze({world,animation,...(cameraTween!==null?{skillClock:timing}:{}),freeze:state.freeze,p1Mode:state.p1Mode,p2Mode:state.p2Mode,
        p1:Object.freeze({x:a.x,y:a.y,facing:a.facing,frame:a.frame,pose:a.pose,phase:a.phase??null,...(upJ?{childFrame:a.childFrame??0,vecY:a.vecY??0,inAir:a.inAir===true}:{}),hp:a.hp,vecX:a.vecX??0,energy:a.energy??null,defenseActive:!!a.defenseActive,defenseHiting:!!a.defenseHiting}),
        p2:Object.freeze({x:b.x,y:b.y,facing:b.facing,frame:b.frame,pose:b.pose,hp:b.hp,vecX:b.vecX??0,...(groundU?{childFrame:b.childFrame??null,phase:b.phase??null,inAir:b.inAir===true,vecY:b.vecY??0}:{})}),
        held:Object.freeze({left:p1.left,right:p1.right,k:p1.jump,j:p1.attack,s:p1.down,...((upJ||upU)?{w:p1.up}:{}),...(groundU?{u:p1.skill}:{}),p2J:p2.attack}),events:receipt.events,
        contact:receipt.contact??null,...(training?{restore:receipt.restore}:{}),
        ...(groundU?{groundUContact:groundHit??null,groundImpactFx:skillFx.effects.findLast(e=>e.source===679&&e.owner==="ground-u")??null,
          groundFloorFx:skillFx.effects.filter(e=>e.owner==="ground-u"&&(e.source===543||e.source===261)),groundShine:shineOwner==="ground-u"?skillShine:0}:{}),
        ...(upU?{upUContact:upperUHit??null,upUImpactFx:skillFx.effects.findLast(e=>e.source===679&&e.owner==="up-u")??null,
          upUFloorFx:skillFx.effects.filter(e=>e.owner==="up-u"&&(e.source===543||e.source===261)),
          upUShine:shineOwner==="up-u"?skillShine:0,upUShineColor:shineOwner==="up-u"&&skillShine>0?skillColor:null}:{}),
        ...(upJ?{upJContact:upHit??null,upJImpactFx:skillFx.effects.findLast(e=>e.source===690)??null,upJImpacts:skillFx.effects.filter(e=>e.source===690),upJShadow:upShadow.read()}:{}),
        ...(downJ?{downJContact:downHit??null,downJDashFx:skillFx.effects.find(e=>e.source===386)??null,
          downJImpactFx:skillFx.effects.findLast(e=>e.source===679&&e.owner==="down-j")??null}:{}),fx:hit.witness(),...(finisher?{heavyFx:heavy?.read()??null}:{})}));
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
    lifecycle.abort();ready=false;loop.pause();touch.teardown();input.teardown();voices.destroy();dispose();
  }
  window.addEventListener("pagehide",e=>{if(!e.persisted)teardown();},{signal:lifecycle.signal});
  paint();sync();
  return Object.freeze({dispose:teardown,read});
}
