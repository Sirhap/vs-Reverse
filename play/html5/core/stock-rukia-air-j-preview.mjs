// Original ground K into one Air J from the actual Xianshi births.
// Contact and the originally colored afterimage have separate signed opt-ins.
import {createStockRukiaJump,stepStockRukiaJump} from "./stock-rukia-jump.mjs";
import {enterStockRukiaAirJ,stepStockRukiaAirJ,resolveStockRukiaAirJContact,isStockRukiaAirJContact} from "./stock-rukia-air-j.mjs";
import {createNativeLoop} from "./native-loop.mjs";
import {bindSampledTouchControls} from "./touch-controls.mjs";
import {bindLocalDuelInput} from "./local-duel-input.mjs";
import {stepBattleCamera} from "./game-camera.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {groundJumpFxSource} from "./original-stock-ground-jump-fx.mjs";
import {createStockRukiaWalk,stepStockRukiaWalk} from "./stock-rukia-walk.mjs";
import {stepStockNarutoJ1Hurt} from "./first-j-preview-state.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {createStockRukiaAirJShadowClock,advanceStockRukiaAirJShadowClock,
  beginStockRukiaAirJShadow,stopStockRukiaAirJShadow,readStockRukiaAirJShadow} from "./stock-rukia-air-j-shadow.mjs";
import {XIANSHI_STAGE,constrainStagePosition} from "./xianshi-stage.mjs";

