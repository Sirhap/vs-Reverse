// Authored J1 cancel to neutral U. The original J2 priority remains live in
// this isolated far comparison, without admission to the match roster.
import {createStockRukiaWalk,stepStockRukiaWalk} from "./stock-rukia-walk.mjs";
import {enterStockRukiaJ1,stepStockRukiaJ1} from "./stock-rukia-j1.mjs";
import {enterStockRukiaJ2,stepStockRukiaJ2} from "./stock-rukia-j2.mjs";
import {enterStockRukiaGroundUFromJ1,stepStockRukiaGroundU} from "./stock-rukia-ground-u.mjs";
import {createNativeLoop} from "./native-loop.mjs";
import {bindSampledTouchControls} from "./touch-controls.mjs";
import {bindLocalDuelInput} from "./local-duel-input.mjs";
import {stepBattleCamera} from "./game-camera.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {XIANSHI_STAGE,constrainStagePosition} from "./xianshi-stage.mjs";

export function startRukiaJ1GroundUPreview({camera,controls,canvas,stand,j1,j2,u,swing,audioPack,draw}){
  const stage=XIANSHI_STAGE,target=Object.freeze({...stage.p2pos,y:stage.playerBottom,facing:-1,hp:1000});
  let actor=createStockRukiaWalk({x:stage.p1pos.x,y:stage.playerBottom,facing:1,idleChildFrame:stand.initialChildFrame});
  let ready=false,phase="walk",shine=0,idle=stand.initialChildFrame,painted=null;
  let rows=Object.freeze([]),pending=[];
  const lifecycle=new AbortController(),voices=createLocalRoundAudio({72:swing,...audioPack.audio},[72,77,82]);
  const touch=bindSampledTouchControls(controls,{enabled:()=>ready,bufferTaps:false});
  const input=bindLocalDuelInput(window,{touch,enabled:()=>ready,allowP2:false,p1Skill:true});
  for(let i=0;i<90;i++)camera=stepBattleCamera(camera,actor,target);
  const unlock=e=>{if(e.isTrusted&&(e.type!=="keydown"||input.matches(e,["skill","attack","left","right"])))voices.unlock();};
  window.addEventListener("keydown",unlock,{signal:lifecycle.signal});
  controls.addEventListener("pointerdown",unlock,{signal:lifecycle.signal});
  function paint(){
    const pack={j1,j2,"ground-u":u}[phase]??stand;
    const cell=phase==="j1"?j1.find("attack",actor.frame):phase==="j2"?j2.find("chain",actor.frame):
      phase==="ground-u"?u.find(actor.frame):actor.pose==="walk"?stand.find("walk",actor.frame):
      stand.find("stand",phase==="walk"?actor.idleChildFrame:idle);
    if(!cell)throw new Error("Missing signed Rukia J1 to U pose "+actor.frame);
    draw(camera,actor,cell,pack.image,target,shine/100);
    painted=Object.freeze({frame:actor.frame,x:actor.x,y:actor.y,facing:actor.facing,qi:actor.qi??0,phase,shineAlpha:shine/100});
    if(pending.length){rows=Object.freeze([...rows,...pending].slice(-350));pending=[];}
  }
  const loop=createNativeLoop({
    onWorldStep({world,animation}){
      const held=input.sample()[0],priorPhase=phase,priorFrame=actor.frame;
      shine=Math.max(0,shine-2);if(shine<=5)shine=0;
      camera=stepBattleCamera(camera,actor,target);
      const bounds={zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect};
      const fixed=constrainStagePosition(stage,{...actor,isFighter:true},bounds);
      const options={animation,constrainedX:fixed.x};
      const events=[];
      let stepped=false;
      const finishJ=()=>{if(actor.frame===1){phase="idle";events.push({type:"idle",frame:1,callbackFrame:priorPhase==="j2"?200:169});}};
      if(phase==="walk"){
        // This far chain does not claim ordinary stand-alone U or move/J on
        // the same wall; preserve a genuine settled neutral J1 admission.
        const farForChain=actor.x<=332.1+1e-8&&actor.x>stage.floors[0].xTo;
        const started=farForChain&&actor.pose==="idle"&&actor.vecX===0&&actor.facing===1&&
          enterStockRukiaJ1(actor,{...held,skill:false},{grounded:true,alive:true});
        if(started){
          actor=started;phase="j1";events.push({type:"j1-request",frame:149});
        }else actor=stepStockRukiaWalk(actor,{left:held.left,right:held.right,animate:animation,
          targetX:target.x,constrainedX:fixed.x}).state;
      }else if(phase==="j1"){
        // The original normal attack branch evaluates before neutral zhao1.
        // Project that already selected command without changing sampled keys.
        const follow=held.attack&&enterStockRukiaJ2(actor,{...held,skill:false},{constrainedX:fixed.x});
        if(follow){
          actor=follow;phase="j2";events.push({type:"j2-request",frame:178,grantFrame:priorFrame});
        }else{
          const intoU=enterStockRukiaGroundUFromJ1(actor,held,{...options,grounded:true,tick:world-1});
          if(intoU){
            actor=intoU.state;phase="ground-u";stepped=true;events.push(...intoU.receipt.events);
          }
        }
      }
      if(phase==="j1"){actor=stepStockRukiaJ1(actor,options);finishJ();}
      else if(phase==="j2"){actor=stepStockRukiaJ2(actor,priorPhase==="j1"?{...options,constrainedX:actor.x}:options);finishJ();}
      else if(phase==="ground-u"&&!stepped){
        const next=stepStockRukiaGroundU(actor,{animation});
        actor=next.state;events.push(...next.receipt.events);if(actor.frame===1)phase="idle";
      }
      if(actor.swingSoundId)events.push({type:"swing",frame:actor.frame,soundId:actor.swingSoundId});
      for(const e of events){
        if(e.type==="swing")voices.play(e.soundId);
        else if(e.type==="idle")idle=stand.initialChildFrame;
        else if(e.type==="ground-u-shine"){
          if(e.color!==0x2ab3fb||e.alpha!==.2)throw new Error("Wrong original chain U shine");
          shine=16;
        }
      }
      if(priorPhase==="idle"&&animation)idle=idle%16+1;
      pending.push(Object.freeze({world,animation,left:held.left,right:held.right,j:held.attack,u:held.skill,frame:actor.frame,
        x:actor.x,y:actor.y,vecX:actor.vecX,facing:actor.facing,phase,actionState:actor.actionState??0,
        grantU:phase==="j1"&&actor.actionGrants.zhao1==="招1",qi:actor.qi??0,targetHp:target.hp,targetX:target.x,
        shineAlpha:shine/100,events:Object.freeze(events.map(Object.freeze))}));
    },onPaint:paint,onResetInput:input.reset,
  });
  Object.defineProperty(window,"bvnRukiaGroundUEvidence",{get:()=>Object.freeze({
    scope:"signed-rukia-gigai-j1-ground-u",actor:"rukia",symbol:499,combatRosterAdmission:false,contactImplemented:false,
    artManifest:u.manifest,audioManifest:audioPack.manifest,painted,rows,
  })});
  function sync(){ready=!document.hidden;touch.setEnabled(ready);if(ready)loop.resume();else loop.pause();}
  controls.querySelector('[data-key="KeyJ"]').hidden=false;
  controls.hidden=false;canvas.setAttribute("aria-label","BVN 3.3 露琪亚义骸普攻衔接地面技能");
  document.addEventListener("visibilitychange",sync,{signal:lifecycle.signal});
  window.addEventListener("pagehide",e=>{
    if(e.persisted)return;
    ready=false;loop.pause();touch.teardown();input.teardown();voices.destroy();
    for(const p of [stand,j1,j2,u])p.dispose();
    lifecycle.abort();
  },{signal:lifecycle.signal});
  paint();sync();
}
