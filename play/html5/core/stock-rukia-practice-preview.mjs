// Native, private practice only: one continuous actor, scene, input owner
// and history. Keeps the signed Rukia roster gate independent.
import {stepBattleCamera} from "./game-camera.mjs";
import {createStockPracticePauseState,stepStockPracticePauseState} from "./stock-practice-pause-state.mjs";
import {createNativeLoop} from "./native-loop.mjs";
import {bindSampledTouchControls} from "./touch-controls.mjs";
import {bindLocalDuelInput} from "./local-duel-input.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {createFirstJFx} from "./first-j-fx-playback.mjs";
import {groundJumpFxSource} from "./original-stock-ground-jump-fx.mjs";
import {createStockRukiaAirJShadowClock,advanceStockRukiaAirJShadowClock,beginStockRukiaAirJShadow,
  stopStockRukiaAirJShadow,readStockRukiaAirJShadow} from "./stock-rukia-air-j-shadow.mjs";
import {XIANSHI_STAGE,constrainStagePosition} from "./xianshi-stage.mjs";
import {createStockRukiaPractice,stepStockRukiaPractice,isStockRukiaPracticeReceipt} from "./stock-rukia-practice.mjs";

export function startRukiaPracticePreview({canvas,controls,hpOutput,camera,stand,attack,jump,cue,effect,jumpFx,dispose,draw,chain=null,airU=null,airJ=null,airLinks=false,groundU=null,practiceHud=null,practicePause=null}){
  const stage=XIANSHI_STAGE;
  let current=createStockRukiaPractice({idleChildFrame:stand.initialChildFrame,allowHeldCombo:!!chain,allowAirU:!!airU,allowAirUContact:!!airU?.near,allowAirJ:!!airJ,allowAirJContact:!!airJ?.near,allowAirLinks:airLinks===true,allowGroundU:!!groundU});
  let ready=false,rows=Object.freeze([]),pending=[],painted=null,dust=[],airShine=0,groundShine=0,airWhite=0;
  let hudState=practiceHud?.create(),hudEvidence=null;
  let pauseState=practicePause?createStockPracticePauseState({allowReturnTitle:!!practicePause?.confirm}):null,pauseDrawn=null,confirmDrawn=null,practiceWorld=0,queuedPointer=null,toggle=false,ended=false;
  let pauseEvents=Object.freeze([]);
  const menuKeys=new Set(),selectCodes=["KeyJ","KeyK","KeyL","KeyU","KeyI","KeyO"];
  const touchMode=Number(navigator.maxTouchPoints)>0;
  const pauseToggle=practicePause?controls.querySelector("[data-practice-pause-toggle]"):null;
  let airJShadowClock=airJ?createStockRukiaAirJShadowClock():null;
  let airJSparks=[],type5=[],floor=[],airShake=0,shakeLeft=0,shakeTick=0,shakeSign=1;
  function startShake(value){shakeLeft=value;shakeTick=0;shakeSign=1;}
  function drawAirFx(ctx,row,x,y,rotation=0){
    if(!row?.cell)return;
    const c=row.cell;
    ctx.save();try{
      ctx.translate(x,y);if(rotation)ctx.rotate(rotation*Math.PI/180);
      ctx.imageSmoothingEnabled=false;
      ctx.globalCompositeOperation=row.blendMode==="add"?"lighter":row.blendMode==="lighten"?"lighten":"source-over";
      ctx.drawImage(row.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width??c.sw,c.height??c.sh);
    }finally{ctx.restore();}
  }
  const lifecycle=new AbortController();
  const touch=bindSampledTouchControls(controls,{enabled:()=>ready&&!pauseState?.visible,bufferTaps:false});
  const keys=bindLocalDuelInput(window,{touch,enabled:()=>ready&&!pauseState?.visible,allowP2:false,p1Skill:!!airU});
  const voices=createLocalRoundAudio({72:cue,3:effect.audio.hit,...jumpFx.audio,...chain?.cues,...chain?.heavy.audio,...airU?.audioPack.audio,...airU?.near?.audio,...groundU?.floorAudio.audio,...practicePause?.audioPack.audio,...(groundU?{"ground-u-77":groundU.audioPack.audio[77],"ground-u-82":groundU.audioPack.audio[82]}:{}),...(airJ?{"air-j-71":airJ.audioPack.audio[71],"air-j-72":airJ.audioPack.audio[72]}:{})},
    [...(chain?[72,3,7,17,142,143,9,1]:[72,3,7,17]),...(airU?[77,82]:[]),...(airU?.near?[1,6,19]:[]),...(airJ?["air-j-71","air-j-72"]:[]),...(groundU?["ground-u-77","ground-u-82",16,22]:[]),...(practicePause?[223,224]:[])]);
  const makeHit=()=>createFirstJFx({frames:effect.frames,atlas:effect.atlas,play:id=>voices.play(id==="hit"?3:72),hitType:2});
  const hit=makeHit();
  let chainHits=[],heavy=null;
  for(let i=0;i<90;i++)camera=stepBattleCamera(camera,current.actor,current.target);
  const unlock=e=>{if(e.isTrusted&&(e.type!=="keydown"||(["KeyJ","KeyK"].includes(e.code)||airU&&e.code==="KeyU")))voices.unlock();};
  window.addEventListener("keydown",unlock,{signal:lifecycle.signal});
  controls.addEventListener("pointerdown",unlock,{signal:lifecycle.signal});
  if(practicePause){
    const signal=lifecycle.signal;
    pauseToggle.hidden=false;
    canvas.dataset.practicePause="";
    function menuDown(e){
      if(!e.isTrusted||!ready||e.ctrlKey||e.metaKey||e.altKey)return;
      if(e.code!=="Escape"&&!(pauseState.visible&&["KeyW","KeyS","KeyA","KeyD",...selectCodes].includes(e.code)))return;
      if(!e.repeat)menuKeys.add(e.code);
      e.preventDefault();e.stopImmediatePropagation();
      voices.unlock();
    }
    function menuUp(e){if(menuKeys.delete(e.code)){e.preventDefault();e.stopImmediatePropagation();}}
    window.addEventListener("keydown",menuDown,{signal,capture:true});
    window.addEventListener("keyup",menuUp,{signal,capture:true});
    window.addEventListener("blur",()=>{menuKeys.clear();queuedPointer=null;toggle=false;},{signal});
    pauseToggle.addEventListener("click",e=>{if(ready&&e.isTrusted){toggle=true;voices.unlock();}},{signal});
    const pointRow=e=>{
      if(!e.isTrusted||!pauseState.visible)return null;
      const overlay=pauseState.titleConfirmVisible?confirmDrawn:pauseDrawn;
      if(!overlay)return null;
      const box=canvas.getBoundingClientRect();
      const x=(e.clientX-box.x)*800/box.width,y=(e.clientY-box.y)*600/box.height;
      return overlay.rows.find(row=>row.enabled!==false&&x>=row.x&&x<row.x+row.width&&y>=row.y&&y<row.y+row.height)??null;
    };
    canvas.addEventListener("pointermove",e=>{
      if(e.pointerType==="mouse"&&!queuedPointer){
        const row=pointRow(e);if(row)queuedPointer={type:"hover",row:row.index};
      }
    },{signal});
    canvas.addEventListener("pointerup",e=>{
      const row=pointRow(e);
      if(row){queuedPointer={type:e.pointerType==="touch"?"touch":"click",row:row.index};voices.unlock();}
    },{signal});
  }

  const floorFrame=(key,age)=>key==="normal-floor"||key==="low-floor"?
    groundU.readFloor(key,age):airU.near.readFloor(key,age);
  const witness=spark=>spark?{source:679,frame:airU.near.readImpact(spark.age)?.frame??null}:null;
  function paint(){
    const a=current.actor,b=current.target;
    const kind=current.mode==="ground-u"?"ground-u":current.mode==="air-j"&&a.phase==="air-j"?"air-j":
      current.mode==="air-u"&&a.phase==="air-u"?"air-u":
      ["jump","air-u","air-j"].includes(current.mode)&&a.frame!==1?"jump":current.mode==="j3"?"finish":
      current.mode==="j2"?"chain":current.mode==="j1"&&a.frame!==1?"attack":a.pose==="walk"?"walk":"stand";
    const art=kind==="ground-u"?groundU.art:kind==="air-j"?airJ.art:kind==="air-u"?airU.art:kind==="finish"?chain.finish:kind==="chain"?chain.second:kind==="jump"?jump:kind==="attack"?attack:stand;
    const slash=kind==="finish"?chain.slash.find(a.frame):null;
    const row=slash??(kind==="air-j"?art.find(a.frame,a.childFrame??0):kind==="air-u"||kind==="ground-u"?art.find(a.frame):art.find(kind,kind==="stand"?a.idleChildFrame??2:a.frame));
    if(!row)throw new Error("Missing signed Rukia practice pose");
    draw(camera,a,b,row,slash?.image??art.image,world=>{
      for(const d of dust){
        const p=groundJumpFxSource[d.key],f=Math.max(1,d.age);
        if(f<=p.visible)world.drawImage(jumpFx.images[d.key],(f-1)*p.w,0,p.w,p.h,d.x+p.x,d.y+p.y,p.w,p.h);
      }
      if(chain){for(const f of chainHits)f.draw(world);heavy?.draw(world);}else hit.draw(world);
      for(const spark of airJSparks){
        const c=airJ.near.effect.frames[Math.max(0,spark.age-1)];
        world.save();try{
          world.globalCompositeOperation="lighter";world.imageSmoothingEnabled=false;
          world.translate(spark.x,spark.y);world.rotate(spark.rotation*Math.PI/180);
          world.drawImage(airJ.near.effect.image,c.sx,c.sy,c.width,c.height,c.x,c.y,c.width,c.height);
        }finally{world.restore();}
      }
      for(const spark of type5)drawAirFx(world,airU.near.readImpact(spark.age),spark.x,spark.y,spark.rotation);
      for(const fx of floor)drawAirFx(world,floorFrame(fx.key,fx.age),fx.x,fx.y);
    },heavy?.read()??(airU?.near?{shakeY:airShake,shine:airWhite/100}:null),airShine/100,airJ?world=>{
      for(const stamp of readStockRukiaAirJShadow(airJShadowClock).paintOrder){
        const c=airJ.shadow.find(stamp.sourceFrame,stamp.childFrame);
        if(!c)throw new Error("Missing signed continuous Air J shadow");
        world.save();try{
          world.globalAlpha=stamp.alpha;world.globalCompositeOperation="source-over";world.imageSmoothingEnabled=false;
          world.translate(stamp.x,stamp.y);world.scale(stamp.facing,1);
          world.drawImage(airJ.shadow.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);
        }finally{world.restore();}
      }
    }:null,groundShine/100,practiceHud?ctx=>{hudEvidence=practiceHud.paint(ctx,hudState);}:null,
    practicePause?ctx=>{pauseDrawn=practicePause.paint(ctx,{pack:practicePause.pack,moveListPack:practicePause.moveList,state:pauseState,touch:touchMode});}:null,
    practicePause?.confirm?ctx=>{
      confirmDrawn=practicePause.confirm.paint(ctx,{pausePack:practicePause.pack,titleConfirmPack:practicePause.confirm.pack,state:pauseState,touch:touchMode});
    }:null);
    hpOutput.value=String(b.hp);
    painted=Object.freeze({frame:a.frame,targetFrame:b.frame,x:a.x,y:a.y,facing:a.facing,hp:b.hp,kind,slashComposite:!!slash,...(airU?{qi:current.qi,targetQi:current.targetQi,airShine:airShine/100}:{})});
    if(pending.length){rows=Object.freeze([...rows,...pending].slice(-500));pending=[];}
  }
  const loop=createNativeLoop({
    onWorldStep({world:wall,animation:wallAnimation}){
      let world=wall,animation=wallAnimation;
      if(practicePause){
        const menu=stepStockPracticePauseState(pauseState,{
          back:menuKeys.has("Escape")||toggle,up:menuKeys.has("KeyW"),down:menuKeys.has("KeyS"),
          left:menuKeys.has("KeyA"),right:menuKeys.has("KeyD"),
          select:selectCodes.some(key=>menuKeys.has(key)),pointer:queuedPointer,
        },{active:current.freeze===0,animation:wallAnimation,nowMs:performance.now()});
        pauseState=menu.state;queuedPointer=null;toggle=false;
        if(menu.receipt.events.length){
          for(const event of menu.receipt.events)if(event.soundId)voices.play(event.soundId);
          pauseEvents=Object.freeze([...pauseEvents,...menu.receipt.events.map(event=>Object.freeze({...event,wall}))].slice(-64));
        }
        if(menu.receipt.opened||menu.receipt.resumed){
          keys.reset();touch.setEnabled(ready&&!pauseState.visible);
          controls.toggleAttribute("data-practice-paused",pauseState.visible);
          pauseToggle.setAttribute("aria-label",pauseState.visible?"继续练习":"暂停练习");
          pauseToggle.textContent=pauseState.visible?"继续":"暂停";
        }
        if(menu.receipt.returnTitle&&practicePause.confirm&&!ended){
          ended=true;ready=false;loop.pause();touch.teardown();keys.teardown();lifecycle.abort();
          controls.hidden=true;controls.removeAttribute("data-practice-paused");
          delete controls.dataset.practiceHud;delete canvas.dataset.practicePause;
          pauseToggle.hidden=true;pauseDrawn=null;confirmDrawn=null;
          voices.retire();dispose();practicePause.confirm.returnToTitle(touchMode);return;
        }
        if(menu.receipt.blockWorld)return;
        world=++practiceWorld;animation=world%2===0;
      }
      const held=keys.sample()[0];
      if(practiceHud)hudState=practiceHud.step(hudState,{
        p1:{hp:1000,qi:current.qi,actionState:current.actor.actionState??0},
        p2:{hp:current.target.hp,qi:current.targetQi,actionState:current.target.actionState??0},
      });
      if(airJ)airJShadowClock=advanceStockRukiaAirJShadowClock(airJShadowClock,{captureFrame:current.actor}).state;
      const hadTeal=airShine>0;
      if(airShine>0){airShine-=2;if(airShine<=5)airShine=0;}
      const hadGround=groundShine>0;
      if(groundShine>0){groundShine-=2;if(groundShine<=5)groundShine=0;}
      if(airWhite>0&&(!hadTeal||airShine>0)&&(!hadGround||groundShine>0)){airWhite-=2;if(airWhite<=5)airWhite=0;}
      if(animation){
        dust=dust.map(x=>({...x,age:x.age+1})).filter(x=>x.age<9);
        airJSparks=airJSparks.map(e=>({...e,age:e.age+1})).filter(e=>e.age<=10);
        type5=type5.map(e=>({...e,age:e.age+1})).filter(e=>e.age<16);
        floor=floor.map(e=>({...e,age:e.age+1})).filter(e=>floorFrame(e.key,e.age));
        airShake=shakeLeft*shakeSign;
        if(shakeLeft&&shakeTick++%2===0)shakeLeft=Math.max(0,shakeLeft-1);
        shakeSign=-shakeSign;
      }
      if(heavy||airU?.near||airJ?.near||current.freeze<=1)camera=stepBattleCamera(camera,current.actor,current.target);
      const cameraBounds={zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect};
      const step=stepStockRukiaPractice(current,held,{
        animation,camera:cameraBounds,constrainedX:constrainStagePosition(stage,{...current.actor,isFighter:true},cameraBounds).x,
        targetConstrainedX:constrainStagePosition(stage,{...current.target,isFighter:true},cameraBounds).x,
      });
      if(!isStockRukiaPracticeReceipt(step.receipt))throw new Error("Owned Rukia practice receipt required");
      current=step.state;
      let swing=false, contact=null;
      heavy?.advance(animation);
      if(chain){
        for(const f of chainHits)f.advance({animation});
        chainHits=chainHits.filter(f=>f.witness());
      }
      for(const event of step.receipt.events){
        if(Object.hasOwn(groundJumpFxSource,event.type)){
          const p=groundJumpFxSource[event.type];
          if(event.soundId!==p.sound||event.effectId!==p.symbol)throw new Error("Wrong original jump marker");
          dust.push({key:event.type,x:current.actor.x,y:current.actor.y,age:0});voices.play(p.sound);
        }
        if(event.type==="swing"){
          const airMotion=step.receipt.airJMotion;
          if(airJ&&airMotion&&[71,72].includes(event.soundId)){
            if(event.frame===87&&event.soundId===71)airJShadowClock=beginStockRukiaAirJShadow(airJShadowClock,airMotion);
            voices.play("air-j-"+event.soundId);
          }else if(groundU&&step.receipt.groundUMotion&&[77,82].includes(event.soundId)){
            voices.play("ground-u-"+event.soundId);
          }else if(chain||airU&&[77,82].includes(event.soundId))voices.play(event.soundId);
          else swing=true;
        }
        if(airJ&&event.type==="land"&&step.receipt.airJMotion)
          airJShadowClock=stopStockRukiaAirJShadow(airJShadowClock,step.receipt.airJMotion);
        if(event.type==="air-u-shine"){
          if(!airU||event.color!==0x28e0f8||event.alpha!==.2)throw new Error("Wrong original practice Air U shine");
          airShine=16;
        }
        if(event.type==="ground-u-shine"){
          if(!groundU||event.color!==0x2ab3fb||event.alpha!==.2)throw new Error("Wrong original practice ground U shine");
          groundShine=16;
        }
        if(event.type==="contact")contact=event.contact??event;
      }
      if(chain){
        if(step.receipt.heavyContact){
          heavy=chain.createHeavy(chain.heavy,voices.play);
          if(!heavy.begin(step.receipt.heavyContact))throw new Error("Unverified live heavy receipt");
        }else if(contact){
          const f=makeHit();f.advance({animation:false,contact:{...contact,hitType:2}});chainHits.push(f);
        }
      }else hit.advance({animation,swing,contact:contact?{...contact,hitType:2}:null});
      for(const e of step.receipt.victimEvents??[]){
        if(e.type==="hurt-fly-voice"){
          if(!voices.isPlaying(e.soundId)&&Math.random()<e.probability)voices.play(e.soundId);
        }else if(e.type==="heavy-floor"){
          if(e.effects[0]?.symbol!==280||e.effects[1]?.symbol!==246)throw new Error("Wrong original practice heavy floor media");
          const f={x:e.x,y:e.y,age:0};
          floor.push({...f,key:"heavy-floor"},{...f,key:"floor-smoke"});
          voices.play(e.effects[0].soundId);startShake(e.shakeY);
        }else if(e.type==="normal-floor"||e.type==="low-floor"){
          const normal=e.type==="normal-floor";
          if(!groundU||e.effects[0]?.symbol!==(normal?543:261))throw new Error("Wrong original ground U floor media");
          floor.push({x:e.x,y:e.y,age:0,key:e.type});
          voices.play(e.effects[0].soundId);startShake(e.shakeY);
        }
      }
      const airJHit=step.receipt.airJContact;
      if(airJHit){
        if(!airJ?.near?.isContact(airJHit))throw new Error("Unowned continuous Air J contact");
        airJSparks.push({age:0,x:airJHit.hitCenter.x,y:airJHit.hitCenter.y,rotation:Math.trunc(Math.random()*360)});
        voices.play(3);
      }
      const airHit=step.receipt.airUContact;
      const groundHit=step.receipt.groundUContact;
      for(const [hit,owner,kind] of [[airHit,airU?.near,"air"],[groundHit,groundU,"ground"]]){
        if(!hit)continue;
        if(!owner?.isContact(hit))throw new Error("Unowned continuous type-5 contact");
        const e=hit.effect??null;
        const center=hit.hitCenter;
        type5.push({kind,age:0,x:center.x,y:center.y,rotation:Math.random()*360});
        airWhite=20;startShake(6);voices.play(e?.soundId??6);
      }
      const {actor:a,target:b}=current;
      pending.push(Object.freeze({world,animation,y:a.y,x:a.x,facing:a.facing,frame:a.frame,
        phase:a.phase??a.pose,mode:current.mode,vecX:a.vecX,vecY:a.vecY??0,freeze:current.freeze,
        hp:b.hp,targetX:b.x,targetFrame:b.frame,held:{left:!!held.left,right:!!held.right,k:!!held.jump,j:!!held.attack,...(airU?{u:!!held.skill}:{})},
        ...(airU?{qi:current.qi,targetQi:current.targetQi,airShine:airShine/100}:{}),
        ...(airJ?{childFrame:a.childFrame??null,airJMotion:step.receipt.airJMotion??null,
          airJShadow:readStockRukiaAirJShadow(airJShadowClock)}:{}),
        ...(airJ?.near?{airJContact:airJHit??null,airJRange:step.receipt.airJRange,victimEvents:step.receipt.victimEvents,
          targetPhase:step.receipt.targetPhase,targetActionState:b.actionState,targetY:b.y,
          airJImpactFx:airJSparks.length?{source:690,frame:Math.max(1,airJSparks.at(-1).age)}:null}:{}),
        ...(airU?.near?{airUContact:airHit??null,victimEvents:step.receipt.victimEvents,targetPhase:step.receipt.targetPhase,
          airURange:step.receipt.airURange,
          airImpactFx:witness(type5.findLast(e=>e.kind==="air")),
          airFloorFx:floor.some(f=>f.key==="heavy-floor"||f.key==="floor-smoke")?
            floor.filter(f=>f.key==="heavy-floor"||f.key==="floor-smoke").map(f=>({source:f.key==="heavy-floor"?280:246,frame:floorFrame(f.key,f.age)?.frame??null})):null,
          targetActionState:b.actionState,targetY:b.y}:{}),
        ...(groundU?{targetCachedBodyFrame:b.cachedBodyFrame??null,targetCanBeHit:b.canBeHit===true,
          groundUMotion:step.receipt.groundUMotion??null,groundUContact:groundHit??null,groundShine,
          groundImpactFx:witness(type5.findLast(e=>e.kind==="ground")),
          groundFloorFx:floor.filter(f=>f.key==="normal-floor"||f.key==="low-floor")
            .map(f=>({source:f.key==="normal-floor"?543:261,frame:floorFrame(f.key,f.age)?.frame??null}))}:{}),
        events:step.receipt.events,contact:step.receipt.contact??null,fx:chain?chainHits.at(-1)?.witness()??null:hit.witness(),
        ...(chain?{heavyFx:heavy?.read()??null}:{})}));
    },onPaint:paint,onResetInput:keys.reset,
  });
  Object.defineProperty(window,"bvnRukiaPracticeEvidence",{configurable:false,get:()=>Object.freeze({
    scope:practicePause?.confirm?"signed-rukia-gigai-practice-title-return":practicePause?"signed-rukia-gigai-practice-pause":practiceHud?"signed-rukia-gigai-practice-ground-u-hud":groundU?"signed-rukia-gigai-practice-ground-u-links":airLinks?"signed-rukia-gigai-practice-air-links":airJ?.near?"signed-rukia-gigai-practice-air-j-contact":airJ?"signed-rukia-gigai-practice-air-j-u":airU?.near?"signed-rukia-gigai-practice-air-u-contact":airU?"signed-rukia-gigai-practice-air-u":chain?"signed-rukia-gigai-live-chain":"signed-rukia-gigai-practice",actor:"rukia",symbol:499,target:"naruto",combatRosterAdmission:false,painted,rows,
    ...(practiceHud?{hud:hudEvidence}:{}),
    ...(practicePause?{pause:Object.freeze({open:pauseState.visible,index:pauseState.focus,menuTick:pauseState.tick,
      arrowFrame:pauseState.arrowFrame,panel:pauseState.titleConfirmVisible?"title-confirm":pauseState.moveListVisible?"move-list":"pause",
      events:pauseEvents,paint:pauseDrawn,moveList:Object.freeze({open:pauseState.moveListVisible,
        ready:pauseState.moveListReady,readyAt:pauseState.moveListReadyAt,arrowFrame:pauseState.moveListArrowFrame,
        paint:pauseState.moveListVisible?pauseDrawn:null}),titleConfirm:Object.freeze({open:pauseState.titleConfirmVisible,
        focus:pauseState.titleConfirmFocus,tweenProgress:pauseState.titleConfirmTweenProgress,
        paint:pauseState.titleConfirmVisible?confirmDrawn:null}),returnedToTitle:ended})}:{}),
    ...(chain?{chainManifests:Object.freeze({second:chain.second.manifest,finish:chain.finish.manifest,slash:chain.slash.manifest,heavy:chain.heavy.manifest})}:{}),
    manifests:Object.freeze({stand:stand.manifest,attack:attack.manifest,jump:jump.manifest,
      ...(airU?{airU:airU.art.manifest,airUAudio:airU.audioPack.manifest}:{})}),
  })});
  function sync(){ready=!document.hidden;touch.setEnabled(ready&&!pauseState?.visible);if(ready)loop.resume();else{menuKeys.clear();queuedPointer=null;toggle=false;loop.pause();}}
  if(airU)controls.querySelector('[data-key="KeyU"]').hidden=false;
  if(practiceHud)controls.dataset.practiceHud="";
  controls.hidden=false;canvas.setAttribute("aria-label",airU?"BVN 3.3 露琪亚义骸原版走跳空中技能及普攻练习":"BVN 3.3 露琪亚义骸原版走跳普攻练习");
  document.addEventListener("visibilitychange",sync,{signal:lifecycle.signal});
  window.addEventListener("pagehide",e=>{
    if(e.persisted)return;
    ready=false;loop.pause();touch.teardown();keys.teardown();voices.destroy();dispose();lifecycle.abort();
  },{signal:lifecycle.signal});
  paint();sync();
}
