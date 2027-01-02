// Normal Kenshin, outer F2 #618. Only a live signed jump may spend the air hit.
import {hasStockAirStrikeGrant,resumeJumpFromAction} from "./jump-preview-state.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
import {isOriginalKenshinAir} from "./original-stock-kenshin.mjs";
const clocks=new WeakMap();
const tk=Object.freeze({id:"tk",power:30,hitType:1,hitx:1,hity:7,hurtTime:300,hurtType:0,isBreakDef:false});

function enter(k){
 return {...k,phase:"air-j",actionLabel:"跳砍",actionState:10,frame:80,pose:"attack",
  vecX:0,vecY:0,dampingX:0,dampingY:0,isApplyG:true,jumpTimes:0,airHitTimes:0,
  jumping:false,falling:false,controllerOnFloor:false,horizontalAirGrant:false,
  bodyWarm:false,skillGrant:false,soundFrame:null,childTick:0};
}
export function stepKenshinAir(pack,a,input,c){
 if(!isOriginalKenshinAir(pack)||a.id!=="kenshin"||a.slot!=="p2"||a.actorSymbol!==618||!a.alive)return null;
 const active=a.active==="kenshin-air",old=active?a.kenshinAir:a.move?.jumpState;
 const enabled=c.actionEnabled!==false;
 if(active){
  if(clocks.get(old)!==pack)return null;
 }else if(!enabled||a.active!=="move"||!input.attack||!hasStockAirStrikeGrant(a.move,a.id)||a.frame!==old.frame)return null;
 if(c.worldRan===false)return a;
 const physics=stepStockJumpPhysics({...old,x:a.x,y:a.y,facing:a.facing},c);
 if(!active&&!physics.inAir)return null;
 const n=active?{...physics,soundFrame:null}:enter(physics);
 if(enabled&&n.phase==="air-j")n.x+=(Number(!!input.right)-Number(!!input.left))*12*(c.speedPlus??.5);
 if(c.animation){
  n.frame++;n.bodyWarm=true;
  if(n.frame===82)n.soundFrame=82;
  if(n.frame===91)n.skillGrant=true;
  if(n.frame===98){
   const move=resumeJumpFromAction(a.move,{...n,skillGrant:false},c.tick,{fromFrame:98,jumpTimes:0,deferLanding:true});
   return {...a,...move.actor,move,active:"move",pose:"jump",actionLabel:"落",actionState:0,
    grounded:!n.inAir,kenshinAir:null,cachedBodyFrame:null};
  }
 }
 clocks.set(n,pack);
 return {...a,...n,kenshinAir:Object.freeze(n),active:"kenshin-air",candidateJ:null,
  grounded:!n.inAir,cachedBodyFrame:n.bodyWarm?n.frame:null};
}

const edges=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
export function sampleKenshinAir(pack,a,target){
 if(!isOriginalKenshinAir(pack)||clocks.get(a.kenshinAir)!==pack||a.cachedBodyFrame!==a.frame||
    a.frame!==a.kenshinAir.frame||!a.kenshinAir.bodyWarm||!target)return null;
 const marker=pack.attackArea(a.frame,a.x,a.y,a.facing);
 const rect=marker&&stockSecondJIntersection(edges(marker),edges(target));
 return rect?{hitVO:tk,rect}:null;
}
