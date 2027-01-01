// Pure scoped Mode40 Kon transaction; called only by the training world.
// The P1 actor owns FZ. This lane owns summon lifecycle and visual evidence,
// never audio transport, resource disposal, or a second simulated fighter.
import {createStockKonAssist,advanceStockKonAssist,applyStockKonPowerBuff,stepStockKonPowerBuff} from "./stock-kon-assist-state.mjs";
import {resolveStockKonStandingContact} from "./stock-kon-assist-contact.mjs";
import {applyLocalStockHurt} from "./local-duel-actors.mjs";

const freeze=Object.freeze,empty=freeze([]);
const visualLifetime=freeze({portal:10,flash:16,grant:16});
export const createTrainingKonLane=()=>freeze({actor:null,buff:null,held:false,contactEligible:false,
  visualEffects:empty,powerEffects:empty});
const event=(type,details)=>freeze({type,...details});
const award=(actor,q)=>({...actor,qi:Math.min(300,actor.qi+q)});
const exactFloor=a=>a?.active==="move"&&a.pose==="idle"&&a.frame===1&&a.cachedBodyFrame===1&&
  a.actionState===0&&a.alive===true&&a.grounded===true&&a.y===570&&a.vecX===0;
// FighterMcCtrler.renderFloorAction dispatches the held mode-0 assist
// before movement and attacks. FighterEventCtrl reuses the team's assister.
const groundedOwner=(a,independent,representativeRukia)=>(a.id==="ichigo"||independent&&a.id==="ichigo_wanjie"&&a.actorSymbol===1168||representativeRukia&&(a.id==="rukia"&&a.actorSymbol===499||a.id==="rukia_shijie"&&a.actorSymbol===952))&&
  a.alive&&a.grounded&&!a.inAir&&(a.actionState===0||a.actionState===20&&!a.defenseHiting);

export function beginTrainingKonWall(old,{input={},independent=false,representativeRukia=false,paused=false,effectAnimation=false}={}){
  let {actor,buff,contactEligible}=old;
  let visualEffects=[...old.visualEffects],powerEffects=[...old.powerEffects];
  const held=input.assist===true,events=[];
  let spawned=false,contact=null;
  const addEffect=(kind,{x,y,direct=1},list)=>list.push(freeze({kind,x,y,direct,age:0}));
  const ageEffects=(effects,limit)=>!effectAnimation?effects:effects.map(e=>freeze({...e,age:e.age+1}))
    .filter(e=>e.age<(limit[e.kind]??Infinity));
  function consume(next,owner){
    actor=next;
    for(const e of next.events){
      events.push(e);
      if(e.type==="kon-portal")addEffect("portal",e,visualEffects);
      if(e.type==="kon-cinematic-start")addEffect("flash",e,visualEffects);
      if(e.type==="kon-owner-power"){
        buff=applyStockKonPowerBuff(buff,{ownerId:"p1",attackRate:1});
        powerEffects=powerEffects.filter(p=>p.kind!=="sustain");
        addEffect("grant",{x:owner.x,y:owner.y},powerEffects);
        addEffect("sustain",{x:owner.x,y:owner.y,direct:owner.facing},powerEffects);
      }
    }
  }
  function renderOwnerBuff(owner){
    if(owner.slot!=="p1")return;
    buff=stepStockKonPowerBuff(buff,{ownerId:"p1",ownerRendered:true});
    if(buff?.finished)powerEffects=powerEffects.filter(effect=>effect.kind!=="sustain");
  }
  if(!paused){
    visualEffects=ageEffects(visualEffects,visualLifetime);
    powerEffects=ageEffects(powerEffects,visualLifetime);
    if(effectAnimation&&actor?.cinematic)
      consume(advanceStockKonAssist(actor,{source:"effect",animation:true}));
  }
  // An independently signed host can install the original contact into
  // its own Naruto hurt timeline without mixing the two actor formats.
  function standingContact(victim,world,otherContact=false){
    if(!world.animation||!actor?.active||!actor.hitActive||!contactEligible)return null;
    if(!exactFloor(victim)||otherContact){contactEligible=false;return null;}
    const hit=resolveStockKonStandingContact(actor,victim,{animation:true});
    if(!hit)return null;
    contactEligible=false;
    if(!independent&&hit.sourceFrame!==63)return null;
    contact=hit;return hit;
  }
  return {
    standingContact,
    pauseWorld:actor?.cinematic===true,
    get spawned(){return spawned;},
    renderExclusiveOwner:renderOwnerBuff,
    beforeActor(owner,opponent,keys,{allowSummon=true,sequential=false}={}){
      if(owner.slot!=="p1")return owner;
      renderOwnerBuff(owner);
      if(!allowSummon||!held||owner.fzqi<100||!groundedOwner(owner,independent,representativeRukia)||opponent.id!=="naruto")return owner;
      if(sequential&&(!exactFloor(owner)||keys.left||keys.right||keys.up||keys.down||keys.attack||keys.jump))return owner;
      spawned=true;
      contactEligible=true;
      events.push(event("kon-summon",{frame:2,owner:"p1",fzqiBefore:owner.fzqi,fzqiAfter:0}));
      consume(createStockKonAssist({ownerId:"p1",x:owner.x,y:owner.y,direct:owner.facing}));
      return {...owner,fzqi:0};
    },
    afterActor(actor,animation){
      // Pre-animation FighterMain.render clamps FZ, then renderFzQi adds .2.
      if(actor.slot!=="p1")return actor;
      const fzqi=Math.min(100,actor.fzqi),after=fzqi+(animation&&fzqi<100?.2:0);
      return after===actor.fzqi?actor:{...actor,fzqi:after};
    },
    beforeContacts(pair,world){
      if(actor?.active&&!actor.cinematic&&world.animation)
        consume(advanceStockKonAssist(actor,{source:"world",animation:true}),pair.p1);
      return {konOwnerBuff:buff,suppressContacts:actor?.cinematic===true};
    },
    afterContacts(pair,world){
      // Earlier unsupported geometry/authored contacts must never be
      // recast as a later standing hit in this narrow signed route.
      const hit=standingContact(pair.p2,world,!!pair.contacts?.length),victim=pair.p2;
      if(!hit)return pair;
      return {...pair,p1:award(pair.p1,hit.ownerQiDelta),
        p2:award(applyLocalStockHurt(victim,hit),hit.targetQiDelta),freeze:hit.freeze,contacts:freeze([hit])};
    },
    finish(owner){
      powerEffects=powerEffects.map(e=>e.kind==="sustain"?freeze({...e,x:owner.x,y:owner.y}):e);
      const state=freeze({actor,buff,held,contactEligible,visualEffects:freeze(visualEffects),powerEffects:freeze(powerEffects)});
      return freeze({state,evidence:freeze({frame:actor?.frame??null,visible:actor?.visible===true,black:actor?.cinematic===true,
        cinematic:actor?.cinematic===true,x:actor?.x??null,y:actor?.y??null,direct:actor?.direct??null,
        buff,events:freeze(events),contact,spawned,visualEffects:state.visualEffects,powerEffects:state.powerEffects})});
    },
  };
}
