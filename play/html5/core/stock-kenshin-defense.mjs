import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
// #618 own defense, source FighterMcCtrler idle()/setAllAct versus
// setMoveAction and setDefenseAction; no unowned pose can grant down J/U.
import {isOriginalKenshinEncounter,isOriginalKenshinDownU,isOriginalKenshinGuardMedia} from "./original-stock-kenshin.mjs";
import {KENSHIN_GUARD_PROFILE,createStockGuard,pollStockGuard,stepStockGuardAnimation,stockGuardRearHit,stockLightGuardLoss,applyStockGuardContact} from "./stock-guard.mjs";
import {advanceStockWalkPosition} from "./stock-walk.mjs";
import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,grants=new WeakMap();
export const isKenshinDefenseEntry=e=>e?.id==="kenshin"&&isOriginalKenshinEncounter(e.reactions)&&isOriginalKenshinDownU(e.kenshinDownU)&&isOriginalKenshinGuardMedia(e.kenshinGuard);
const current=(e,a)=>isKenshinDefenseEntry(e)&&a?.id==="kenshin"&&a.slot==="p2"&&a.actorSymbol===618&&a.alive&&a.grounded&&!a.inAir&&a.active==="kenshin-guard"&&
 a.actionState===20&&a.guardProfile===KENSHIN_GUARD_PROFILE&&grants.get(a.kenshinDefenseGrant)===e&&a.kenshinDefenseGrant.frame===a.frame&&
 (a.pose==="guard"&&a.frame>=828&&a.frame<=831||a.pose==="guard-recovery"&&a.frame===837);
