import {loadOriginalIchigoXuhuaMotion,loadOriginalIchigoXuhuaFirstJ,loadOriginalIchigoXuhuaEncounter,isOriginalIchigoXuhuaMotion,isOriginalIchigoXuhuaFirstJ,isOriginalIchigoXuhuaEncounter} from "./original-stock-ichigo-xuhua.mjs";
import {loadOriginalBankaiFullTransform,isOriginalBankaiFullTransform,isBankaiFullTransform,pollBankaiFullTransform,stepBankaiFullTransform} from "./stock-ichigo-wanjie-full-transform.mjs";
import {enterIchigoXuhuaFirstJ,stepIchigoXuhuaFirstJ,readIchigoXuhuaFirstJHitVO} from "./stock-ichigo-xuhua-first-j.mjs";
import {createLocalStockActor} from "./local-duel-actors.mjs";
const F=Object.freeze,owned=new WeakSet();
export const bankaiFullProfile=F({id:"ichigo_xuhua",actor:2310,heavy:4,jFrame:126,hurt:897,first:enterIchigoXuhuaFirstJ,stepJ:stepIchigoXuhuaFirstJ,read:readIchigoXuhuaFirstJHitVO});
export const isBankaiFullPlayer=p=>owned.has(p)&&isOriginalBankaiFullTransform(p.cut)&&isOriginalIchigoXuhuaMotion(p.motion)&&isOriginalIchigoXuhuaFirstJ(p.j1)&&isOriginalIchigoXuhuaEncounter(p.hurt);
export async function loadBankaiFullPlayer({signal}={}){
 const [motion,j1,hurt]=await Promise.all([loadOriginalIchigoXuhuaMotion({signal}),loadOriginalIchigoXuhuaFirstJ({signal}),loadOriginalIchigoXuhuaEncounter({signal})]),cut=await loadOriginalBankaiFullTransform(motion,{signal});
 if(!cut||!motion||!j1||!hurt){for(const p of [cut,motion,j1,hurt])p?.dispose();return null;}
 const p=F({profile:bankaiFullProfile,cut,motion,j1,hurt,dispose(){if(owned.delete(p))for(const q of [cut,motion,j1,hurt])q.dispose();}});owned.add(p);return p;
}
export const bankaiFullOwned=(p,a)=>isBankaiFullPlayer(p?.full)&&isBankaiFullTransform(a?.fullTransform,p.full.cut);
export const bankaiFullFrozen=(p,a)=>bankaiFullOwned(p,a)&&a.fullTransform.casterOnly;
function sync(a,s){
 if(s.pose==="idle"){
  const init=createLocalStockActor("ichigo_xuhua",a);
  return {...a,...init,fullTransform:s,actorSymbol:2310,hp:a.hp,hpMax:a.hpMax,qi:a.qi,fzqi:a.fzqi,energy:a.energy,energyMax:a.energyMax,energyCooldown:a.energyCooldown,energyOverLoad:a.energyOverLoad,
   canBeHit:true,isAllowBeHit:true,attackEvent:null,vec2X:s.vec2X,vec2Y:0,renderX:a.renderX,renderY:a.renderY};
 }
 return {...a,fullTransform:s,actorSymbol:s.actor,active:"bankai-full-transform",pose:s.pose,x:s.x,y:s.y,vecX:0,vec2X:s.vec2X,actionState:50,actionLabel:s.outer===3?"万解":"开场",
  canBeHit:false,isAllowBeHit:false,frame:s.frame,cachedBodyFrame:null,bankaiJ:null,bankaiJ2:null,bankaiJ3:null,attackEvent:s.events[0]?.type==="request"?1060:null,actionGrants:null};
}
export function pollBankaiFullPlayer(p,a,input,c){
 const full=p.full;if(!isBankaiFullPlayer(full))return null;
 const q=pollBankaiFullTransform(full.cut,a,input,{firstJPack:p.j1,enabled:c.actionEnabled!==false,animation:c.animation});
 return q?{consumed:true,actor:q.state?{...sync(a,q.state),qi:0}:null}:null;
}
export function stepBankaiFullPlayer(p,a,animation,worldRan=true){
 const s=stepBankaiFullTransform(p.full.cut,a.fullTransform,{animation,worldRan,constrainedX:a.x});
 return s===a.fullTransform?a:sync(a,s);
}
