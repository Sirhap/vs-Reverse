import {hasYinGroundDashAssistGrant} from "./stock-ground-dash.mjs";
import {hasYinDefenseGrant} from "./stock-yin-defense.mjs";
import {hasIkkakuGuardGrant} from "./stock-ikkaku-defense.mjs";
import {isOriginalStockNarutoReplacement} from "./original-stock-naruto-replacement.mjs";
import {hasKarinDefenseGrant} from "./stock-karin-defense.mjs";
import {hasDidalaDefenseGrant} from "./stock-didala-defense.mjs";
import {hasNeixuGuardGrant} from "./stock-ichigo-neixu-guard.mjs";
import {uryuuGuard} from "./stock-uryuu-defense.mjs";
import {hasCursedSasukeRecoveryGrant,hasSasukeXzGuardGrant} from "./stock-sasuke-xz-guard.mjs";
import {hasKenpachiGuardAssistGrant} from "./stock-kenpachi-guard.mjs";
import {hasUlquiorraDefenseGrant} from "./stock-ulquiorra-defense.mjs";
import {hasSasukeOwnGuardGrant} from "./stock-sasuke-own-guard.mjs";
import {hasChadDefenseSuperGrant} from "./stock-chad-defense.mjs";
// One independent Mode40 Garra lane. P2 actor owns FZ, fairly separate from
// assist, detached child, and effect clocks. No Kon/shared-assist runner.
import {createStockGarraAssist,advanceStockGarraAssist,
  createStockGarraDetached,advanceStockGarraDetached} from "./stock-garra-assist-state.mjs";
import {resolveStockGarraStandingContact} from "./stock-garra-assist-contact.mjs";
import {isRenjiGuardLive} from "./stock-renji-guard.mjs";
import {applyLocalStockHurt} from "./local-duel-actors.mjs";

const freeze=Object.freeze,empty=freeze([]);
const ages=freeze({portal:11,flash:16,hit:16});
export const createTrainingGarraLane=()=>freeze({actor:null,child:null,held:false,contactEligible:false,
  visualEffects:empty,shines:empty,shake:null,stageShiftY:0});
const event=(type,details)=>freeze({type,...details});
const award=(a,q)=>({...a,qi:Math.min(300,a.qi+q)});
const nativeReplacementOwner=(a,e)=>a?.id===e?.id&&isOriginalStockNarutoReplacement(e?.narutoReplacement);
const ownerReady=(a,k,renji,entry)=>renji&&(nativeReplacementOwner(a,entry)||["yin","ikkaku","renji","chad","ulquiorra","uryuu","kenpachi"].includes(a.id)||["ichigo_neixu","ichigo_zero"].includes(a.id)&&a.actorSymbol===729)?a.alive===true&&a.grounded===true&&(a.id!=="yin"||a.inAir!==true)&&
  (a.active==="move"&&a.actionState===0||hasYinGroundDashAssistGrant(a)||(hasYinDefenseGrant(a)||hasIkkakuGuardGrant(a)||hasKenpachiGuardAssistGrant(a)||isRenjiGuardLive(a)||hasChadDefenseSuperGrant(a)||hasUlquiorraDefenseGrant(a)||hasSasukeOwnGuardGrant(a)||hasSasukeXzGuardGrant(entry,a)||hasCursedSasukeRecoveryGrant(entry,a)||uryuuGuard.hasGrant(a)||hasNeixuGuardGrant(a)||hasKarinDefenseGrant(a)||hasDidalaDefenseGrant(a))&&a.actionState===20&&!a.defenseHiting):a.id==="naruto"&&a.active==="move"&&a.pose==="idle"&&a.frame===1&&
  a.cachedBodyFrame===1&&a.actionState===0&&a.alive===true&&a.grounded===true&&a.y===570&&a.vecX===0&&
  !k.left&&!k.right&&!k.up&&!k.down&&!k.attack&&!k.jump;

