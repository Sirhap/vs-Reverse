// #642 native guard against signed #524 root markers and the signed original bombs.
import {isOriginalChadGuard} from "./original-stock-chad-guard.mjs";
import {isVerifiedOriginalStockIchigoGuard} from "./original-stock-ichigo-guard.mjs";
import {isOriginalStockLightSlashGuard} from "./original-stock-light-slash-guard.mjs";
import {isOriginalStockHeavySlashGuard} from "./original-stock-heavy-slash-guard.mjs";
import {isOriginalFireGuard} from "./original-stock-fire-guard.mjs";
import {readDidalaFirstJHitVO,readDidalaChainHitVO,readDidalaDirectionJHitVO,readDidalaDownUHitVO} from "./stock-didala-first-j.mjs";
import {sampleDidalaAir} from "./stock-didala-air.mjs";
import {collideDidalaBomb} from "./stock-didala-bombs.mjs";
import {readDidalaBishaHitVO} from "./stock-didala-bisha.mjs";
import {readDidalaBishaUpHitVO} from "./stock-didala-bisha-up.mjs";
import {readDidalaBishaSuperHitVO} from "./stock-didala-bisha-super.mjs";
import {readStockGuardBody,ICHIGO_GUARD_PROFILE} from "./stock-guard.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
export const isDidalaIchigoGuardEntry=e=>e?.id==="didala"&&isOriginalChadGuard(e.didalaIchigoGuard)&&isVerifiedOriginalStockIchigoGuard(e.ichigoGuard)&&e.ichigoGuard===e.didalaIchigoGuard.actor&&isOriginalStockLightSlashGuard(e.didalaSlashGuard)&&isOriginalStockHeavySlashGuard(e.didalaHeavySlashGuard)&&isOriginalFireGuard(e.didalaFireGuard);
const edges=r=>r&&{left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height};
const same=(s,h)=>!!h&&h.hitVO===s.hitVO&&["x","y","width","height"].every(k=>Math.abs(h.rect[k]-s.rect[k])<1e-8);
export function didalaGuardSource(e,s,a,b){
 if(!isDidalaIchigoGuardEntry(e)||a?.slot!=="p2"||a.id!=="didala"||!a.alive||a.actorSymbol!=null&&a.actorSymbol!==524||b?.slot!=="p1"||b.id!=="ichigo"||b.actorSymbol!==642||b.guardProfile!==ICHIGO_GUARD_PROFILE||!b.alive||b.cachedBodyFrame!==b.frame||b.hitGap>0||b.canBeHit===false||b.isAllowBeHit===false||!s?.rect)return null;
 const r=stockSecondJWorldRect(readStockGuardBody(b.frame,b.guardProfile),b),target=r&&{x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top};if(!target)return null;
 if(s.detachedSymbol!=null){
  for(const q of a.didalaShots??[]){const h=q.symbol===s.detachedSymbol&&q.facing===a.facing?collideDidalaBomb(e,q,b,target)?.contact:null;if(h&&h.sourceFrame===s.sourceFrame&&same(s,h)){const after=Math.min(300,a.qi+h.hitVO.power*.1);if(s.sourceQi?.before===a.qi&&s.sourceQi.after===after&&s.sourceQi.gain===after-a.qi)return q;}}
  return null;
 }
 if(a.active==="didala-air")return same(s,sampleDidalaAir(e.didalaAirJ,a,target))?a:null;
 // Read the already sampled owning clock; the super sample spends its once-per-frame
 // gap, so do not call the mutating sampler a second time. Recompute overlap independently.
 let pack,clock,read;
 if(a.active==="didala-bisha"){pack=e.didalaBisha;clock=a.didalaBisha;read=readDidalaBishaHitVO;}
 else if(a.active==="didala-bisha-up"){pack=e.didalaBishaUp;clock=a.didalaBishaUp;read=readDidalaBishaUpHitVO;}
 else if(a.active==="didala-bisha-super"){pack=e.didalaBishaSuper;clock=a.didalaBishaSuper;read=readDidalaBishaSuperHitVO;if(!clock?.sampleable)return null;}
 else if(a.active==="candidate-j"&&a.cachedBodyFrame===a.frame){
  clock=a.candidateJ;
  if(a.actionLabel==="砍1"){pack=e.firstJ;read=readDidalaFirstJHitVO;}
  else if(a.actionLabel?.startsWith("砍技")){pack=e.didalaDirectionJ;read=readDidalaDirectionJHitVO;}
  else if(a.actionLabel?.startsWith("招")){pack=e.didalaGroundU;read=readDidalaDownUHitVO;}
  else {pack=e.didalaChain;read=readDidalaChainHitVO;}
 }else return null; // catches explicitly bypass defense in FighterMcCtrler.beHit
 if(!clock||clock.frame!==a.frame)return null;
 const vo=read(pack,clock),marker=vo&&pack.attackArea(a.frame,a.x,a.y,a.facing),rect=marker&&stockSecondJIntersection(edges(marker),r);
 return rect&&same(s,{hitVO:vo,rect})?a:null;
}
