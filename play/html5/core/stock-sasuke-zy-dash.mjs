// Cursed Sasuke #966 has a bespoke ground dash: move/stopMove, no dash or dashStop callbacks.
// Invulnerability stays set by doDash until idle; no cross or generic effects.
import {isOriginalArcadeCandidateDash} from "./original-arcade-candidate-dash.mjs";
import {resolveStagePosition,XIANSHI_STAGE} from "./xianshi-stage.mjs";
import {advanceStockWalkPosition} from "./stock-walk.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {isSasukeZyChainClock} from "./stock-sasuke-zy-first-j.mjs";
import {sasukeZyDownJGrant} from "./stock-sasuke-zy-down-j.mjs";
import {sasukeZyUpJGrant} from "./stock-sasuke-zy-up-j.mjs";
import {sasukeZyGroundUGrant} from "./stock-sasuke-zy-ground-u.mjs";
function dashSource(a,e){
 if(a.active==="move")return a.actionState===0&&["idle","walk"].includes(a.pose);
 if(!e||a.move?.jumpState||a.vecY!==0)return false;
 const s=({ "candidate-j":a.candidateJ,"zy-up-j":a.zyUpJ,"zy-down-j":a.zyDownJ,"zy-ground-u":a.zyGroundU })[a.active];
 if(!s||s.frame!==a.frame||s.actionLabel!==a.actionLabel||s.facing!==a.facing)return false;
 if(a.active==="candidate-j")return isSasukeZyChainClock(s)&&(s.actionLabel==="砍2"&&s.frame>=160&&s.frame<167||s.actionLabel==="砍3"&&s.frame>=193&&s.frame<201);
 return a.active==="zy-up-j"?sasukeZyUpJGrant(e.zyUpJ,s,"dash"):a.active==="zy-down-j"?sasukeZyDownJGrant(e.zyDownJ,s,"dash"):sasukeZyGroundUGrant(e.zyGroundU,s,"dash");
}
const F=Object.freeze,live=new WeakSet(),receipts=new WeakSet();
const own=s=>{live.add(s);return F(s);};
export const isStockSasukeZyDash=s=>live.has(s)&&s.active==="dash";
export const isStockSasukeZyDashReceipt=r=>receipts.has(r);
const event=(type,a,frame=a.frame)=>F({type,frame,seat:2,x:a.x,y:a.y,facing:a.facing});
function finish(s,events){
 const actor=own(s),r=F({fighter:"sasuke_zy",seat:2,frame:events.at(-1)?.type==="dash-idle"?30:s.frame,
  phase:s.active==="move"?"idle":s.frame<22?"startup":s.frame<25?"motion":"brake",events:F(events)});
 receipts.add(r);return F({actor,receipt:r});
}
function animation(s,{animation},events){
 if(!animation)return finish(s,events);
 s={...stepStockGuardEnergyAnimation(s),frame:s.frame+1,cachedBodyFrame:s.frame+1};
 if(s.frame===20){
  events.push(event("dash-sound",s));
 }else if(s.frame===22){
  s={...s,vecX:80*s.facing,dampingX:0};events.push(event("dash-move",s));
 }else if(s.frame===25){
  s={...s,vecX:0,dampingX:0};events.push(event("dash-stop-move",s));
 }else if(s.frame===30){events.push(event("dash-idle",s));s={...s,frame:1,pose:"idle",active:"move",actionLabel:"站立",actionState:0,
  cachedBodyFrame:1,vecX:0,vecY:0,dampingX:0,dampingY:0,isApplyG:true,isCross:false,isDashing:false,canBeHit:true,isAllowBeHit:true,bishaGranted:false,bishaUpGranted:false,bishaSuperGranted:false,idleFrame:3};}
 return finish(s,events);
}
const physics=(a,{stage=XIANSHI_STAGE,camera,speedPlus=.5}={})=>{
 const sc=camera?.targetRect?{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}:camera;
 const fixed=resolveStagePosition({...a,isFighter:true},{stage,camera:sc,speedPlus});
 return {...advanceStockWalkPosition(fixed,{speedPlus}),grounded:!fixed.inAir};
};
export function enterSasukeZyDash(pack,a,input,opts={}){
 if(!isOriginalArcadeCandidateDash(pack,"sasuke_zy")||opts.enabled===false||a?.id!=="sasuke_zy"||a.slot!=="p2"||a.actorSymbol!=null&&a.actorSymbol!==966||
  !a.alive||!a.grounded||!dashSource(a,opts.entry)||
  input?.dash!==true||input.down||input.attack||input.skill||input.super||input.assist||
  !Number.isFinite(a.energy)||(a.energy<20&&a.energyOverLoad)||a.dashUsed===true)return null;
 const p=physics(a,opts);if(!p.grounded)return null;
 const facing=Number(input.right===true)-Number(input.left===true)||a.facing;
 const energy=p.energy-20,s={...p,frame:18,active:"dash",pose:"dash",actionLabel:"瞬步",actionState:15,facing,vecX:0,vecY:0,dampingX:0,dampingY:0,
  energy:Math.max(0,energy),energyMax:p.energyMax??100,energyOverLoad:p.energyOverLoad||energy<0,energyCooldown:24,
  cachedBodyFrame:null,steelBody:false,isDashing:false,isCross:false,isApplyG:false,canBeHit:false,isAllowBeHit:false,bishaGranted:false,bishaUpGranted:false,bishaSuperGranted:false,dashUsed:true};
 return animation(s,opts,[event("dash-enter",s)]);
}
export function stepSasukeZyDash(pack,s,opts={}){
 if(!isOriginalArcadeCandidateDash(pack,"sasuke_zy")||!isStockSasukeZyDash(s))throw Error("Expected owned SasukeZy source dash");
 if(opts.worldRan===false)return F({actor:s,receipt:null});
 // The dash owns motion, not the entire fight snapshot. A previously fired
 // #615 can hit during F22; retain its live Qi, HP, children and stage pushes.
 const a=opts.host;
 if(a&&(a.zyDash!==s||a.id!==s.id||a.slot!==s.slot||a.active!=="dash"||a.frame!==s.frame||a.facing!==s.facing))throw Error("Mismatched live Cursed Sasuke dash");
 const p=physics(a?{...a,zyDash:null,zyDashReceipt:null}:s,opts);
 if(!p.grounded)return null; // This independent proof owns ground only.
 const direction=Math.sign(p.vecX);p.vecX=direction*Math.max(0,Math.abs(p.vecX)-(p.dampingX??0));
 return animation(p,opts,[]);
}