export function beginTrainingGarraWall(old,{
  input={},independent=false,representativeRukia=false,paused=false,effectAnimation=false,effectRandom=Math.random,renji=false,entry=null,
}={}){
  let {actor,child,shake,stageShiftY,contactEligible}=old;
  let visualEffects=[...old.visualEffects],shines=[...old.shines];
  const held=input.assist===true,events=[];
  let contact=null,spawned=false;
  const addEffect=(kind,{x,y},rotation=0)=>visualEffects.push(freeze({kind,x,y,rotation,age:0}));
  const addShine=(color,alpha,blend)=>shines.push(freeze({color,alpha,blend}));
  function consume(next){
    actor=next;
    for(const e of next.events){
      events.push(e);
      if(e.type==="garra-portal")addEffect("portal",e);
      if(e.type==="garra-cinematic-start")addEffect("flash",e);
      if(e.type==="garra-shine")addShine("#906038",16,"darken");
      if(e.type==="garra-detach")child=createStockGarraDetached(e);
    }
  }
  if(!paused){
    // Default medium FPS_SHINE_EFFECT30 loses 2% per 60Hz outer
    // callback, not per simulation/actor 30Hz tick.
    shines=shines.map(s=>freeze({...s,alpha:s.alpha-2})).filter(s=>s.alpha>5);
    if(effectAnimation){
      visualEffects=visualEffects.map(e=>freeze({...e,age:e.age+1})).filter(e=>e.age<ages[e.kind]);
      if(shake){
        stageShiftY=shake.power*shake.dir;
        const power=shake.power-Number(shake.age%2===0);
        if(power<1){shake=null;stageShiftY=0;}
        else shake=freeze({power,dir:-shake.dir,age:shake.age+1});
      }
      if(actor?.cinematic)consume(advanceStockGarraAssist(actor,{source:"effect",animation:true}));
    }
  }
  // Shared original F7 detached contact. Rukia's host owns a separate
  // signed standing/hurt timeline, so it supplies its actual actor body.
  function standingContact(victim,world,otherContact=false,rukiaActor=null){
    if(!world.animation||actor?.cinematic||!child?.hitActive||!contactEligible)return null;
    contactEligible=false;
    if(child.frame!==7||otherContact)return null;
    const hit=resolveStockGarraStandingContact(child,victim,{animation:true,rukiaActor:representativeRukia?rukiaActor:null});
    if(!hit)return null;
    contact=hit;
    const draw=effectRandom();
    if(!Number.isFinite(draw)||draw<0||draw>=1)throw new RangeError("Expected native Garra effect rotation sample");
    addEffect("hit",hit.hitCenter,Math.floor(draw*360));addShine("#ffffff",20,"lighter");
    shake=freeze({power:6,dir:1,age:0});
    return hit;
  }
  return {
    standingContact,
    pauseWorld:actor?.cinematic===true,
    get spawned(){return spawned;},
    beforeActor(owner,opponent,keys,{allowSummon=true}={}){
      // These verified owners use native held special(inputType,0), not justDown.
      const ready=independent?owner.id==="naruto"&&owner.alive===true&&owner.grounded===true&&!owner.inAir&&
        (owner.actionState===0||owner.actionState===20&&!owner.defenseHiting):ownerReady(owner,keys,renji,entry);
      if(!allowSummon||owner.slot!=="p2"||!held||(!independent&&old.held&&!nativeReplacementOwner(owner,entry)&&!["yin","ikkaku","uryuu","kenpachi"].includes(owner.id))||actor?.active||child?.active||owner.fzqi<100||
        !ready||!(opponent.id==="ichigo"||representativeRukia&&(opponent.id==="rukia"&&opponent.actorSymbol===499||opponent.id==="rukia_shijie"&&opponent.actorSymbol===952)))return owner;
      spawned=true;
      contactEligible=true;
      events.push(event("garra-summon",{frame:2,owner:"p2",fzqiBefore:owner.fzqi,fzqiAfter:0}));
      consume(createStockGarraAssist({ownerId:"p2",x:owner.x,y:owner.y,direct:owner.facing}));
      return {...owner,fzqi:0};
    },
    afterActor(actor,animation){
      if(actor.slot!=="p2")return actor;
      const fzqi=Math.min(100,actor.fzqi),after=fzqi+(animation&&fzqi<100?.2:0);
      return after===actor.fzqi?actor:{...actor,fzqi:after};
    },
    beforeContacts(pair,world){
      if(actor?.active&&!actor.cinematic&&world.animation){
        // Appended sprites render after P1/P2 but before body pushes. The
        // shared duel hook runs after pushes, so take the pre-push live X.
        const target={x:pair.p1.renderX??pair.p1.x};
        consume(advanceStockGarraAssist(actor,{source:"world",animation:true,target}));
      }
      // GameMainLogicCtrler consumes a live appended child vector: F44
      // initializes the child at F1 and advances it to F2 on that same wall.
      if(world.animation&&!actor?.cinematic&&child?.active)
        child=advanceStockGarraDetached(child,{animation:true});
      return {suppressContacts:actor?.cinematic===true};
    },
    afterContacts(pair,world){
      const hit=standingContact(pair.p1,world,!!pair.contacts?.length);
      if(!hit)return pair;
      return {...pair,p1:award(applyLocalStockHurt(pair.p1,hit),hit.targetQiDelta),
        p2:award(pair.p2,hit.ownerQiDelta),freeze:hit.freeze,contacts:freeze([hit])};
    },
    finish(){
      const state=freeze({actor,child,held,contactEligible,visualEffects:freeze(visualEffects),shines:freeze(shines),shake,stageShiftY});
      return freeze({state,evidence:freeze({frame:actor?.frame??null,visible:actor?.visible===true,black:actor?.cinematic===true,
        cinematic:actor?.cinematic===true,x:actor?.x??null,y:actor?.y??null,direct:actor?.direct??null,child,
        events:freeze(events),contact,spawned,visualEffects:state.visualEffects,shines:state.shines,stageShiftY})});
    },
  };
}