export function startRukiaAirJPreview({camera,controls,canvas,stand,jump,air,audioPack,ground,draw,near=null,shadow=null}){
  const stage=XIANSHI_STAGE;
  let actor=near?createStockRukiaWalk({x:stage.p1pos.x,y:stage.playerBottom,facing:1,idleChildFrame:stand.initialChildFrame}):createStockRukiaJump();
  let used=false,kUsed=false,idle=stand.initialChildFrame,ready=false,walkPhase=!!near,freeze=0,sparks=[];
  let shadowClock=shadow?createStockRukiaAirJShadowClock():null;
  let rows=Object.freeze([]),pending=[],painted=null,effects=[];
  let target={id:"naruto",...stage.p2pos,y:near?stage.playerBottom:stage.p2pos.y,facing:-1,hp:1000,frame:1,pose:"idle",
    isFighter:true,isApplyG:true,isAlive:true,inAir:false,gravity:4,vecX:0,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0};
  const lifecycle=new AbortController();
  const touch=bindSampledTouchControls(controls,{enabled:()=>ready,bufferTaps:false});
  const input=bindLocalDuelInput(window,{touch,enabled:()=>ready,allowP2:false});
  const voices=createLocalRoundAudio({...audioPack.audio,...ground.audio,...(near?{3:near.sound}:{})},near?[71,72,7,17,3]:[71,72,7,17]);
  for(let i=0;i<90;i++)camera=stepBattleCamera(camera,actor,target);
  const unlock=e=>{if(e.isTrusted&&(e.type!=="keydown"||input.matches(e,["attack","jump"])))voices.unlock();};
  window.addEventListener("keydown",unlock,{signal:lifecycle.signal});
  controls.addEventListener("pointerdown",unlock,{signal:lifecycle.signal});
  function paint(){
    const kind=actor.phase==="air-j"?"air":walkPhase?(actor.pose==="walk"?"walk":"stand"):actor.frame!==1?"jump":"stand";
    const pack=kind==="air"?air:kind==="jump"?jump:stand;
    const cell=kind==="air"?air.find(actor.frame,actor.childFrame??0):
      pack.find(kind,kind==="stand"?(walkPhase?actor.idleChildFrame:idle):actor.frame);
    if(!cell)throw new Error("Missing signed Rukia Air J pose");
    draw(camera,actor,cell,pack.image,target,world=>{
      for(const s of sparks){
        const c=near.effect.frames[Math.max(0,s.age-1)];
        world.save();
        try{
          world.globalCompositeOperation="lighter";world.imageSmoothingEnabled=false;
          world.translate(s.x,s.y);world.rotate(s.rotation*Math.PI/180);
          world.drawImage(near.effect.image,c.sx,c.sy,c.width,c.height,c.x,c.y,c.width,c.height);
        }finally{world.restore();}
      }
      for(const e of effects){
        const g=groundJumpFxSource[e.key],f=Math.max(1,e.age);
        if(f<=g.visible)world.drawImage(ground.images[e.key],(f-1)*g.w,0,g.w,g.h,e.x+g.x,e.y+g.y,g.w,g.h);
      }
    },shadow?world=>{
      for(const stamp of readStockRukiaAirJShadow(shadowClock).paintOrder){
        const c=shadow.find(stamp.sourceFrame,stamp.childFrame);
        if(!c)throw new Error("Missing signed Rukia Air J shadow cel");
        world.save();
        try{
          world.globalAlpha=stamp.alpha;
          world.globalCompositeOperation="source-over";
          world.imageSmoothingEnabled=false;
          world.translate(stamp.x,stamp.y);world.scale(stamp.facing,1);
          world.drawImage(shadow.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);
        }finally{world.restore();}
      }
    }:null);
    painted=Object.freeze({frame:actor.frame,childFrame:actor.childFrame??null,x:actor.x,y:actor.y,phase:actor.phase??actor.pose,targetFrame:target.frame,hp:target.hp});
    if(pending.length){rows=Object.freeze([...rows,...pending].slice(-350));pending=[];}
  }
  const loop=createNativeLoop({
    onWorldStep({world,animation}){
      const held=input.sample()[0];
      const shadowStep=shadow&&advanceStockRukiaAirJShadowClock(shadowClock,{captureFrame:actor});
      if(shadow)shadowClock=shadowStep.state;
      if(animation){
        effects=effects.map(e=>({...e,age:e.age+1})).filter(e=>e.age<9);
        sparks=sparks.map(e=>({...e,age:e.age+1})).filter(e=>e.age<=10);
      }
      const beforeFreeze=freeze;
      if(freeze>0)freeze--;
      camera=stepBattleCamera(camera,actor,target);
      const cameraBounds={zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect};
      const wasIdle=actor.phase==="idle";
      let next=null,contact=null;
      let events=[];
      if(!freeze){
        if(near&&target.pose==="hurt"){
          const p=stepStockJumpPhysics(target,{camera:cameraBounds});
          const pose=stepStockNarutoJ1Hurt({...p,vecX:0},animation);
          target=pose.pose==="hurt"?{...pose,vecX:p.vecX,vecY:p.vecY,dampingX:.1,dampingY:.5}:
            {...target,...pose,gravity:4,inAir:false,vecX:0,vecY:0,dampingX:0,dampingY:0};
        }
        if(walkPhase){
          if(held.jump&&!held.attack&&!held.left&&!held.right&&actor.pose==="idle"&&actor.vecX===0&&
             actor.x>XIANSHI_STAGE.floors[0].xTo&&actor.x<XIANSHI_STAGE.floors[1].xFrom){
            actor=createStockRukiaJump({x:actor.x,y:actor.y,facing:actor.facing});walkPhase=false;
            next=stepStockRukiaJump(actor,{jump:true},{animation});
          }else{
            const fixed=constrainStagePosition(stage,{...actor,isFighter:true},cameraBounds);
            next=stepStockRukiaWalk(actor,{left:held.left,right:held.right,animate:animation,targetX:target.x,constrainedX:fixed.x});
          }
        }else if(used)next=actor.phase==="idle"?{state:actor,receipt:{events:[]}}:stepStockRukiaAirJ(actor,{animation,camera:cameraBounds});
        else{
          if(held.attack)next=enterStockRukiaAirJ(actor,held,{animation,camera:cameraBounds});
          if(next)used=true;
          else next=stepStockRukiaJump(actor,{jump:held.jump&&!kUsed},{animation});
        }
        actor=next.state;
        events=next.receipt.events??[];
        if(near&&used&&actor.phase==="air-j"&&animation){
          const hitGap=target.pose==="hurt"?Math.max(0,4-target.hurtAge):0;
          const warm=target.pose==="idle"||target.pose==="hurt"&&target.hurtAge>=1;
          const victim={...target,fighterId:"naruto",actorSymbol:737,grounded:!target.inAir,alive:true,
            cachedBodyFrame:warm?target.frame:null,actionState:target.actionState??0,actionLabel:target.actionLabel??"站立",
            hitGap,canBeHit:warm&&hitGap===0,allowLoseHP:true,defending:false,steel:false,hurtOverride:false,
            defenseRate:1,flatDefense:0,hpMax:1000};
          contact=resolveStockRukiaAirJContact({attacker:actor,victim,animationTick:animation,opposingPair:true,counterContact:false});
          if(contact){
            if(!isStockRukiaAirJContact(contact))throw new Error("Unowned original type4 hit");
            target={...target,hp:contact.hpAfter,pose:"hurt",frame:1033,hurtAge:0,hurtHold:15,
              actionState:21,actionLabel:"被打",vecX:contact.hurtVelocity.x,vecY:contact.hurtVelocity.y,dampingX:.1,dampingY:.5};
            freeze=3;
          }
        }
      }
      for(const event of events){
        if(event.type==="jump-request")kUsed=true;
        if(shadow&&event.type==="swing"&&event.frame===87)shadowClock=beginStockRukiaAirJShadow(shadowClock,next.receipt);
        if(shadow&&event.type==="land"&&used)shadowClock=stopStockRukiaAirJShadow(shadowClock,next.receipt);
        if(event.type==="idle")idle=stand.initialChildFrame;
        if(event.type==="swing"&&[71,72].includes(event.soundId))voices.play(event.soundId);
        if(Object.hasOwn(groundJumpFxSource,event.type)){
          const p=groundJumpFxSource[event.type];
          if(p.sound!==event.soundId||p.symbol!==event.effectId)throw new Error("Wrong signed Air J launch/landing");
          effects.push({key:event.type,age:0,x:actor.x,y:actor.y});voices.play(p.sound);
        }
      }
      if(contact){
        sparks.push({age:0,x:contact.hitCenter.x,y:contact.hitCenter.y,rotation:Math.trunc(Math.random()*360)});
        voices.play(3);
      }
      if(wasIdle&&actor.phase==="idle"&&animation)idle=idle%16+1;
      pending.push(Object.freeze({world,animation,k:held.jump,j:held.attack,used,frame:actor.frame,childFrame:actor.childFrame??null,
        x:actor.x,y:actor.y,facing:actor.facing,vecX:actor.vecX,vecY:actor.vecY,phase:actor.phase??actor.pose,inAir:actor.inAir===true,
        left:held.left,right:held.right,targetX:target.x,targetY:target.y,targetFrame:target.frame,hp:target.hp,events,
        ...(shadow?{shadow:readStockRukiaAirJShadow(shadowClock),shadowEvents:shadowStep.events}:{}),
        ...(near?{freeze,heldByFreeze:beforeFreeze>1,contact,fx:sparks.length?{source:690,frame:Math.max(1,sparks.at(-1).age)}:null}:{})}));
    },onPaint:paint,onResetInput:input.reset,
  });
  Object.defineProperty(window,"bvnRukiaAirJEvidence",{configurable:false,get:()=>Object.freeze({
    scope:near?"signed-rukia-gigai-near-air-j":"signed-rukia-gigai-far-air-j",actor:"rukia",symbol:499,target:"naruto",combatRosterAdmission:false,
    contactImplemented:!!near,groundShadowImplemented:false,shadowImplemented:!!shadow,
    ...(shadow?{shadowManifest:shadow.manifest}:{}),
    ...(near?{impactManifest:near.effect.manifest}:{}),airManifest:air.manifest,audioManifest:audioPack.manifest,painted,rows,
  })});
  function sync(){ready=!document.hidden;touch.setEnabled(ready);if(ready)loop.resume();else loop.pause();}
  if(near)for(const code of ["KeyA","KeyD"])controls.querySelector(`[data-key="${code}"]`).hidden=false;
  controls.hidden=false;canvas.setAttribute("aria-label",near?"BVN 3.3 露琪亚义骸空中普攻击中对照":"BVN 3.3 露琪亚义骸空中普攻远距对照");
  document.addEventListener("visibilitychange",sync,{signal:lifecycle.signal});
  window.addEventListener("pagehide",e=>{
    if(e.persisted)return;
    ready=false;loop.pause();touch.teardown();input.teardown();voices.destroy();stand.dispose();jump.dispose();air.dispose();
    for(const bitmap of Object.values(ground.images))bitmap.close();
    near?.dispose();shadow?.dispose();
    lifecycle.abort();
  },{signal:lifecycle.signal});
  paint();sync();
}
