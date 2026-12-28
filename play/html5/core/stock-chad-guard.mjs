import {readChadSuperBishaHitVO} from "./stock-chad-super-bisha.mjs";
import {readChadUpperBishaHitVO} from "./stock-chad-upper-bisha.mjs";
import {ownsChadNeutralProjectileContact} from "./stock-chad-neutral-bisha.mjs";
// Refuse forged contacts and independently recheck the victim's real guard
// BDMN against the owning Chad marker at its current physical position.
import {isOriginalChadGuard} from "./original-stock-chad-guard.mjs";
import {readChadFirstJHitVO,readChadJ234HitVO} from "./stock-chad-first-j.mjs";
import {readChadDownJHitVO} from "./stock-chad-down-j.mjs";
import {readChadUpJHitVO,readChadUpUHitVO} from "./stock-chad-up-j.mjs";
import {readChadGroundUHitVO} from "./stock-chad-ground-u.mjs";
import {readChadDownUHitVO} from "./stock-chad-down-u.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {readStockGuardBody} from "./stock-guard.mjs";
import {readChadAirHitVO} from "./stock-chad-air.mjs";
const specs=Object.freeze({
 "chad-super-bisha":["chadSuperBisha",readChadSuperBishaHitVO],
 "chad-upper-bisha":["chadUpperBisha",readChadUpperBishaHitVO],
 "chad-air":["chadAir",readChadAirHitVO],
 "chad-down-j":["chadDownJ",readChadDownJHitVO],"chad-up-j":["chadUpJ",readChadUpJHitVO],
 "chad-ground-u":["chadGroundU",readChadGroundUHitVO],"chad-up-u":["chadUpU",readChadUpUHitVO],"chad-down-u":["chadDownU",readChadDownUHitVO]
});
export const isChadGuardEntry=e=>e?.id==="chad"&&isOriginalChadGuard(e.chadGuard);
export function isOwnedChadGuardSample(entry,sample,owner,victim){
 if(!isChadGuardEntry(entry)||owner?.id!=="chad"||owner.slot!=="p2"||victim?.id!=="ichigo"||victim.slot!=="p1"||owner.frame!==owner.cachedBodyFrame||victim.frame!==victim.cachedBodyFrame)return false;
 if(sample.detachedSymbol===327){const t=readStockGuardBody(victim.frame,victim.guardProfile),r=t&&stockSecondJWorldRect(t,victim);return !!r&&owner.chadBishaShots?.includes(sample.chadShot)&&ownsChadNeutralProjectileContact(entry.chadNeutralBisha,sample.chadShot,sample.chadShotContact,{x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top});}
 let pack,state,read;
 if(owner.active==="candidate-j"){const first=owner.actionLabel==="砍1";pack=first?entry.firstJ:entry.chadChain;state=owner.candidateJ;read=first?readChadFirstJHitVO:readChadJ234HitVO;}
 else{const spec=specs[owner.active];if(!spec)return false;pack=entry[spec[0]];state=owner[spec[0]];read=spec[1];}
 if(!state||owner.frame!==state.frame||sample.hitVO!==read(pack,state))return false;
 const m=pack.attackArea(owner.frame,owner.x,owner.y,owner.facing),t=readStockGuardBody(victim.frame,victim.guardProfile);
 if(!m||!t)return false;
 const r=stockSecondJIntersection({left:m.x,top:m.y,right:m.x+m.width,bottom:m.y+m.height},stockSecondJWorldRect(t,victim));
 return !!r&&["x","y","width","height"].every(k=>Math.abs(sample.rect[k]-r[k])<1e-8);
}
