// Rukia's signed first attack against a non-attacking original Naruto.
// An isolated one-action lab, not a full encounter or a roster admission.
import {createStockRukiaWalk} from "./stock-rukia-walk.mjs";
import {enterStockRukiaJ1,stepStockRukiaJ1,resolveStockRukiaJ1Contact} from "./stock-rukia-j1.mjs";
import {stepStockNarutoJ1Hurt} from "./first-j-preview-state.mjs";
import {createNativeLoop} from "./native-loop.mjs";
import {bindSampledTouchControls} from "./touch-controls.mjs";
import {bindWalkInput} from "./walk-input.mjs";
import {createFirstJAudio,createFirstJFx} from "./first-j-fx-playback.mjs";
import {XIANSHI_STAGE,constrainStagePosition} from "./xianshi-stage.mjs";
import {stepBattleCamera} from "./game-camera.mjs";

export function startRukiaJ1Preview({range,camera,controls,canvas,stand,attack,cue,effect,draw,hpOutput,chain=null,cleanup=()=>{}}){
  const stage=XIANSHI_STAGE;
  const near=range==="near";
  const placement=Object.freeze({x:stage.p1pos.x,y:stage.playerBottom,facing:1});
  const entry=createStockRukiaWalk({...placement,idleChildFrame:stand.initialChildFrame});
  let actor=entry, target={id:"naruto",x:near?placement.x+40:stage.p2pos.x,y:placement.y,facing:-1,
    pose:"idle",frame:1,hp:1000,vecX:0};
  for(let i=0;i<90;i++)camera=stepBattleCamera(camera,actor,target);
  let ready=false, used=false, idle=stand.initialChildFrame, freeze=0, painted=null, rows=Object.freeze([]),pending=[];
  const lifecycle=new AbortController();
  const touch=bindSampledTouchControls(controls,{enabled:()=>ready,bufferTaps:false});
  const input=bindWalkInput(window,{touch,enabled:()=>ready,allowAttack:true});
  const audio=createFirstJAudio({swing:cue,hit:effect.audio.hit,...chain?.third?.cues,...chain?.third?.heavy?.pack.audio},[[window,"keydown"],[controls,"pointerdown"]],["KeyJ"]);
  const makeFx=()=>createFirstJFx({frames:effect.frames,atlas:effect.atlas,play:audio.play,hitType:2});
  const fx=makeFx();
  const heavy=chain?.third?.heavy?.createFx(chain.third.heavy.pack,audio.play);
  let chainFx=[];
  function paint(){
    const second=actor.pose==="attack"&&actor.actionLabel==="砍2";
    const third=actor.pose==="attack"&&actor.actionLabel==="砍3";
    const art=third?chain.third.art:second?chain.art:actor.pose==="attack"?attack:stand;
    const slash=third?chain.third.slash.find(actor.frame):null;
    const cell=slash??art.find(third?"finish":second?"chain":actor.pose==="attack"?"attack":"stand",actor.pose==="attack"?actor.frame:idle);
    if(!cell)throw new Error("Missing original Rukia frame");
    draw(camera,actor,target,cell,slash?.image??art.image,chain?world=>{for(const f of chainFx)f.draw(world);heavy?.draw(world);}:fx.draw,heavy?.read());
    painted=Object.freeze({attackerFrame:actor.frame,targetFrame:target.frame,attackerX:actor.x,targetX:target.x,hp:target.hp,
      ...(chain?.third?{slashComposite:!!slash}:{}),});
    hpOutput.value=String(target.hp);
    if(pending.length){rows=Object.freeze([...rows,...pending].slice(-300));pending=[];}
  }
  const loop=createNativeLoop({
    onWorldStep({world,animation}){
      const {attack:heldJ}=input.sample();
      const before=freeze;
      if(freeze>0)freeze--;
      heavy?.advance(animation);
      if(heavy)camera=stepBattleCamera(camera,actor,target);
      let contact=null,swing=false,swingSoundIds=Object.freeze([]),admitted=false,admittedJ2=false,admittedJ3=false;
      if(!freeze){
        if(!heavy)camera=stepBattleCamera(camera,actor,target);
        target=stepStockNarutoJ1Hurt(target,animation);
        if(!used&&heldJ){
          const action=enterStockRukiaJ1(entry,{attack:true},{grounded:true,alive:true});
          if(action){actor=action;used=true;admitted=true;}
        }
        if(actor.pose==="attack"){
          const options={zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect};
          const constrainedX=constrainStagePosition(stage,{...actor,isFighter:true},options).x;
          let playsJ2=actor.actionLabel==="砍2";
          if(chain&&!playsJ2&&!admitted){
            const granted=chain.core.enterStockRukiaJ2(actor,{attack:heldJ},{constrainedX});
            if(granted){actor=granted;admittedJ2=playsJ2=true;}
          }
          let playsJ3=actor.actionLabel==="砍3";
          if(chain?.third&&playsJ2&&!admittedJ2){
            const granted=chain.third.core.enterStockRukiaJ3(actor,{attack:heldJ},{constrainedX});
            if(granted){actor=granted;admittedJ3=playsJ3=true;}
          }
          actor=playsJ3?chain.third.core.stepStockRukiaJ3(actor,{animation,...(admittedJ3?{}:{constrainedX})}):
            playsJ2?chain.core.stepStockRukiaJ2(actor,{animation,...(admittedJ2?{}:{constrainedX})}):
            stepStockRukiaJ1(actor,{animation,constrainedX});
          swing=actor.swingSoundId===72;
          if(playsJ3)swingSoundIds=actor.swingSoundIds;
          const hitGap=target.pose==="hurt"?Math.max(0,4-target.hurtAge):0;
          const warm=target.pose==="idle"||target.pose==="hurt"&&target.hurtAge>=1;
          const victim={...target,fighterId:"naruto",actorSymbol:737,grounded:true,alive:true,
            cachedBodyFrame:warm?target.frame:null,actionState:target.actionState??0,actionLabel:target.actionLabel??"站立",
            hitGap,canBeHit:warm&&hitGap===0,allowLoseHP:true,
            defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,hpMax:1000};
          const query={attacker:actor,victim,animationTick:animation,opposingPair:true,counterContact:false};
          const found=playsJ3?(heavy?chain.third.core.resolveStockRukiaJ3Contact(query):null):playsJ2?chain.core.resolveStockRukiaJ2Contact(query):resolveStockRukiaJ1Contact(query);
          if(found){
            contact=found.hitVO.hitType===3?found:Object.freeze({...found,hitType:2});
            target={...target,pose:"hurt",frame:1033,hurtAge:0,hurtHold:Math.max(4,Math.round(found.hitVO.hurtTime/1000*30)+3),
              actionState:21,actionLabel:"被打",hp:found.hpAfter,vecX:found.hurtVelocity.x,vecY:found.hurtVelocity.y};
            freeze=found.effect.defaultFreezeCounter;
          }
          if(actor.pose==="idle")idle=1;
        }else if(animation)idle=idle%16+1;
      }
      if(chain){
        for(const f of chainFx)f.advance({animation});
        chainFx=chainFx.filter(f=>f.witness());
        if(swing)audio.play("swing");
        for(const id of swingSoundIds)audio.play(id);
        if(contact?.hitType===3){
          if(!heavy?.begin(contact))throw new Error("Missing owned third-J heavy response");
        }else if(contact){const f=makeFx();f.advance({animation:false,contact});chainFx.push(f);}
      }else fx.advance({animation,swing,contact});
      pending.push(Object.freeze({world,animation,heldJ,admitted,admittedJ2,grant:actor.actionGrants?.attack??null,attackerFrame:actor.frame,attackerX:actor.x,attackerY:actor.y,
        targetFrame:target.frame,targetX:target.x,targetY:target.y,hp:target.hp,freeze,
        heldByFreeze:before>1,contact,swingSoundId:swing?72:null,fx:chain?chainFx.at(-1)?.witness()??null:fx.witness(),
        ...(chain?{activeFx:Object.freeze(chainFx.map(f=>f.witness()))}:{}),
        ...(chain?.third?{admittedJ3,swingSoundIds,attackMarker:actor.attackMarker===true}:{}),
        ...(heavy?{heavyFx:heavy.read()}:{}),}));
    },onPaint:paint,onResetInput:input.reset,
  });
  Object.defineProperty(window,chain?.third?"bvnRukiaJThirdEvidence":chain?"bvnRukiaJChainEvidence":"bvnRukiaJ1Evidence",{configurable:false,get:()=>Object.freeze({
    scope:heavy?"signed-rukia-base-third-j-heavy":chain?.third?"signed-rukia-base-third-j-far":chain?"signed-rukia-base-ground-j-chain":"signed-rukia-base-first-ground-j",range,attacker:"rukia",symbol:499,victim:"naruto",victimSymbol:737,
    standsigned:stand.manifest,attackManifest:attack.manifest,chainManifest:chain?.art.manifest??null,
    ...(chain?.third?{finishManifest:chain.third.art.manifest,slashManifest:chain.third.slash.manifest}:{}),
    ...(heavy?{heavyManifest:chain.third.heavy.pack.manifest,heavyAudioManifest:chain.third.heavy.pack.audioManifest}:{}),combatRosterAdmission:false,painted,rows,
  })});
  function sync(){ready=!document.hidden;touch.setEnabled(ready);if(ready)loop.resume();else loop.pause();}
  controls.hidden=false;canvas.setAttribute("aria-label","BVN 3.3 露琪亚义骸首段普攻验证");
  document.addEventListener("visibilitychange",sync,{signal:lifecycle.signal});
  window.addEventListener("pagehide",e=>{
    if(e.persisted)return;
    ready=false;loop.pause();touch.teardown();input.teardown();audio.destroy();stand.dispose();attack.dispose();cleanup();lifecycle.abort();
  },{signal:lifecycle.signal});
  paint();sync();
}
