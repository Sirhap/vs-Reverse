import {hasKenpachiGuardGroundGrant} from "./stock-kenpachi-guard.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {readStockFirstJHitVO} from "./stock-first-j.mjs";
import {isOriginalKenpachiGround} from "./original-stock-kenpachi.mjs";
import {hasKenpachiGroundChainGrant} from "./stock-kenpachi-first-j.mjs";
import {hasKenpachiDirectionGrant} from "./stock-kenpachi-ground.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,owned=new WeakMap(),own=(p,s)=>(owned.set(s,p),F(s));
const type9=(id,power,hitx,hity,hurtTime,isBreakDef)=>F({id,power,hitType:9,hitx,hity,hurtTime,hurtType:1,isBreakDef});
const hits=F({zh2atm:type9("zh2",200,10,-5,500,true),zh3atm:type9("zh3",130,12,-6,0,false)});
export function isKenpachiVariant(p,s){return !!s&&isOriginalKenpachiGround(p,s.group)&&owned.get(s)===p;}
export const isKenpachiVariantFloorReceipt=s=>owned.has(s)&&s.group==="up-u"&&s.phase==="land"&&s.frame===63&&s.landEffect===true;
export const hasKenpachiVariantLandingAttackGrant=s=>owned.has(s)&&s.group==="up-u"&&s.phase==="land"&&s.frame>=64&&s.frame<68;
export function hasKenpachiCounterGrant(p,s){return isKenpachiVariant(p,s)&&s.group==="down-u"&&s.frame>=374&&s.frame<392&&s.actionState===16;}
function seed(p,a,g,frame,label,x){
 return own(p,{id:"kenpachi",actorSymbol:503,group:g,phase:"attack",pose:"attack",actionState:g==="down-u-21"?16:11,actionLabel:label,frame,x,y:a.y,facing:a.facing,vecX:0,vecY:0,dampingX:0,dampingY:0,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0,grounded:true,inAir:false,isApplyG:true,gravity:a.gravity??4,isFighter:true,isAlive:true,platformContact:a.platformContact??null,qiDelta:0,soundFrame:null,shine:null,shadow:false,bodyWarm:!!p.bodyArea(frame,x,a.y,a.facing),counterGrant:false,childFrame:0});
}
export function enterKenpachiVariant(packs,a,i,{enabled=true,x=a?.x,speedPlus=.5}={}){
 if(!enabled||a?.id!=="kenpachi"||a.actorSymbol!==503||a.slot!=="p2"||!a.alive||!a.grounded||a.inAir||!i?.skill||i.attack||i.super||![1,-1].includes(a.facing))return null;
 const idle=a.active==="move"&&a.actionState===0&&a.pose==="idle",walk=a.active==="move"&&a.actionState===0&&a.pose==="walk",
 chain=a.active==="candidate-j"&&a.candidateJ?.frame===a.frame,current=a.active==="kenpachi-ground"&&a.kenpachiGround?.frame===a.frame;
 const up=i.up&&!i.down&&(idle||walk||chain&&hasKenpachiGroundChainGrant(a.candidateJ,"up-u")||current&&hasKenpachiDirectionGrant(packs[a.kenpachiGround.group],a.kenpachiGround,"up-u"));
 const down=i.down&&!i.up&&(idle||hasKenpachiGuardGroundGrant(packs,a));
 const group=up?"up-u":down?"down-u":null,p=group&&packs[group];if(!isOriginalKenpachiGround(p,group)||![x,a.y,speedPlus].every(Number.isFinite))return null;
 return seed(p,a,group,up?458:371,up?"招3":"招2",x+(a.vecX??0)*speedPlus);
}
export function triggerKenpachiCounter(packs,s,a,incoming){
 const p=packs["down-u"],next=packs["down-u-21"];
 if(!hasKenpachiCounterGrant(p,s)||!isOriginalKenpachiGround(next,"down-u-21")||a?.kenpachiVariant!==s||a.frame!==s.frame||a.actorSymbol!==503||!a.alive||incoming!==readStockFirstJHitVO("ichigo"))return null;
 return seed(next,a,"down-u-21",407,"招21",a.x);
}
export function stepKenpachiVariant(p,s,{worldRan=true,animation=false,stage,camera,speedPlus=.5,constrainedX=s.x,constrainedY=s.y}={}){
 if(!isKenpachiVariant(p,s))throw TypeError("Original Kenpachi U variant state");
 if(!worldRan)return s;
 let n=s.group==="up-u"?stepStockJumpPhysics({...s,x:constrainedX,y:constrainedY},{stage,camera,speedPlus,actorSpeedPlus:speedPlus}):{...s,x:constrainedX};
 n={...n,grounded:!n.inAir,qiDelta:0,soundFrame:null,shine:null,landEffect:false};
 const idle=()=>F({...n,frame:1,phase:"idle",pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,dampingY:0,shadow:false,bodyWarm:true,counterGrant:false,childFrame:0});
 if(n.phase==="fall"&&!n.inAir)return own(p,{...n,phase:"land",frame:63,actionLabel:"落地",vecX:0,vecY:0,childFrame:0,landEffect:true});
 if(!animation)return own(p,n);
 if(n.phase==="land"){n.frame++;return n.frame>=68?idle():own(p,n);}
 if(n.phase==="fall"){n.childFrame=(n.childFrame+1)%6;return own(p,n);}
 const f=++n.frame;
 if([374,408,459].includes(f))n.qiDelta=5;
 if(f===374){n.actionState=16;n.counterGrant=true;}
 if(f===392){n.actionState=40;n.counterGrant=false;}
 if(f===408||f===461)n.shine=0xffff00;
 if(f===461)n.shadow=true;
 if(f===462)Object.assign(n,{vecX:5*n.facing,vecY:-20,dampingX:.2,dampingY:1});
 if(f===468)n.actionState=40;
 if(f===477)n.shadow=false;
 if([373,409,461,462].includes(f))n.soundFrame=f;
 if(f===399||f===435||f===480){
  if(n.inAir)return own(p,{...n,phase:"fall",frame:58,pose:"jump",actionState:0,actionLabel:"落",shadow:false,vecX:0,childFrame:0,bodyWarm:true});
  return idle();
 }
 n.bodyWarm=!!p.bodyArea(f,n.x,n.y,n.facing);return own(p,n);
}
export function sampleKenpachiVariant(p,s,a,target){
 if(!isKenpachiVariant(p,s)||s.phase!=="attack"||!target||a.frame!==s.frame)return null;
 const vo=hits[p.attackLabel(s.frame)],m=p.attackArea(s.frame,a.x,a.y,a.facing);
 if(!vo||!m)return null;
 const r=stockSecondJIntersection({left:m.x,top:m.y,right:m.x+m.width,bottom:m.y+m.height},{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
 return r?F({hitVO:vo,rect:r,sourceFrame:s.frame}):null;
}
