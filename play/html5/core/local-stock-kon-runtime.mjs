import {isVerifiedOriginalKonActor,findOriginalKonActorCell} from "./original-kon-actor.mjs";
import {isVerifiedOriginalKonAudio} from "./original-kon-audio.mjs";
import {createStockKonAudio} from "./stock-kon-audio.mjs";
import {isVerifiedOriginalKonEffects,readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {isVerifiedOriginalKonOwnerBuffEffects,readOriginalKonOwnerBuffEffectFrame} from "./original-kon-owner-buff-effects.mjs";
import {createStockKonAssist,advanceStockKonAssist,applyStockKonPowerBuff,stepStockKonPowerBuff} from "./stock-kon-assist-state.mjs";
import * as contactApi from "./stock-kon-assist-contact.mjs";
import {applyLocalStockHurt} from "./local-duel-actors.mjs";
import {applyStockGuardContact,ICHIGO_GUARD_PROFILE} from "./stock-guard.mjs";
import {resolveXianshiStage,XIANSHI_STAGE} from "./xianshi-stage.mjs";

const roof=XIANSHI_STAGE.floors[0];
const onLeftRoof=a=>a.platformContact===roof&&a.inAir===false&&a.y===roof.y&&a.x>roof.xFrom&&a.x<roof.xTo;
const settledGuard=a=>a?.active==="guard"&&a.actionState===20&&a.pose==="guard"&&
  a.guardProfile===ICHIGO_GUARD_PROFILE&&a.frame===ICHIGO_GUARD_PROFILE.hold&&a.cachedBodyFrame===a.frame&&
  a.defenseActive&&a.isDefensing&&!a.defenseHiting&&a.hitGap===0;

function staysOnLeftRoof(owner,summon){
  if(!onLeftRoof(owner)||owner.pose!=="idle"||owner.frame!==1||
    owner.vecX!==0||owner.vecY!==0)return false;
  // Kon has gravity too. An offset birth outside the roof would fall or be
  // wall-clamped; the current stationary actor does not model those cases.
  const placed=resolveXianshiStage(summon);
  return placed.x===summon.x&&placed.platformContact===roof;
}

/** Private first-form P1 Kon trial, not permanent assist selection/rematch. */
export function createLocalStockKonRuntime(actorPack,audioPack,effectPack=null,{guard=false,power=false,buffPack=null,getSfxGain,leftRoof=false,independent=false,disposePacks=true}={}){
  if(!isVerifiedOriginalKonActor(actorPack)||!isVerifiedOriginalKonAudio(audioPack))
    throw new TypeError("Original Kon resources must be admitted together");
  if(effectPack&&!isVerifiedOriginalKonEffects(effectPack))throw new TypeError("Original Kon effect pack required");
  if(buffPack&&(!power||!isVerifiedOriginalKonOwnerBuffEffects(buffPack)))throw new TypeError("Original Kon owner effect pack required");
  const audio=createStockKonAudio(audioPack,{getSfxGain});
  let kon=null,fzqi=100,buff=null,events=[],lastHit=null,effects=[],ownerEffects=[];
  let roofHurt=null; // Follow only the actual defender hit by this instance of Kon.
  function consume(next,owner){
    kon=next;
    for(const e of next.events){
      events.push(e);audio.playEvent(e);
      if(effectPack&&(e.type==="kon-portal"||e.type==="kon-cinematic-start"))
        effects.push({kind:e.type==="kon-portal"?"portal":"flash",x:e.x,y:e.y,age:0});
      if(e.type==="kon-owner-power"){
        buff=applyStockKonPowerBuff(buff,{ownerId:"p1",attackRate:1});
        if(buffPack&&owner)ownerEffects.push({kind:"grant",x:owner.x,y:owner.y,direct:1,age:0},
          {kind:"sustain",x:owner.x,y:owner.y,direct:owner.facing,age:0});
      }
    }
  }
  function beforeWorld(world,state){
    events=[];lastHit=null;
    if(effectPack&&world.animation)effects=effects.filter(e=>++e.age<effectPack.manifest.effects[e.kind].removeAtAnimateCallback);
    if(buffPack)ownerEffects=ownerEffects.filter(e=>{
      if(world.animation)e.age++;
      if(e.kind==="sustain"){
        if(buff?.finished)return false;
        e.x=state.p1.x;e.y=state.p1.y;
      }
      return readOriginalKonOwnerBuffEffectFrame(buffPack,e.kind,e.age,{buffFinished:!!buff?.finished})!==null;
    });
    if(kon?.cinematic&&world.animation)consume(advanceStockKonAssist(kon,{source:"effect",animation:true}));
    return !!kon?.cinematic;
  }
  function driveWorld(state,keys,actionEnabled,ownerBefore=null){
    const owner=state.p1;
    buff=stepStockKonPowerBuff(buff,{ownerId:"p1",ownerRendered:true});
    // Original FighterMcCtrler.renderAssist precedes defense dispatch and
    // explicitly accepts actionState 0 or 20. Admit the signed settled
    // Ichigo guard, not block-stun (_action.isDefenseHiting), hurt or air.
    const holdingGuard=independent&&settledGuard(ownerBefore)&&settledGuard(owner)&&keys.down;
    const neutral=owner.active==="move"&&owner.actionState===0&&!keys.down;
    const ready=actionEnabled&&owner.id==="ichigo"&&owner.alive&&(neutral||holdingGuard)&&
      owner.grounded&&state.p2.id==="naruto"&&!keys.up&&!keys.attack&&!keys.jump&&!state.contacts?.length;
    const ground=owner.y===XIANSHI_STAGE.playerBottom;
    if((independent||!kon?.active)&&fzqi>=100&&keys.assist&&ready&&(ground||leftRoof)){
      const summon=createStockKonAssist({ownerId:"p1",x:owner.x,y:owner.y,direct:owner.facing});
      if(!ground&&!staysOnLeftRoof(owner,summon))return;
      fzqi=0;
      events.push(Object.freeze({type:"kon-summon",fzqiBefore:100,fzqiAfter:0,owner:"p1"}));
      consume(summon);
    }
    fzqi=Math.min(100,fzqi+(state.animation&&fzqi<100?.2:0));
    // FighterMain.render ticks the owner's buff before its F281 animation.
    // An appended Kon may grant a new buff later on this same callback.
    const projectileOwnerBuff=buff;
    if(kon?.active&&!kon.cinematic&&state.animation)consume(advanceStockKonAssist(kon,{source:"world",animation:true}),owner);
    return projectileOwnerBuff;
  }
  function afterWorld(before,state,keys,actionEnabled,p2Keys){
    if(state.tick===before.tick||state.phase!=="battle")return state;
    if(!power)driveWorld(state,keys,actionEnabled);
    const owner=state.p1;
    // Keep other attacks independent: only this Kon may continue its own
    // grounded, nonlethal hurt sequence on the verified left roof.
    if((independent?state.contacts.some(c=>c.target==="p2"):state.contacts.length)||!kon?.active||kon.cinematic){roofHurt=null;return state;}
    const rooftop=leftRoof&&kon.y===roof.y&&onLeftRoof(state.p2);
    const sameHurt=rooftop&&roofHurt===before.p2;
    roofHurt=sameHurt&&state.p2.active==="hurt"?state.p2:null;
    // The callback that exits hurt sets justHurtResume: idle is hittable on
    // the following animation callback, not the transition itself.
    if(sameHurt&&state.p2.active==="move")return state;
    const hit=contactApi.resolveStockKonStandingContact(kon,state.p2,{animation:state.animation,warmedHurt:!!roofHurt})??
      (guard?contactApi.resolveStockKonGuardContact?.(kon,state.p2,{animation:state.animation,guardHeld:p2Keys?.down===true}):null);
    if(!hit)return state;
    const addQi=(a,n)=>Math.min(300,(a.qi??0)+n);
    const defender=hit.kind==="block"?applyStockGuardContact({...state.p2,qi:state.p2.qi??0},hit):
      {...applyLocalStockHurt(state.p2,hit),qi:addQi(state.p2,hit.targetQiDelta)};
    if(!defender)return state;
    roofHurt=rooftop&&hit.kind==="hit"?defender:null;
    lastHit=hit;
    return {...state,p1:{...owner,qi:addQi(owner,hit.ownerQiDelta)},
      p2:defender,
      freeze:hit.freeze,contacts:Object.freeze([...state.contacts,hit])};
  }
  return Object.freeze({beforeWorld,afterWorld,unlock:audio.unlock,
    // ROUND_END locks input and HP, not the existing Assister or its owner buff.
    // The KO controller decides when the old pair actually renders again.
    advanceKoActor(state,animation){driveWorld({...state,animation},{},false);},
    beforeContacts:power?(pair,world,keys,ownerBefore)=>{
      // An already-running owner renders first; then appended Kon callbacks
      // (including F69) execute before the team's contact pass, as in AS3.
      const projectileOwnerBuff=driveWorld({...pair,animation:world.animation},keys,true,ownerBefore);
      return {projectileOwnerBuff,konOwnerBuff:buff,suppressContacts:!!kon?.cinematic};
    }:null,
    advanceRetainedBuff(state,effectAnimation,ownerRendered){
      beforeWorld({animation:effectAnimation},state);
      buff=stepStockKonPowerBuff(buff,{ownerId:"p1",ownerRendered});
      return !!buff&&!buff.finished||ownerEffects.length>0;
    },
    draw(world){
      if(kon?.visible){
        const c=findOriginalKonActorCell(actorPack,kon.frame);
        if(!c)throw new Error("Missing original Kon actor cel");
        world.save();
        try{world.translate(kon.x,kon.y);world.scale(kon.direct,1);
          world.drawImage(actorPack.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);}
        finally{world.restore();}
      }
      for(const e of effects){
        const row=readOriginalKonEffectFrame(effectPack,e.kind,e.age);
        const c=row?.cell;
        if(!c)continue;
        world.save();
        try{
          world.imageSmoothingEnabled=false;
          world.globalCompositeOperation=row.blendMode==="add"?"lighter":"source-over";
          world.drawImage(row.image,c.sx,c.sy,c.sw,c.sh,e.x+c.x,e.y+c.y,c.sw,c.sh);
        }finally{world.restore();}
      }
      for(const e of ownerEffects){
        const row=readOriginalKonOwnerBuffEffectFrame(buffPack,e.kind,e.age);
        if(!row?.cell)continue;
        const c=row.cell;
        world.save();
        try{
          world.translate(e.x,e.y);world.scale(e.direct,1);
          world.imageSmoothingEnabled=row.smoothing;
          world.globalCompositeOperation="lighter";
          world.drawImage(row.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);
        }finally{world.restore();}
      }
    },
    mapVisible:()=>!kon?.cinematic,
    // Source Assister.constructor/removeSelf set isAlive=false; goFight
    // only sets isAttacking. Kon F15/F30/F67/F69 never sets isAlive.
    witness:()=>Object.freeze({verified:true,sourceAlive:false,fzqi,frame:kon?.frame??null,visible:kon?.visible??false,
      x:kon?.x??null,y:kon?.y??null,direct:kon?.direct??null,black:!!kon?.cinematic,paused:!!kon?.cinematic,
      hitActive:!!kon?.hitActive,attacking:!!kon?.attacking,hit:lastHit,buff,
      visualEffects:Object.freeze(effects.map(e=>Object.freeze({kind:e.kind,frame:Math.max(1,e.age),x:e.x,y:e.y}))),
      powerEffects:Object.freeze(ownerEffects.map(e=>Object.freeze({kind:e.kind,age:e.age,x:e.x,y:e.y}))),
      events:Object.freeze([...events])}),
    clearActor({releaseOwner=false,retireAudio=false}={}){
      kon=null;roofHurt=null;events=[];lastHit=null;effects=[];
      if(releaseOwner){buff=null;ownerEffects=[];}if(retireAudio)audio.destroy();
    },
    destroy(){audio.destroy();if(disposePacks){actorPack.dispose();effectPack?.dispose?.();buffPack?.dispose?.();}},
  });
}
