import {isKenshinAirDashReceipt} from "./stock-ground-dash.mjs";
// Normal Kenshin, outer F2 #618. Only a live signed jump may spend the air hit.
import {stepStockGhost,isFirstGhostActive} from "./stock-first-ghost-step.mjs";
import {hasKenshinFreeAir,hasStockAirStrikeGrant,resumeJumpFromAction} from "./jump-preview-state.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
import {isOriginalKenshinAir} from "./original-stock-kenshin.mjs";
const clocks=new WeakMap();
const tk=Object.freeze({id:"tk",power:30,hitType:1,hitx:1,hity:7,hurtTime:300,hurtType:0,isBreakDef:false});

const tz=Object.freeze({id:"tz",power:80,hitType:7,hitx:10,hity:5,hurtTime:0,hurtType:1,isBreakDef:false});
export const isKenshinAirLanding=s=>clocks.has(s)&&s.landNow===true;
function enter(k,j){
 return {...k,phase:j?"air-j":"air-u",actionLabel:j?"跳砍":"跳招",actionState:j?10:11,frame:j?80:105,pose:"attack",
  vecX:0,vecY:0,dampingX:0,dampingY:0,isApplyG:true,jumpTimes:0,airHitTimes:0,
  jumping:false,falling:false,controllerOnFloor:false,horizontalAirGrant:false,
  bodyWarm:false,skillGrant:false,soundFrame:null,childTick:0,floorGrant:false,landNow:false,shine:false};
}
export function stepKenshinAir(pack,a,input,c){
 if(!isOriginalKenshinAir(pack)||a.id!=="kenshin"||a.slot!=="p2"||a.actorSymbol!==618||!a.alive)return null;
 const active=a.active==="kenshin-air",old=active?a.kenshinAir:a.move?.jumpState;
 const enabled=c.actionEnabled!==false;
 if(active){
  if(clocks.get(old)!==pack)return null;
 }else if(!enabled||a.active!=="move"||(!input.attack&&!input.skill)||!hasStockAirStrikeGrant(a.move,a.id)||a.frame!==old.frame)return null;
 if(c.worldRan===false)return a;
 const physics=stepStockJumpPhysics({...old,x:a.x,y:a.y,facing:a.facing},c);
 if(!active&&!physics.inAir)return null;
 // The touchFloor callback takes precedence over polling. An airborne J only
 // grants U at F91. It does not restore the consumed jump or air hit.
 const cancel=active&&enabled&&old.skillGrant&&input.skill;
 const n=!active||cancel?enter(physics,!active&&input.attack):{...physics,soundFrame:null,landNow:false,shine:false};
 if(n.floorGrant&&!n.inAir){
  Object.assign(n,{frame:128,phase:"floor",actionLabel:"跳招3",vecX:0,vecY:0,
   jumpTimes:2,airHitTimes:1,childTick:0,floorGrant:false,landNow:true,soundFrame:128});
 }
 if(enabled&&n.phase==="air-j")n.x+=(Number(!!input.right)-Number(!!input.left))*12*(c.speedPlus??.5);
 if(c.animation){
  n.frame++;n.bodyWarm=true;
  if(n.frame===82)n.soundFrame=82;
  if(n.frame===91)n.skillGrant=true;
  if(n.frame===106||n.frame===109)n.soundFrame=n.frame;
  if(n.frame===126)n.frame=110;
  if(n.frame===110)Object.assign(n,{vecY:24,floorGrant:true,childTick:0,actionLabel:"跳招2"});
  else if(n.floorGrant)n.childTick++;
  if(n.frame===129)n.shine=true;
  if(n.frame===130)n.actionState=40;
  if(n.frame===149)return {...a,...n,active:"idle",pose:"idle",frame:1,grounded:true,actionState:0,kenshinAir:null};
  if(n.frame===98){
   const move=resumeJumpFromAction(a.move,{...n,skillGrant:false},c.tick,{fromFrame:98,jumpTimes:0,deferLanding:true});
   return {...a,...move.actor,move,active:"move",pose:"jump",actionLabel:"落",actionState:0,
    grounded:!n.inAir,kenshinAir:null,cachedBodyFrame:null};
  }
 }
 clocks.set(n,pack);
 const qi=c.animation&&n.frame===106?Math.min(300,a.qi+5):a.qi;
 return {...a,...n,qi,kenshinAir:Object.freeze(n),active:"kenshin-air",candidateJ:null,
  grounded:!n.inAir,cachedBodyFrame:n.bodyWarm?n.frame:null};
}

const edges=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
export function sampleKenshinAir(pack,a,target){
 if(!isOriginalKenshinAir(pack)||clocks.get(a.kenshinAir)!==pack||a.cachedBodyFrame!==a.frame||
    a.frame!==a.kenshinAir.frame||!a.kenshinAir.bodyWarm||!target)return null;
 const marker=pack.attackArea(a.frame,a.x,a.y,a.facing);
 const rect=marker&&stockSecondJIntersection(edges(marker),edges(target));
 return rect?{hitVO:a.kenshinAir.phase==="air-j"?tk:tz,rect}:null;
}

// FighterMcCtrler.renderAirAction ends with directional ghost polling even
// inside an airborne attack or dash (after the hurt/controller early exits).
const vertical={requireAir:true,frames:{launch:48,fall:58},speed:12,children:type=>type==="up"?0:4};
export function stepKenshinAirGhost(actor,target,input,opts,entry){
 if(actor.id!=="kenshin"||actor.slot!=="p2"||(actor.actorSymbol!=null&&actor.actorSymbol!==618))return null;
 let a={...actor,actorSymbol:618};
 if(!isFirstGhostActive(a)){
  if(!a.inAir||a.grounded||!a.alive||!input.dash||!!input.up===!!input.down)return null;
  let p;
  if(a.active==="kenshin-air"&&isOriginalKenshinAir(entry?.kenshinAir)&&clocks.get(a.kenshinAir)===entry.kenshinAir&&
     a.kenshinAir.frame===a.frame&&["air-j","air-u"].includes(a.kenshinAir.phase)){
   p={...a.kenshinAir,horizontalAirGrant:a.kenshinAir.phase==="air-j"};
  }else if(a.active==="dash"&&a.airDash&&isKenshinAirDashReceipt(a.kenshinDash,entry)&&a.kenshinDash.frame===a.frame){
   p={...a.move.jumpState,vecX:a.vecX,vecY:a.vecY,dampingX:a.dampingX,dampingY:a.dampingY,
     isApplyG:a.isApplyG,gravity:a.gravity??a.move.jumpState.gravity,horizontalAirGrant:false};
  }else if(a.active!=="move"||a.frame!==a.move?.actor?.frame||!hasKenshinFreeAir(a.move))return null;
  // Preserve the actual physical and attack budgets. Do not retain an
  // interrupted F82 / F109 sound or emit a dash cue on the return to play.
  if(p)a={...a,active:"move",pose:"jump",airDash:false,isDashing:false,kenshinAir:null,kenshinDash:null,
    move:{...a.move,jumpState:p},gravityEnabled:true};
 }
 return stepStockGhost(a,target,input,{...opts,vertical});
}
