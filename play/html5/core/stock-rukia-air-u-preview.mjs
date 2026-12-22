// Signed, isolated Air U routes: optional one grounded living contact; no roster or results.
import {createStockRukiaJump,stepStockRukiaJump} from "./stock-rukia-jump.mjs";
import {enterStockRukiaAirU,stepStockRukiaAirU} from "./stock-rukia-air-u.mjs";
import {createNativeLoop} from "./native-loop.mjs";
import {bindSampledTouchControls} from "./touch-controls.mjs";
import {bindLocalDuelInput} from "./local-duel-input.mjs";
import {stepBattleCamera} from "./game-camera.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {groundJumpFxSource} from "./original-stock-ground-jump-fx.mjs";
import {createStockRukiaWalk,stepStockRukiaWalk} from "./stock-rukia-walk.mjs";
import {XIANSHI_STAGE,constrainStagePosition} from "./xianshi-stage.mjs";

export function startRukiaAirUPreview({camera,controls,canvas,stand,jump,air,audioPack,ground,draw,near=null}){
  const stage=XIANSHI_STAGE;
  let target=Object.freeze({...stage.p2pos,y:near?stage.playerBottom:stage.p2pos.y,facing:-1,hp:1000,hpMax:1000,
    id:"naruto",fighterId:"naruto",actorSymbol:737,pose:"idle",frame:1,cachedBodyFrame:1,grounded:true,alive:true,
    isFighter:true,isAlive:true,isApplyG:true,gravity:4,inAir:false,vecX:0,vecY:0,vec2X:0,vec2Y:0,
    dampingX:0,dampingY:0,actionState:0,actionLabel:"站立",hitGap:0,canBeHit:true,allowLoseHP:true,
    defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,qi:0});
  let actor=near?createStockRukiaWalk({x:stage.p1pos.x,y:stage.playerBottom,facing:1,idleChildFrame:stand.initialChildFrame}):createStockRukiaJump();
  let used=false,kUsed=false,idle=stand.initialChildFrame,walkPhase=!!near;
  let freeze=0,hitOnce=false,ownedTarget=false,hitQi=0,targetHitQi=0,white=0,impact=null,floor=[];
  let shakeY=0,shakeTick=0,shakePower=0,shakeSign=1;
  function startShake(power){shakePower=power;shakeTick=0;shakeSign=1;}
  function advanceShake(){
    shakeY=shakePower*shakeSign;
    if(!shakePower)return;
    if(shakeTick++%2===0)shakePower=Math.max(0,shakePower-1);
    shakeSign=-shakeSign;
  }
  function playFx(ctx,row,x,y,rotation=0){
    if(!row?.cell)return;
    const c=row.cell;
    ctx.save();try{
      ctx.translate(x,y);if(rotation)ctx.rotate(rotation*Math.PI/180);
      ctx.imageSmoothingEnabled=false;
      ctx.globalCompositeOperation=row.blendMode==="add"?"lighter":row.blendMode==="lighten"?"lighten":"source-over";
      ctx.drawImage(row.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width??c.sw,c.height??c.sh);
    }finally{ctx.restore();}
  }
  let ready=false,shine=0,painted=null,rows=Object.freeze([]),pending=[],effects=[];
  for(let i=0;i<90;i++)camera=stepBattleCamera(camera,actor,target);
  const lifecycle=new AbortController();
  const touch=bindSampledTouchControls(controls,{enabled:()=>ready,bufferTaps:false});
  const input=bindLocalDuelInput(window,{touch,enabled:()=>ready,allowP2:false,p1Skill:true});
  const voices=createLocalRoundAudio({...audioPack.audio,...ground.audio,...near?.audio},
    near?[77,82,7,17,6,1,19]:[77,82,7,17]);
  const unlock=e=>{if(e.isTrusted&&(e.type!=="keydown"||input.matches(e,["skill","jump","left","right"])))voices.unlock();};
  window.addEventListener("keydown",unlock,{signal:lifecycle.signal});
  controls.addEventListener("pointerdown",unlock,{signal:lifecycle.signal});

  function paint(){
    const pack=actor.phase==="air-u"?air:walkPhase||actor.phase==="idle"?stand:jump;
    const cell=pack===air?air.find(actor.frame):pack===stand?
      (walkPhase&&actor.pose==="walk"?stand.find("walk",actor.frame):stand.find("stand",walkPhase?actor.idleChildFrame:idle)):
      jump.find("jump",actor.frame);
    if(!cell)throw new Error("Missing signed Rukia Air U frame "+actor.frame);
    draw(camera,actor,cell,pack.image,target,world=>{
      for(const effect of effects){
        const p=groundJumpFxSource[effect.key],f=Math.max(1,effect.age);
        if(f<=p.visible)world.drawImage(ground.images[effect.key],(f-1)*p.w,0,p.w,p.h,effect.x+p.x,effect.y+p.y,p.w,p.h);
      }
      if(impact)playFx(world,near.readImpact(impact.age),impact.x,impact.y,impact.rotation);
      for(const fx of floor)playFx(world,near.readFloor(fx.kind,fx.age),fx.x,fx.y);
    },shine/100,{white:white/100,shakeY});
    painted=Object.freeze({frame:actor.frame,phase:actor.phase??actor.pose,x:actor.x,y:actor.y,qi:(actor.qi??0)+hitQi,
      shineAlpha:shine/100,targetHp:target.hp,targetFrame:target.frame,shakeY});
    if(pending.length){rows=Object.freeze([...rows,...pending].slice(-350));pending=[];}
  }
  const loop=createNativeLoop({
    onWorldStep({world,animation}){
      const held=input.sample()[0];
      // Medium source uses a gap of one world callback (not one 30 Hz actor tick).
      const hadTeal=shine>0;
      shine=Math.max(0,shine-2);
      if(shine<=5)shine=0;
      // Removing the earlier teal in EffectCtrl's in-place list skips white once.
      if(!hadTeal||shine>0){
        white=Math.max(0,white-2);
        if(white<=5)white=0;
      }
      if(animation){
        effects=effects.map(e=>({...e,age:e.age+1})).filter(e=>e.age<9);
        advanceShake();
        if(impact&&++impact.age>=16)impact=null;
        floor=floor.map(e=>({...e,age:e.age+1})).filter(e=>near.readFloor(e.kind,e.age));
      }
      const beforeFreeze=freeze;
      if(freeze>0)freeze--;
      camera=stepBattleCamera(camera,actor,target);
      const options={animation,camera:{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}};
      const wasIdle=actor.phase==="idle";
      let result,contact=null,victimEvents=Object.freeze([]);
      if(!freeze){
        if(ownedTarget){
          const next=near.stepVictim(target,options);
          target=next.state;victimEvents=next.receipt?.events??victimEvents;
        }
        if(walkPhase){
          if(held.jump&&!held.skill&&!held.left&&!held.right&&actor.pose==="idle"&&actor.vecX===0&&
             actor.x>stage.floors[0].xTo&&actor.x<stage.floors[1].xFrom){
            actor=createStockRukiaJump({x:actor.x,y:actor.y,facing:actor.facing});walkPhase=false;
            result=stepStockRukiaJump(actor,{jump:true},options);
          }else{
            const fixed=constrainStagePosition(stage,{...actor,isFighter:true},options.camera);
            result=stepStockRukiaWalk(actor,{left:held.left,right:held.right,animate:animation,targetX:target.x,constrainedX:fixed.x});
          }
        }else if(used)result=wasIdle?null:stepStockRukiaAirU(actor,options);
        else{
          result=enterStockRukiaAirU(actor,held,options);
          if(result)used=true;
          else result=stepStockRukiaJump(actor,{jump:held.jump&&!kUsed},options);
        }
      }
      if(result)actor=result.state;
      const events=result?.receipt?.events??Object.freeze([]);
      for(const event of events){
        if(event.type==="jump-request")kUsed=true;
        else if(event.type==="idle")idle=stand.initialChildFrame;
        else if(event.type==="swing"&&[77,82].includes(event.soundId))voices.play(event.soundId);
        else if(event.type==="air-u-shine"){
          if(event.color!==0x28e0f8||event.alpha!==.2)throw new Error("Wrong original Air U shine");
          shine=16;
        }else if(Object.hasOwn(groundJumpFxSource,event.type)){
          const p=groundJumpFxSource[event.type];
          if(p.sound!==event.soundId||p.symbol!==event.effectId)throw new Error("Wrong original Air U launch/land FX");
          effects.push({key:event.type,age:0,x:actor.x,y:actor.y});voices.play(event.soundId);
        }
      }
      for(const event of victimEvents){
        if(event.type==="heavy-floor"){
          if(event.effects[0]?.symbol!==280||event.effects[1]?.symbol!==246)throw new Error("Wrong original floor FX");
          floor.push({kind:"heavy-floor",x:event.x,y:event.y,age:0},{kind:"floor-smoke",x:event.x,y:event.y,age:0});
          voices.play(event.effects[0].soundId);startShake(event.shakeY);
        }
      }
      if(near&&!hitOnce&&result&&used&&animation&&actor.phase==="air-u"){
        contact=near.readContact({attacker:actor,receipt:result.receipt,victim:target,animationTick:true,opposingPair:true,counterContact:false});
        if(contact){
          if(!near.isContact(contact))throw new Error("Unowned original Air U type5 hit");
          const hit=near.beginVictim(target,contact);
          if(!hit)throw new Error("Signed Air U target cannot begin original heavy down");
          target=hit.state;ownedTarget=true;hitOnce=true;
          hitQi=contact.ownerQiDelta;targetHitQi=contact.targetQiDelta;
          freeze=contact.effect.defaultFreezeCounter;white=contact.effect.shine.alpha*100;startShake(contact.effect.shake.y);
          // Source FighterVoice checks RNG before EffectView chooses its rotation.
          const voice=hit.receipt.events.find(e=>e.type==="hurt-fly-voice");
          if(voice&&Math.random()<voice.probability)voices.play(voice.soundId);
          impact={age:0,x:contact.hitCenter.x,y:contact.hitCenter.y,rotation:Math.random()*360};voices.play(contact.effect.soundId);
        }
      }
      if(wasIdle&&actor.phase==="idle"&&animation)idle=idle%16+1;
      pending.push(Object.freeze({world,animation,k:held.jump,u:held.skill,used,frame:actor.frame,x:actor.x,y:actor.y,
        vecX:actor.vecX,vecY:actor.vecY,qi:(actor.qi??0)+hitQi,phase:actor.phase??actor.pose,inAir:actor.inAir===true,
        targetX:target.x,targetHp:target.hp,shineAlpha:shine/100,events,
        ...(near?{left:held.left,right:held.right,targetFrame:target.frame,targetY:target.y,targetPose:target.phase??target.pose,
          targetActionState:target.actionState,targetQi:targetHitQi,freeze,heldByFreeze:beforeFreeze>1,contact,victimEvents,
          impactFx:impact?{source:679,frame:near.readImpact(impact.age)?.frame??null,rotation:impact.rotation}:null,
          floorFx:floor.map(f=>({kind:f.kind,source:f.kind==="heavy-floor"?280:246,frame:near.readFloor(f.kind,f.age)?.frame??null})),
          shakeY,white: white/100}:{} )}));
    },onPaint:paint,onResetInput:input.reset,
  });
  Object.defineProperty(window,"bvnRukiaAirUEvidence",{get:()=>Object.freeze({
    scope:near?"signed-rukia-gigai-near-air-u":"signed-rukia-gigai-far-air-u",actor:"rukia",symbol:499,target:"naruto",
    combatRosterAdmission:false,contactImplemented:!!near,detachedActor:false,
    airManifest:air.manifest,audioManifest:audioPack.manifest,painted,rows,
  })});
  function sync(){ready=!document.hidden;touch.setEnabled(ready);if(ready)loop.resume();else loop.pause();}
  controls.querySelector('[data-key="KeyJ"]').hidden=true;
  controls.querySelector('[data-key="KeyU"]').hidden=false;
  if(near)for(const code of ["KeyA","KeyD"])controls.querySelector(`[data-key="${code}"]`).hidden=false;
  controls.hidden=false;canvas.setAttribute("aria-label",near?"BVN 3.3 露琪亚义骸原版空中技能近距命中":"BVN 3.3 露琪亚义骸原版空中技能远距对照");
  document.addEventListener("visibilitychange",sync,{signal:lifecycle.signal});
  window.addEventListener("pagehide",e=>{
    if(e.persisted)return;
    ready=false;loop.pause();touch.teardown();input.teardown();voices.destroy();stand.dispose();jump.dispose();air.dispose();
    for(const bitmap of Object.values(ground.images))bitmap.close();
    near?.dispose();lifecycle.abort();
  },{signal:lifecycle.signal});
  paint();sync();
}
