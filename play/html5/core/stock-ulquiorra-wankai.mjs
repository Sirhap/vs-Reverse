// Original F2/#373 万解 to F3/#814 开场. The original uses the missing
// "一户万解" face resource: a flash and camera focus, but no substitute portrait.
import {isOriginalUlquiorraWanKai} from "./original-stock-ulquiorra.mjs";
import {hasUlquiorraEarlyWanKaiGrant} from "./stock-ulquiorra-first-j.mjs";
const F=Object.freeze,owners=new WeakMap(),own=(p,s)=>(owners.set(s,p),F(s));
export const isUlquiorraWanKaiClock=(p,s)=>isOriginalUlquiorraWanKai(p,"wankai")&&owners.get(s)===p;
export function pollUlquiorraWanKai(pack,a,input,{enabled=true,speedPlus=.5}={}){
 if(!enabled||!isOriginalUlquiorraWanKai(pack,"wankai")||a?.id!=="ulquiorra"||a.actorSymbol!==373||a.slot!=="p2"||!a.alive||!a.grounded||a.inAir||input?.attack!==true||input.jump!==true)return null;
 const early=a.active==="candidate-j"&&a.candidateJ?.frame===a.frame&&hasUlquiorraEarlyWanKaiGrant(a.candidateJ);
 const ordinary=a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose);
 if(!early&&!ordinary)return null;
 if(input.up||input.down)return early?F({consumed:true,state:null,reason:"missing-label"}):null;
 if(a.qi!==300)return F({consumed:true,state:null,reason:"insufficient-qi"});
 return F({consumed:true,state:own(pack,{id:"ulquiorra",actorSymbol:373,outerFrame:2,x:a.x+(a.vecX??0)*speedPlus,y:a.y,facing:a.facing,qi:0,frame:1097,pose:"wankai",actionLabel:"万解",actionState:50,vecX:0,dampingX:0,vecY:0,casterOnly:false,shake:false,bodyWarm:false,canBeHit:false,isAllowBeHit:false,cues:F([]),from:early?"j1":"stand"})});
}
export function stepUlquiorraWanKai(pack,opening,s,{animation=false,worldRan=true,paused=false}={}){
 if(!isUlquiorraWanKaiClock(pack,s)||!isOriginalUlquiorraWanKai(opening,"guiren-opening")||s.pose!=="wankai")throw TypeError("Expected original #373/#814 transformation");
 if(paused||!worldRan&&!s.casterOnly)return s;
 const n={...s,cues:[]};
 if(animation){
  ++n.frame;
  if(n.actorSymbol===373)switch(n.frame){
   case 1100:n.casterOnly=true;n.cues.push("transform-flash");break;
   case 1108:n.cues.push(1108);break;
   case 1145:Object.assign(n,{actorSymbol:814,outerFrame:3,frame:992,actionLabel:"开场",actionState:50});n.cues.push("handoff");break;
  }else switch(n.frame){
   case 993:n.cues.push(993);break;
   case 995:n.shake=true;break;
   case 1048:n.shake=false;n.casterOnly=false;break;
   case 1060:Object.assign(n,{frame:1,pose:"idle",actionLabel:"站立",actionState:0,bodyWarm:true,canBeHit:true,isAllowBeHit:true});break;
  }
 }
 n.cues=F(n.cues);return own(pack,n);
}
