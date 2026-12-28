import {sampleUlquiorraAirU} from "./stock-ulquiorra-air-u.mjs";
import {sampleUlquiorraAirJ} from "./stock-ulquiorra-air-j.mjs";
import {sampleUlquiorraGuirenJ} from "./stock-ulquiorra-guiren-entry.mjs";
// Recheck #373's signed contact against the real #642 guarding rectangle.
import {isUlquiorraDefenseEntry} from "./stock-ulquiorra-defense.mjs";
import {readUlquiorraFirstJHitVO,readUlquiorraChainHitVO} from "./stock-ulquiorra-first-j.mjs";
import {sampleUlquiorraGround} from "./stock-ulquiorra-ground.mjs";
import {sampleUlquiorraNeutralBisha} from "./stock-ulquiorra-neutral-bisha.mjs";
import {sampleUlquiorraUpperBisha} from "./stock-ulquiorra-upper-bisha.mjs";
import {sampleUlquiorraAirBisha} from "./stock-ulquiorra-air-bisha.mjs";
import {sampleUlquiorraSuperBisha} from "./stock-ulquiorra-super-bisha.mjs";
import {readUlquiorraThrow1Hit,readUlquiorraThrow2Hit} from "./stock-ulquiorra-throws.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {readStockGuardBody} from "./stock-guard.mjs";
const specs=Object.freeze({"ulquiorra-air-u":["ulquiorraAirU",sampleUlquiorraAirU],"ulquiorra-air-j":["ulquiorraAirJ",sampleUlquiorraAirJ],"ulquiorra-neutral-bisha":["ulquiorraNeutralBisha",sampleUlquiorraNeutralBisha],"ulquiorra-upper-bisha":["ulquiorraUpperBisha",sampleUlquiorraUpperBisha],"ulquiorra-air-bisha":["ulquiorraAirBisha",sampleUlquiorraAirBisha],"ulquiorra-super-bisha":["ulquiorraSuperBisha",sampleUlquiorraSuperBisha]});
export function isOwnedUlquiorraGuardSample(e,s,a,b){
 if(!isUlquiorraDefenseEntry(e)||a?.id!=="ulquiorra"||a.slot!=="p2"||b?.id!=="ichigo"||b.slot!=="p1"||b.frame!==b.cachedBodyFrame||s.hitVO.hitType===11&&s.hitVO.isBreakDef)return false;
 const raw=readStockGuardBody(b.frame,b.guardProfile),t=raw&&stockSecondJWorldRect(raw,b);if(!t)return false;const body={x:t.left,y:t.top,width:t.right-t.left,height:t.bottom-t.top};
 let h;
 if(a.active==="candidate-j"){
  const p=a.actionLabel==="砍1"?e.firstJ:e.ulquiorraChain,vo=a.actionLabel==="砍1"?readUlquiorraFirstJHitVO(p,a.candidateJ):readUlquiorraChainHitVO(p,a.candidateJ),m=p.attackArea(a.frame,a.x,a.y,a.facing);
  if(vo&&m&&a.frame===a.cachedBodyFrame){const rect=stockSecondJIntersection({left:m.x,top:m.y,right:m.x+m.width,bottom:m.y+m.height},t);if(rect)h={hitVO:vo,rect};}
 }else if(a.active==="guiren-j1"&&e.guiren)h=sampleUlquiorraGuirenJ(e.guiren.j1,a,body);
 else if(a.active==="ulquiorra-ground")h=sampleUlquiorraGround(e.ulquiorraGround[a.ulquiorraGround.group],a.ulquiorraGround,a,body);
 else if(a.active==="ulquiorra-throw"){const kind=a.ulquiorraThrow.throwKind;h=(kind===1?readUlquiorraThrow1Hit:readUlquiorraThrow2Hit)(kind===1?e.ulquiorraThrow1:e.ulquiorraThrow2,a.ulquiorraThrow,a,b,body,{animation:true});}
 else{const spec=specs[a.active];if(spec)h=spec[1](e[spec[0]],a[spec[0]],a,body);}
 return !!h&&h.hitVO===s.hitVO&&["x","y","width","height"].every(k=>Math.abs(h.rect[k]-s.rect[k])<1e-8);
}