export const hasKenshinDefenseGrant=(e,a)=>current(e,a)&&!a.defenseHiting;
export const clearKenshinDefense=a=>({...a,kenshinDefenseGrant:null,kenshinDefenseBreak:null,guardProfile:null,defenseActive:false,defending:false,isDefensing:false,defenseHiting:false,defenseHold:0,defenseHit:null});
export function stepKenshinDefense(e,a,input,c,fixed,clear){
 if(!isKenshinDefenseEntry(e)||a.id!=="kenshin"||a.slot!=="p2"||c.mode!==40||!a.alive||!a.grounded)return null;
 if(a.kenshinDefenseBreak!=null&&a.active==="kenshin-guard-break"){
  const moved=advanceStockWalkPosition(fixed),age=a.kenshinDefenseBreak+Number(c.animation),gap=Math.max(0,a.hitGap-Number(c.animation));
  if(age>42)return {...clear(clearKenshinDefense(moved)),justDefenseFrames:6,canBeHit:false,isAllowBeHit:false,kenshinGuardResume:true};
  return {...moved,kenshinDefenseBreak:age,vecX:Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-.1),frame:845+Math.min(age,7),cachedBodyFrame:c.animation?845+Math.min(age,7):a.cachedBodyFrame,hitGap:gap,canBeHit:!gap,isAllowBeHit:!gap};
 }
 const guarding=current(e,a),dropInput=input.down&&input.jump&&!input.super,
  lowerJ=input.down&&input.attack&&!input.super,lowerU=input.down&&input.skill&&!input.super,lower=lowerJ||lowerU;
 // Standing and walking own upper grants. Standing and actual guarding
 // also own lower grants; walking first enters defense if down is held.
 if(!guarding&&(c.actionEnabled===false||a.active!=="move"||a.move?.jumpState||!input.down||input.super||
    input.assist||input.up&&(input.attack||input.skill)||lower&&a.pose!=="walk"))return null;
 if(guarding&&c.actionEnabled!==false&&hasKenshinDefenseGrant(e,a)&&lower)return {grant:lowerJ?"down-j":"down-u"};
 if(!guarding&&(a.pose!=="idle"&&a.pose!=="walk"||fixed.inAir))return null;
 if(dropInput&&c.actionEnabled!==false&&(!guarding||hasKenshinDefenseGrant(e,a))&&c.stage===XIANSHI_STAGE&&!fixed.inAir&&!fixed.isTouchBottom&&XIANSHI_STAGE.floors.includes(fixed.platformContact))return {grant:"roof-drop"};
 const moved=advanceStockWalkPosition(fixed);
 let seed=guarding?moved:{...moved,...createStockGuard(moved,{profile:KENSHIN_GUARD_PROFILE}),justDefenseFrames:a.justDefenseFrames??0};
 seed={...seed,vecX:Math.sign(seed.vecX)*Math.max(0,Math.abs(seed.vecX)-(seed.dampingX??0))};
 let n=pollStockGuard(seed,input,{enabled:c.actionEnabled!==false});
 if(c.animation)n=stepStockGuardAnimation(n,input,{enabled:c.actionEnabled!==false});
 if(n.pose==="idle")return {...clear(clearKenshinDefense(n)),justDefenseFrames:6};
 const grant=F({frame:n.frame});grants.set(grant,e);
 return {...n,active:"kenshin-guard",kenshinDefenseGrant:grant,defending:n.defenseActive,isAllowBeHit:n.canBeHit,cachedBodyFrame:c.animation?n.frame:a.cachedBodyFrame};
}
// Canonical P1 local actors omit actorSymbol until a signed profile is applied;
// reject an explicit different symbol, and always sample the canonical #642 frame.
export function readIchigoJAgainstKenshinDefense(e,a,b){
 if(!isKenshinDefenseEntry(e)||!(current(e,b)||b.active==="kenshin-guard-break"&&b.kenshinDefenseBreak!=null)||a.id!=="ichigo"||a.slot!=="p1"||a.actorSymbol!=null&&a.actorSymbol!==642||a.active!=="attack"||a.actionLabel!=="砍1"||
  a.cachedBodyFrame!==a.frame||b.cachedBodyFrame!==b.frame||!a.alive||!b.alive||!b.grounded||b.hitGap||b.canBeHit===false||b.isAllowBeHit===false)return null;
 const mark=readStockFirstJFrame("ichigo",a.frame)?.attack,body=e.reactions.bodyArea(b.frame,b.x,b.y,b.facing);
 if(!mark||!body)return null;
 const rect=stockSecondJIntersection(stockSecondJWorldRect(mark,a),{left:body.x,top:body.y,right:body.x+body.width,bottom:body.y+body.height});
 return rect?{hitVO:readStockFirstJHitVO("ichigo"),rect}:null;
}
export function resolveKenshinDefense(e,s,a,b){
 if(!current(e,b)||!b.defenseActive||stockGuardRearHit(b,a))return null;
 const hit=readIchigoJAgainstKenshinDefense(e,a,b);if(!hit||hit.hitVO!==s.hitVO||!["x","y","width","height"].every(k=>hit.rect[k]===s.rect[k]))return null;
 const v=s.hitVO,loss=stockLightGuardLoss(v.power,b.hp,b.energy);if(!loss||loss.hpAfter<=0)return null;
 const {chip,energyCost,breakGuard,extraChip,hpAfter,energyAfter}=loss,x=(breakGuard?Math.max(5,Math.min(10,v.hitx)):v.hitx)*a.facing,r=s.rect;
 const h=F({id:v.id,attacker:"p1",target:"p2",kenshinOwnGuard:true,sourceFrame:a.frame,kind:breakGuard?"break":"block",hitVO:v,hitType:v.hitType,effectType:1,
  hpBefore:b.hp,hpAfter,chip,extraChip,energyCost,energyBefore:b.energy,energyAfter,victimQiGain:v.power*.08,hitGap:4,holdAnimation:breakGuard?42:5,vectorX:x,dampingX:breakGuard?.1:1,hitRect:F(r),hitCenter:F({x:r.x+r.width/2,y:r.y+r.height/2}),facing:a.facing,hurtVelocity:F({x,y:0})});
 const actor=breakGuard?{...clearKenshinDefense(b),active:"kenshin-guard-break",pose:"hurt",frame:845,cachedBodyFrame:null,actionLabel:"被打",actionState:21,kenshinDefenseBreak:0,hitGap:4,hp:hpAfter,energy:0,energyCooldown:24,energyOverLoad:false,qi:Math.min(300,b.qi+h.victimQiGain),vecX:x,vecY:0,dampingX:.1,dampingY:0,canBeHit:false}:applyStockGuardContact(b,h);
 return actor?{actor:{...actor,isAllowBeHit:false},contact:h}:null;
}
