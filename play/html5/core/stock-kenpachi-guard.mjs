// #503 ordinary defensive input. The shared controller owns its one-callback
// start delay, release delay, three native actor advances and energy semantics.
import {isOriginalKenpachiGuard} from "./original-stock-kenpachi.mjs";
import {isOriginalStockLightSlashGuard} from "./original-stock-light-slash-guard.mjs";
import {KENPACHI_GUARD_PROFILE as profile,createStockGuard,pollStockGuard,stepStockGuardAnimation,stockGuardRearHit,applyStockGuardContact} from "./stock-guard.mjs";
import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {createStockWalk,advanceStockWalkPosition} from "./stock-walk.mjs";
import {createJumpPreviewState} from "./jump-preview-state.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {appendStockHurtDamage} from "./stock-naruto-zhao3-victim.mjs";
const F=Object.freeze,grants=new WeakMap(),box=r=>r&&({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
const signed=e=>isOriginalKenpachiGuard(e?.kenpachiGuard)&&isOriginalStockLightSlashGuard(e?.kenpachiSlashGuard);
function idle(a){const stand=createStockWalk("kenpachi",a);return {...a,...stand,move:createJumpPreviewState(stand),active:"move",pose:"idle",frame:1,vecX:0,vecY:0,actionState:0,actionLabel:"站立",idleFrame:2,childFrame:0,cachedBodyFrame:null,justDefenseFrames:6,defenseActive:false,defenseHiting:false,isDefensing:false,defenseHit:null,kenpachiGuardGrant:null,kenpachiGuardHold:null,currentHurtDamage:0};}
export function hasKenpachiGuardGrant(e,a){return signed(e)&&a?.active==="guard"&&a.id==="kenpachi"&&a.actorSymbol===503&&a.slot==="p2"&&a.alive&&a.grounded&&!a.inAir&&a.actionState===20&&!a.defenseHiting&&a.pose==="guard"&&a.guardProfile===profile&&a.frame===a.kenpachiGuardGrant?.frame&&grants.get(a.kenpachiGuardGrant)===e;}
export const hasKenpachiGuardAssistGrant=a=>{const e=grants.get(a?.kenpachiGuardGrant);return !!e&&hasKenpachiGuardGrant(e,a);};
export const hasKenpachiGuardGroundGrant=(packs,a)=>{const e=grants.get(a?.kenpachiGuardGrant);return e?.kenpachiGround===packs&&hasKenpachiGuardGrant(e,a);};
export const leaveKenpachiGuard=()=>({kenpachiGuardGrant:null,defenseActive:false,defenseHiting:false,isDefensing:false,defenseHit:null,defenseHold:0});
export function stepKenpachiGuard(e,a,input,c){
 if(!signed(e)||a?.id!=="kenpachi"||a.actorSymbol!==503||a.slot!=="p2"||c.mode!==40)return null;
 const camera={zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},position=()=>advanceStockWalkPosition(resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera}));
 if(a.kenpachiGuardHold!=null){const n={...position(),vecX:Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-.1)};if(!c.animation)return n;
  const left=a.kenpachiGuardHold-1,gap=Math.max(0,a.hitGap-1);if(left<0)return {...idle(n),canBeHit:false,isAllowBeHit:false,kenpachiGuardResume:true};
  const frame=Math.min(1067,a.frame+1);return {...n,frame,cachedBodyFrame:frame,kenpachiGuardHold:left,hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0};}
 if(a.active!=="guard"&&!(c.actionEnabled!==false&&a.active==="move"&&!a.move?.jumpState&&a.grounded&&input.down&&!input.up&&!input.attack&&!input.skill&&!input.super&&!input.jump&&!input.assist))return null;
 const p=position();let n=a.active==="guard"?p:{...p,...createStockGuard(p,{profile}),justDefenseFrames:a.justDefenseFrames??0};n.vecX=Math.sign(n.vecX)*Math.max(0,Math.abs(n.vecX)-(n.dampingX??0));
 n=pollStockGuard(n,input,{enabled:c.actionEnabled!==false});if(c.animation){const {energy,energyCooldown,energyOverLoad}=n;n={...stepStockGuardAnimation(n,input,{enabled:c.actionEnabled!==false}),energy,energyCooldown,energyOverLoad};}
 if(n.pose==="idle")return idle(n);const key=F({frame:n.frame});grants.set(key,e);return {...n,active:"guard",kenpachiGuardGrant:key,isAllowBeHit:n.canBeHit,cachedBodyFrame:c.animation?n.frame:a.cachedBodyFrame};
}
export function resolveKenpachiGuard(e,sample,owner,victim){
 if(!signed(e)||sample?.hitVO!==readStockFirstJHitVO("ichigo")||victim.id!=="kenpachi"||victim.slot!=="p2"||victim.actorSymbol!==503||!Number.isFinite(victim.hp)||victim.hp<=2||!Number.isFinite(victim.energy)||victim.energy<0||owner.id!=="ichigo"||owner.slot!=="p1"||!owner.alive||owner.active!=="attack"||owner.actionLabel!=="砍1"||owner.frame!==owner.cachedBodyFrame||victim.active!=="guard"||grants.get(victim.kenpachiGuardGrant)!==e||victim.frame!==victim.kenpachiGuardGrant?.frame||victim.guardProfile!==profile||!victim.alive||!victim.defenseActive||victim.cachedBodyFrame!==victim.frame||victim.canBeHit!==true||victim.isAllowBeHit===false||victim.hitGap>0||stockGuardRearHit(victim,owner))return null;
 const marker=readStockFirstJFrame("ichigo",owner.frame)?.attack,body=e.kenpachiGuard.bodyArea(victim.frame,victim.x,victim.y,victim.facing),r=marker&&body&&stockSecondJIntersection(stockSecondJWorldRect(marker,owner),box(body));
 if(!r||!sample.rect||["x","y","width","height"].some(k=>Math.abs(r[k]-sample.rect[k])>1e-9))return null;
 const broken=victim.energy<8,x=(broken?5:3)*owner.facing,c=F({id:"k1",attacker:"p1",target:"p2",sourceFrame:owner.frame,kind:broken?"break":"block",hitVO:sample.hitVO,hitType:1,hpBefore:victim.hp,hpAfter:Math.max(0,victim.hp-(broken?6:2)),chip:2,extraChip:broken?4:0,energyCost:8,energyBefore:victim.energy,energyAfter:Math.max(0,victim.energy-8),victimQiGain:3.2,hitGap:4,holdAnimation:broken?42:5,vectorX:x,dampingX:broken?.1:1,hitRect:F(r),hitCenter:F({x:r.x+r.width/2,y:r.y+r.height/2}),facing:owner.facing,hurtVelocity:F({x,y:0})});
 const n=broken?{...victim,...leaveKenpachiGuard(),hp:c.hpAfter,energy:0,energyCooldown:24,energyOverLoad:false,qi:Math.min(300,victim.qi+3.2),currentHurtDamage:appendStockHurtDamage(victim,c),active:"candidate-hurt",pose:"hurt",frame:1060,cachedBodyFrame:null,actionState:21,actionLabel:"被打",kenpachiGuardHold:42,vecX:x,vecY:0,dampingX:.1,dampingY:0,hitGap:4,canBeHit:false,isAllowBeHit:false}:applyStockGuardContact(victim,c);
 return n?{actor:{...n,isAllowBeHit:false},contact:c}:null;
}
