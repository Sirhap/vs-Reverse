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
  canvas,controls,hpOutput,playerHp,camera,stand,attack,secondJ=null,finisher=null,jump,rukiaHurt,cue,effect,jumpFx,dispose,draw,guard=null,guardMedia=null,staminaOutput=null,training=null,getSfxGain,
}){
  const allowGuard=!!guard;
  let current=createStockRukiaNarutoPractice({idleChildFrame:stand.initialChildFrame,allowGuard,training:!!training,allowChain:!!(training&&secondJ),allowFinisher:!!(training&&finisher)});
  let ready=false,pending=[],rows=Object.freeze([]),painted=null,dust=[];
  const lifecycle=new AbortController();
  const enabled=()=>ready&&!training?.paused();
  const touch=bindSampledTouchControls(controls,{enabled,bufferTaps:false});
  const input=bindLocalDuelInput(window,{touch,enabled});
  const voices=createLocalRoundAudio({72:cue,58:effect.audio.swing,3:effect.audio.hit,...jumpFx.audio,...finisher?.cues,...finisher?.heavy.audio,...(allowGuard?{14:guardMedia.audio.contact}:{})},[72,58,3,7,17,...(allowGuard?[14]:[]),...(finisher?[142,143,9,1]:[])],{getSfxGain});
  let heavy=null;
  const hit=createFirstJFx({frames:effect.frames,atlas:effect.atlas,hitType:2,
    guardFrames:guardMedia?.layout.contact,guardAtlas:guardMedia?.images.contact,
    play:id=>{if(id==="hit")voices.play(3);else if(id==="contact"&&allowGuard)voices.play(14);}});
  for(let i=0;i<90;i++)camera=stepBattleCamera(camera,current.p1,current.p2);
  const keyUnlock=new Set(["KeyJ","KeyK","KeyS","Numpad1"]);
  const unlock=e=>{if(e.isTrusted&&(e.type!=="keydown"||keyUnlock.has(e.code)))voices.unlock();};
  window.addEventListener("keydown",unlock,{signal:lifecycle.signal});
  controls.addEventListener("pointerdown",unlock,{signal:lifecycle.signal});

  function paint(){
    const {p1:a,p2:b}=current;
    const kind=a.pose==="hurt"?"hurt":current.p1Mode==="guard"?"guard":current.p1Mode==="jump"&&a.frame!==1?"jump":
      current.p1Mode==="j3"?"finish":current.p1Mode==="j2"?"chain":a.pose==="attack"?"attack":a.pose==="walk"?"walk":"stand";
    const pack=kind==="hurt"?rukiaHurt:kind==="guard"?guard:kind==="jump"?jump:kind==="finish"?finisher.finish:kind==="chain"?secondJ:kind==="attack"?attack:stand;
    const slash=kind==="finish"?finisher.slash.find(a.frame):null;
    const cell=slash??pack.find(kind,kind==="stand"?a.idleChildFrame??2:a.frame);
    if(!cell)throw new Error("Missing signed two-seat Rukia pose");
    draw(camera,a,b,cell,slash?.image??pack.image,world=>{
      for(const d of dust){
        const p=groundJumpFxSource[d.key],frame=Math.max(1,d.age);
        if(frame<=p.visible)world.drawImage(jumpFx.images[d.key],(frame-1)*p.w,0,p.w,p.h,d.x+p.x,d.y+p.y,p.w,p.h);
      }
      hit.draw(world);heavy?.draw(world);
    },heavy?.read());
    if(hpOutput)hpOutput.value=String(b.hp);if(playerHp)playerHp.value=String(a.hp);if(staminaOutput)staminaOutput.value=String(a.energy);
    painted=Object.freeze({rukiaFrame:a.frame,narutoFrame:b.frame,rukiaX:a.x,narutoX:b.x,rukiaHp:a.hp,narutoHp:b.hp,stamina:a.energy??null});
    if(pending.length){rows=Object.freeze([...rows,...pending].slice(-700));pending=[];}
  }
  const loop=createNativeLoop({
    onWorldStep({world,animation}){
      if(training&&!training.beforeWorld(current,animation))return;
      const [p1,p2]=input.sample();
      if(animation)dust=dust.map(d=>({...d,age:d.age+1})).filter(d=>d.age<9);
      if(heavy||current.freeze<=1)camera=stepBattleCamera(camera,current.p1,current.p2);
      const {state,receipt}=stepStockRukiaNarutoPractice(current,{p1,p2:{
        attack:p2.attack,left:p2.left,right:p2.right,up:p2.up,down:p2.down,jump:p2.jump,
      }},{animation,camera:{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}});
      if(!isStockRukiaNarutoPracticeReceipt(receipt))throw new Error("Two-seat source receipt required");
      current=state;
      heavy?.advance(animation);
      let hitUpdated=false;
      for(const e of receipt.events){
        if(Object.hasOwn(groundJumpFxSource,e.type)){
          const d=groundJumpFxSource[e.type];
          if(d.sound!==e.soundId||d.symbol!==e.effectId)throw new Error("Wrong original jump event");
          dust.push({key:e.type,age:0,x:state.p1.x,y:state.p1.y});voices.play(d.sound);
        }else if(e.type==="swing"){
          if(![58,72].includes(e.soundId)&&!(finisher&&e.chain==="j3"&&[142,143].includes(e.soundId)))throw new Error("Wrong original two-seat swing cue");
          voices.play(e.soundId);
        }else if(e.type==="contact"||e.type==="block"){
          if(hitUpdated)throw new Error("Unadmitted simultaneous contacts");
          if(receipt.heavyContact){
            heavy=createStockRukiaHeavyHitFx(finisher.heavy,voices.play);
            if(!heavy.begin(receipt.heavyContact))throw new Error("Unverified Rukia J3 contact");
            hit.advance({animation});
          }else hit.advance({animation,contact:{...(e.contact??receipt.contact??e),hitType:2}});
          hitUpdated=true;
        }
      }
      if(!hitUpdated)hit.advance({animation});
      const {p1:a,p2:b}=current;
      pending.push(Object.freeze({world,animation,freeze:state.freeze,p1Mode:state.p1Mode,p2Mode:state.p2Mode,
        p1:Object.freeze({x:a.x,y:a.y,facing:a.facing,frame:a.frame,pose:a.pose,phase:a.phase??null,hp:a.hp,vecX:a.vecX??0,energy:a.energy??null,defenseActive:!!a.defenseActive,defenseHiting:!!a.defenseHiting}),
        p2:Object.freeze({x:b.x,y:b.y,facing:b.facing,frame:b.frame,pose:b.pose,hp:b.hp,vecX:b.vecX??0}),
        held:Object.freeze({left:p1.left,right:p1.right,k:p1.jump,j:p1.attack,s:p1.down,p2J:p2.attack}),events:receipt.events,
        contact:receipt.contact??null,...(training?{restore:receipt.restore}:{}),fx:hit.witness(),...(finisher?{heavyFx:heavy?.read()??null}:{})}));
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
  if(allowGuard){controls.querySelector('[data-key="KeyS"]').hidden=false;staminaOutput.hidden=false;}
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
