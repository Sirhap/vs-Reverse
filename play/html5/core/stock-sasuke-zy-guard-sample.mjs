import {sampleSasukeZyKirin} from "./stock-sasuke-zy-super-bisha.mjs";
import {sampleSasukeZyBisha} from "./stock-sasuke-zy-bisha.mjs";
import {sampleSasukeZyUpUChild,isOwnedSasukeZyUpUChildSample} from "./stock-sasuke-zy-up-u.mjs";
import {sampleSasukeZyBullet,isOwnedSasukeZyBulletSample} from "./stock-sasuke-zy-ground-u.mjs";
// Real #642 guard intersection against the original #966 ground markers.
import {isOriginalChadGuard} from "./original-stock-chad-guard.mjs";
import {isOriginalShockGuard} from "./original-stock-shock-guard.mjs";
import {isOriginalStockGuardBreakEffects} from "./original-stock-guard-break-effects.mjs";
import {isOriginalSasukeZyUpJ,isOriginalSasukeZyDownU} from "./original-stock-sasuke-zy.mjs";
import {readSasukeZyFirstJHitVO,readSasukeZyChainHitVO} from "./stock-sasuke-zy-first-j.mjs";
import {readSasukeZyDownJHitVO} from "./stock-sasuke-zy-down-j.mjs";
import {readSasukeZyUpJHitVO} from "./stock-sasuke-zy-up-j.mjs";
import {readSasukeZyDownUHitVO} from "./stock-sasuke-zy-down-u.mjs";
import {readStockGuardBody,ICHIGO_GUARD_PROFILE} from "./stock-guard.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
export const isSasukeZyGuardEntry=e=>e?.id==="sasuke_zy"&&isOriginalChadGuard(e.zyGuard)&&isOriginalShockGuard(e.zyShockGuard)&&isOriginalStockGuardBreakEffects(e.zyLaunch?.impact)&&isOriginalSasukeZyUpJ(e.zyUpJ)&&isOriginalSasukeZyDownU(e.zyDownU);
export function isOwnedSasukeZyGuardSample(e,s,a,b){
 if(!isSasukeZyGuardEntry(e)||a?.id!=="sasuke_zy"||a.slot!=="p2"||b?.id!=="ichigo"||b.slot!=="p1"||b.active!=="guard"||b.guardProfile!==ICHIGO_GUARD_PROFILE||!b.defenseActive||b.cachedBodyFrame!==b.frame)return false;
 if(s?.detachedSymbol===883){
  const q=s.child;if(!a.zyKirin?.includes(q))return false;
  const r=stockSecondJWorldRect(readStockGuardBody(b.frame,b.guardProfile),b),g={x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top};
  const h=sampleSasukeZyKirin(e.zySuperBisha,q,b,g,{animation:true});
  return h?.hitVO===s.hitVO&&["x","y","width","height"].every(k=>Math.abs(h.rect[k]-s.rect[k])<1e-9);
 }
 if(s?.detachedSymbol===764){
  const shot=s.child;if(!a.zyUpUChildren?.includes(shot)||!isOwnedSasukeZyUpUChildSample(e.zyUpU,shot,s))return false;
  const g=stockSecondJWorldRect(readStockGuardBody(b.frame,b.guardProfile),b),body={x:g.left,y:g.top,width:g.right-g.left,height:g.bottom-g.top},actual=sampleSasukeZyUpUChild(e.zyUpU,shot,b,body,{animation:true});
  return actual?.hitVO===s.hitVO&&["x","y","width","height"].every(k=>Math.abs(actual.rect[k]-s.rect?.[k])<1e-9);
 }
 if(s?.detachedSymbol===615){
  const shot=s.bullet;if(!a.zyBullets?.includes(shot)||!isOwnedSasukeZyBulletSample(e.zyGroundU,shot,s))return false;
  const g=stockSecondJWorldRect(readStockGuardBody(b.frame,b.guardProfile),b),body={x:g.left,y:g.top,width:g.right-g.left,height:g.bottom-g.top},actual=sampleSasukeZyBullet(e.zyGroundU,shot,b,body,{animation:true});
  return actual?.hitVO===s.hitVO&&["x","y","width","height"].every(k=>Math.abs(actual.rect[k]-s.rect?.[k])<1e-9);
 }
 if(a.active==="zy-bisha"){
  const r=stockSecondJWorldRect(readStockGuardBody(b.frame,b.guardProfile),b),g={x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top};
  const h=sampleSasukeZyBisha(a.zyBisha.kind==="ground"?e.zyGroundBisha:e.zyUpperBisha,a.zyBisha,a,b,g,{animation:true});
  return h?.hitVO===s?.hitVO&&["x","y","width","height"].every(k=>Math.abs(h.rect[k]-s.rect[k])<1e-9);
 }
 if(a.cachedBodyFrame!==a.frame)return false;
 let p,vo;
 if(a.active==="candidate-j"){
  p=a.actionLabel==="砍1"?e.firstJ:e.zyChain;vo=a.actionLabel==="砍1"?readSasukeZyFirstJHitVO(p,a.candidateJ):readSasukeZyChainHitVO(p,a.candidateJ);
 }else if(a.active==="zy-down-j"){p=e.zyDownJ;vo=readSasukeZyDownJHitVO(p,a.zyDownJ);}
 else if(a.active==="zy-up-j"){p=e.zyUpJ;vo=readSasukeZyUpJHitVO(p,a.zyUpJ);}
 else if(a.active==="zy-down-u"){p=e.zyDownU;vo=readSasukeZyDownUHitVO(p,a.zyDownU);}
 if(!vo||vo!==s?.hitVO)return false;
 const m=p.attackArea(a.frame,a.x,a.y,a.facing),target=stockSecondJWorldRect(readStockGuardBody(b.frame,b.guardProfile),b);
 const r=m&&target&&stockSecondJIntersection({left:m.x,top:m.y,right:m.x+m.width,bottom:m.y+m.height},target);
 return !!r&&["x","y","width","height"].every(k=>Math.abs(r[k]-s.rect?.[k])<1e-9);
}
