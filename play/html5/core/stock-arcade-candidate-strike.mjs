// Isolated original neutral J1 vs a genuinely rendered standing opponent, no trades or KO owner.
// Input, a real mission draw, a signed matching fighter pack and hit gates must all agree.
import {isStockArcadeCandidateFirstStage} from "./stock-arcade-mission.mjs";
import {isOriginalArcadeCandidateEntry} from "./original-arcade-candidate-entry.mjs";
import {readStockJAction,enterStockJAction,advanceStockJPosition,advanceStockJAction} from "./stock-j-action.mjs";
import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {enterStockSakuraJ1,stepStockSakuraJ1,readStockSakuraJ1Hit} from "./stock-sakura-j1.mjs";
import {enterSasukeFirstJ,stepSasukeFirstJ,sampleSasukeFirstJContact} from "./stock-sasuke-first-j.mjs";
const f=Object.freeze,live=new WeakSet(), flat=a=>({x:a.left,y:a.top,width:a.right-a.left,height:a.bottom-a.top}),
  edges=a=>({left:a.x,top:a.y,right:a.x+a.width,bottom:a.y+a.height});
const contacts=new WeakMap();
export function claimArcadeCandidateHit(hit,mission,entry,victim){const b=contacts.get(hit);if(!b||b.mission!==mission||b.entry!==entry||b.victim!==victim||!isOriginalArcadeCandidateEntry(entry))return false;contacts.delete(hit);return true;}
function wasStanding(a,id){
  return a?.id===id&&a.actorSymbol===({ichigo:642,sakura:629,sasuke:548})[id]&&a.grounded===true&&a.alive===true&&a.pose==="idle"&&
    a.frame===1&&a.actionState===0&&a.vecX===0&&a.vecY===0&&[a.x,a.y].every(Number.isFinite)&&[1,-1].includes(a.facing);
}
export function openArcadeCandidateStrike({mission,entry,seat,attacker,input,enabled,preempted}={}){
  if(!isStockArcadeCandidateFirstStage(mission)||mission.attackRate!==1||mission.hpRate!==1||!isOriginalArcadeCandidateEntry(entry,mission.p2.fighter)||
    ![1,2].includes(seat)||!wasStanding(attacker,seat===1?"ichigo":entry.id)||enabled!==true||preempted!==false||
    input?.attack!==true||["left","right","up","down","jump","dash","skill","super","assist","guard","catch"].some(k=>input[k]))return null;
  const id=attacker.id,flags={alive:true,grounded:true,preempted:false,enabled:true};
  let s=id==="ichigo"?(readStockJAction(attacker,input,flags)==="砍1"?enterStockJAction(attacker):null):
    id==="sakura"?enterStockSakuraJ1(attacker,input,flags):enterSasukeFirstJ(attacker,input,flags);
  if(!s)return null;
  let contacted=false,animation=false;
  const strike=f({read:()=>f({...s}),step({animationTick,worldRan}={}){
    if(!live.has(strike)||!isOriginalArcadeCandidateEntry(entry)||typeof animationTick!=="boolean"||typeof worldRan!=="boolean")return null;
    animation=animationTick&&worldRan;if(!worldRan)return s.frame;
    s=id==="ichigo"?advanceStockJAction(advanceStockJPosition(s),{animation}):id==="sakura"?
      stepStockSakuraJ1(s,{}, {animation,worldRan:true}):stepSasukeFirstJ(s,{animation,worldRan:true});
    if(s.pose==="idle")live.delete(strike);
    return s.frame;
  },contact(v,{hitEnabled,simultaneous,earlierContact}={}){
    if(!live.has(strike)||!isOriginalArcadeCandidateEntry(entry)||!animation||contacted||hitEnabled!==true||simultaneous!==false||earlierContact!==false||
      !wasStanding(v,seat===1?entry.id:"ichigo")||v.cachedBodyFrame!==1||v.y!==s.y||v.hitGap!==0||v.isAllowBeHit!==true||
      v.defending!==false||v.steel!==false||v.hurtOverride!==false||v.defenseRate!==1||v.flatDefense!==0||
      !Number.isFinite(v.hp)||v.hp<=0||!Number.isFinite(v.hpMax)||v.hp>v.hpMax)return null;
    let rect,vo;
    if(seat===1){
      if(!Number.isInteger(v.child)||v.child<1||v.child>entry.idleFrames)return null;
      const b=entry.id==="sakura"?entry.movement.body(v):entry.movement.bodyArea(v.frame,v.x,v.y,v.facing);
      const a=readStockFirstJFrame("ichigo",s.frame)?.attack;
      rect=a&&b&&stockSecondJIntersection(stockSecondJWorldRect(a,s),edges(b));vo=readStockFirstJHitVO("ichigo");
    }else if(id==="sakura"){
      const b=stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,v);
      const h=readStockSakuraJ1Hit(s,flat(b),{animationTick:true,opposed:true,hitGap:0,previousContact:false});rect=h?.rect;vo=h?.hit;
    }else{
      const h=sampleSasukeFirstJContact(s,{...v,fighterId:v.id,actionLabel:"站立"},{animationTick:true,opposingPair:true});rect=h?.rect;vo=h?.hitVO;
    }
    if(!rect||!vo)return null;
    contacted=true;
    const hit=f({attacker:id,target:v.id,frame:s.frame,rect:f({...rect}),hitVO:vo,power:vo.power,hpBefore:v.hp,hpAfter:Math.max(0,v.hp-vo.power),
      pushX:vo.hitx*s.facing,hurtTime:vo.hurtTime});
    contacts.set(hit,{mission,entry,victim:v});return hit;
  },retire:()=>live.delete(strike)});
  live.add(strike);return strike;
}
