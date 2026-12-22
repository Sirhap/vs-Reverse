// Grounded #499 neutral U, authentic settled stand and all root cels.
// The distinct canonical birth proof admits only one untouched living target.
import {createStockRukiaWalk,stepStockRukiaWalk} from "./stock-rukia-walk.mjs";
import {enterStockRukiaGroundU,enterStockRukiaGroundUFromSpawn,enterStockRukiaGroundUFromSpawnJ1,enterStockRukiaGroundUFromSpawnJ3,stepStockRukiaGroundU} from "./stock-rukia-ground-u.mjs";
import {enterStockRukiaJ1FromSpawn,stepStockRukiaJ1} from "./stock-rukia-j1.mjs";
import {enterStockRukiaJ2,stepStockRukiaJ2} from "./stock-rukia-j2.mjs";
import {enterStockRukiaJ3,stepStockRukiaJ3} from "./stock-rukia-j3.mjs";
import {createNativeLoop} from "./native-loop.mjs";
import {bindSampledTouchControls} from "./touch-controls.mjs";
import {bindLocalDuelInput} from "./local-duel-input.mjs";
import {stepBattleCamera} from "./game-camera.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {XIANSHI_STAGE,constrainStagePosition} from "./xianshi-stage.mjs";

export function startRukiaGroundUPreview({camera,controls,canvas,stand,art,audioPack,draw,spawn=null}){
  const stage=XIANSHI_STAGE,chain=spawn?.chain??null;
  let target=Object.freeze({...stage.p2pos,y:spawn?stage.playerBottom:stage.p2pos.y,facing:-1,hp:1000,hpMax:1000,
    id:"naruto",fighterId:"naruto",actorSymbol:737,pose:"idle",frame:1,cachedBodyFrame:1,grounded:true,alive:true,
    isFighter:true,isAlive:true,isApplyG:true,gravity:4,inAir:false,vecX:0,vecY:0,vec2X:0,vec2Y:0,
    dampingX:0,dampingY:0,actionState:0,actionLabel:"站立",hitGap:0,canBeHit:true,allowLoseHP:true,
    defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,qi:0});
  let freeze=0,ownedTarget=false,attackerQi=0,targetQi=0,white=0,impact=null,floor=[];
  let shakeY=0,shakePower=0,shakeCount=0,shakeSign=1;
  const triggerShake=value=>{shakePower=value;shakeCount=0;shakeSign=1;};
  function drawFx(world,row,x,y,rotation=0){
    if(!row?.cell)return;
    const c=row.cell,sw=c.sw??c.width,sh=c.sh??c.height;
    world.save();try{
      world.translate(x,y);if(rotation)world.rotate(rotation*Math.PI/180);
      world.imageSmoothingEnabled=false;
      world.globalCompositeOperation=row.blendMode==="add"?"lighter":"source-over";
      world.drawImage(row.image,c.sx,c.sy,sw,sh,c.x,c.y,c.width??sw,c.height??sh);
    }finally{world.restore();}
  }
  let actor=createStockRukiaWalk({x:stage.p1pos.x,y:stage.playerBottom,facing:1,idleChildFrame:stand.initialChildFrame});
  let chainPhase="walk";
  let ready=false,used=false,shine=0,idle=stand.initialChildFrame,painted=null;
  let rows=Object.freeze([]),pending=[];
  const lifecycle=new AbortController(),voices=createLocalRoundAudio({...audioPack.audio,...spawn?.audio},
    spawn?[77,82,1,6,16,22,...(chain?[72]:[]),...(chain?.j3?[142,143]:[])]:[77,82]);
  const touch=bindSampledTouchControls(controls,{enabled:()=>ready,bufferTaps:false});
  const input=bindLocalDuelInput(window,{touch,enabled:()=>ready,allowP2:false,p1Skill:true});
  for(let i=0;i<90;i++)camera=stepBattleCamera(camera,actor,target);
  const unlock=e=>{if(e.isTrusted&&(e.type!=="keydown"||input.matches(e,["skill","attack","left","right"])))voices.unlock();};
  window.addEventListener("keydown",unlock,{signal:lifecycle.signal});
  controls.addEventListener("pointerdown",unlock,{signal:lifecycle.signal});
  function paint(){
    const active=used&&actor.frame!==1,walk=!used&&actor.pose==="walk";
    const pack=active?art:chainPhase==="j1"?chain.j1:chainPhase==="j2"?chain.j2:chainPhase==="j3"?chain.j3:stand;
    const cell=active?art.find(actor.frame):chainPhase==="j1"?pack.find("attack",actor.frame):
      chainPhase==="j2"?pack.find("chain",actor.frame):chainPhase==="j3"?pack.find("finish",actor.frame):
      walk?stand.find("walk",actor.frame):stand.find("stand",used||chainPhase==="idle"?idle:actor.idleChildFrame);
    if(!cell)throw new Error("Missing signed Rukia ground U pose "+actor.frame);
    draw(camera,actor,cell,pack.image,target,shine/100,{
      white:white/100,shakeY,fx(world){
        if(impact)drawFx(world,spawn.readImpact(impact.age),impact.x,impact.y,impact.rotation);
        for(const e of floor)drawFx(world,spawn.readFloor(e.kind,e.age),e.x,e.y);
      },
    });
    painted=Object.freeze({frame:actor.frame,x:actor.x,y:actor.y,facing:actor.facing,qi:(actor.qi??0)+attackerQi,
      shineAlpha:shine/100,targetFrame:target.frame,targetHp:target.hp});
    if(pending.length){rows=Object.freeze([...rows,...pending].slice(-350));pending=[];}
  }
  const loop=createNativeLoop({
    onWorldStep({world,animation}){
      const held=input.sample()[0],wasUsed=used,wasIdle=actor.frame===1;
      shine=Math.max(0,shine-2);if(shine<=5)shine=0;
      white=Math.max(0,white-2);if(white<=5)white=0;
      if(animation){
        if(impact&&++impact.age>=16)impact=null;
        floor=floor.map(e=>({...e,age:e.age+1})).filter(e=>spawn.readFloor(e.kind,e.age));
        shakeY=shakePower*shakeSign;
        if(shakePower&&shakeCount++%2===0)shakePower=Math.max(0,shakePower-1);
        shakeSign=-shakeSign;
      }
      const beforeFreeze=freeze;
      if(freeze>0)freeze--;
      camera=stepBattleCamera(camera,actor,target);
      const bounds={zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect};
      const events=[];
      let motion=null,contact=null,victimEvents=Object.freeze([]);
      if(!freeze&&ownedTarget){
        const next=spawn.stepVictim(target,{animation,camera:bounds});
        target=next.state;victimEvents=next.receipt.events;
      }
      if(chain&&!used){
        const grounded=actor.y===stage.playerBottom;
        const fixed=constrainStagePosition(stage,{...actor,isFighter:true},bounds);
        const options={animation,constrainedX:fixed.x};
        const priorChain=chainPhase;
        if(chainPhase==="walk"){
          const started=enterStockRukiaJ1FromSpawn(actor,{...held,skill:false},{grounded,alive:true});
          if(started){actor=started;chainPhase="j1";events.push({type:"j1-request",frame:149});}
          else actor=stepStockRukiaWalk(actor,{animate:animation,targetX:target.x,constrainedX:fixed.x}).state;
        }else if(chainPhase==="j1"){
          const nextJ=held.attack&&enterStockRukiaJ2(actor,{...held,skill:false},{constrainedX:fixed.x});
          if(nextJ){events.push({type:"j2-request",frame:178,grantFrame:actor.frame});actor=nextJ;chainPhase="j2";}
          else{
            const nextU=enterStockRukiaGroundUFromSpawnJ1(actor,held,{...options,grounded,tick:world-1});
            if(nextU){
              used=true;chainPhase="ground-u";actor=nextU.state;motion=nextU.receipt;events.push(...motion.events);
            }
          }
        }else if(chainPhase==="j2"&&chain.j3){
          const nextJ=held.attack&&enterStockRukiaJ3(actor,{...held,skill:false},{constrainedX:fixed.x});
          if(nextJ){events.push({type:"j3-request",frame:204,grantFrame:actor.frame});actor=nextJ;chainPhase="j3";}
        }else if(chainPhase==="j3"){
          const nextU=enterStockRukiaGroundUFromSpawnJ3(actor,held,{...options,grounded,tick:world-1});
          if(nextU){
            used=true;chainPhase="ground-u";actor=nextU.state;motion=nextU.receipt;events.push(...motion.events);
          }
        }
        if(chainPhase==="j1")actor=stepStockRukiaJ1(actor,options);
        if(chainPhase==="j2")actor=stepStockRukiaJ2(actor,priorChain==="j1"?{...options,constrainedX:actor.x}:options);
        if(chainPhase==="j3")actor=stepStockRukiaJ3(actor,priorChain==="j2"?{...options,constrainedX:actor.x}:options);
        if((chainPhase==="j1"||chainPhase==="j2"||chainPhase==="j3")&&actor.frame===1){chainPhase="idle";idle=stand.initialChildFrame;}
        if(actor.swingSoundId)events.push({type:"swing",frame:actor.frame,soundId:actor.swingSoundId});
        for(const id of actor.swingSoundIds??[])events.push({type:"swing",frame:actor.frame,soundId:id});
      }else if(!used){
        const grounded=actor.x>stage.floors[0].xTo&&actor.x<stage.floors[1].xFrom&&actor.y===stage.playerBottom;
        const entered=spawn?enterStockRukiaGroundUFromSpawn:enterStockRukiaGroundU;
        const started=entered(actor,held,{grounded});
        if(started){
          actor=started.state;used=true;events.push(...started.receipt.events);
        }else{
          const fixed=constrainStagePosition(stage,{...actor,isFighter:true},bounds);
          actor=stepStockRukiaWalk(actor,{left:!spawn&&held.left,right:!spawn&&held.right,
            animate:animation,targetX:target.x,constrainedX:fixed.x}).state;
        }
      }
      if(!freeze&&!motion&&used&&actor.frame!==1){
        const next=stepStockRukiaGroundU(actor,{animation});
        actor=next.state;motion=next.receipt;events.push(...motion.events);
      }
      for(const e of events){
        if(e.type==="swing")voices.play(e.soundId);
        else if(e.type==="idle")idle=stand.initialChildFrame;
        else if(e.type==="ground-u-shine"){
          if(e.color!==0x2ab3fb||e.alpha!==.2)throw new Error("Wrong original ground U shine");
          shine=16;
        }
      }
      for(const event of victimEvents)if(event.type==="normal-floor"||event.type==="low-floor"){
        floor.push({kind:event.type,x:event.x,y:event.y,age:0});voices.play(event.effects[0].soundId);
        if(chain)events.push({type:"victim-sfx",soundId:event.effects[0].soundId});
        triggerShake(event.shakeY);
      }
      if(spawn&&!ownedTarget&&animation&&motion){
        contact=spawn.readContact({attacker:actor,receipt:motion,victim:target,animationTick:true,opposingPair:true,counterContact:false});
        if(contact){
          if(!spawn.isContact(contact))throw new Error("Unowned original grounded U contact");
          const hit=spawn.beginVictim(target,contact);
          if(!hit)throw new Error("Signed grounded U target cannot begin ordinary fly");
          target=hit.state;ownedTarget=true;
          attackerQi=contact.ownerQiDelta;targetQi=contact.targetQiDelta;
          freeze=contact.effect.defaultFreezeCounter;white=contact.effect.shine.alpha*100;triggerShake(contact.effect.shake.y);
          const voice=hit.receipt.events.find(e=>e.type==="hurt-fly-voice");
          if(voice&&Math.random()<voice.probability){
            voices.play(voice.soundId);if(chain)events.push({type:"victim-sfx",soundId:voice.soundId});
          }
          impact={age:0,x:contact.hitCenter.x,y:contact.hitCenter.y,rotation:Math.random()*360};
          voices.play(contact.effect.soundId);if(chain)events.push({type:"impact-sfx",soundId:contact.effect.soundId});
        }
      }
      if(wasUsed&&wasIdle&&actor.frame===1&&animation)idle=idle%16+1;
      pending.push(Object.freeze({world,animation,left:held.left,right:held.right,u:held.skill,used,frame:actor.frame,
        x:actor.x,y:actor.y,vecX:actor.vecX,facing:actor.facing,phase:chain&&!used?chainPhase:actor.phase??actor.pose,actionState:actor.actionState??0,
        ...(chain?{j:held.attack,grantU:(chainPhase==="j1"||chainPhase==="j3")&&actor.actionGrants.zhao1==="招1"}:{}),
        qi:(actor.qi??0)+attackerQi,targetHp:target.hp,targetX:target.x,shineAlpha:shine/100,events:Object.freeze(events),
        ...(spawn?{targetFrame:target.frame,targetY:target.y,targetPose:target.phase??target.pose,targetQi,
          targetChildFrame:target.childFrame??null,targetInAir:target.inAir===true,targetActionState:target.actionState,freeze,heldByFreeze:beforeFreeze>1,
          contact,victimEvents,impactFx:impact?{source:679,frame:spawn.readImpact(impact.age)?.frame??null,rotation:impact.rotation}:null,
          floorFx:floor.map(f=>({kind:f.kind,frame:spawn.readFloor(f.kind,f.age)?.frame??null})),shakeY,white:white/100}:{}),
      }));
    },onPaint:paint,onResetInput:input.reset,
  });
  Object.defineProperty(window,"bvnRukiaGroundUEvidence",{get:()=>Object.freeze({
    scope:chain?.j3?"signed-rukia-gigai-j3-ground-u-spawn":chain?"signed-rukia-gigai-j1-ground-u-spawn":spawn?"signed-rukia-gigai-spawn-ground-u":"signed-rukia-gigai-far-ground-u",actor:"rukia",symbol:499,combatRosterAdmission:false,contactImplemented:!!spawn,detachedActor:false,
    artManifest:art.manifest,audioManifest:audioPack.manifest,painted,rows,
  })});
  function sync(){ready=!document.hidden;touch.setEnabled(ready);if(ready)loop.resume();else loop.pause();}
  if(spawn)for(const key of ["KeyA","KeyD"])controls.querySelector(`[data-key="${key}"]`).hidden=true;
  if(chain)controls.querySelector('[data-key="KeyJ"]').hidden=false;
  controls.hidden=false;canvas.setAttribute("aria-label",spawn?"BVN 3.3 露琪亚义骸地面技能命中对照":"BVN 3.3 露琪亚义骸地面技能远距对照");
  document.addEventListener("visibilitychange",sync,{signal:lifecycle.signal});
  window.addEventListener("pagehide",e=>{
    if(e.persisted)return;
    ready=false;loop.pause();touch.teardown();input.teardown();voices.destroy();stand.dispose();art.dispose();spawn?.dispose();lifecycle.abort();
  },{signal:lifecycle.signal});
  paint();sync();
}
