import {isOriginalZeroWanKai} from "./original-stock-ichigo-zero-transform.mjs";
import {hasZeroEarlyWanKaiGrant} from "./stock-ichigo-zero-first-j.mjs";
const F=Object.freeze,owner=new WeakMap(),own=(p,s)=>(owner.set(s,p),F(s));
export const isZeroWanKaiClock=(p,s)=>isOriginalZeroWanKai(p)&&owner.get(s)===p;
export function pollZeroWanKai(p,a,input,{enabled=true,speedPlus=.5}={}){
 if(!enabled||!isOriginalZeroWanKai(p)||a?.id!=="ichigo_zero"||a.actorSymbol!==270||a.slot!=="p2"||!a.alive||!a.grounded||a.inAir||!input?.attack||!input.jump)return null;
 const early=a.active==="candidate-j"&&a.frame===a.candidateJ?.frame&&hasZeroEarlyWanKaiGrant(a.candidateJ),ordinary=a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose);
 if(!early&&!ordinary)return null;
 if(input.up||input.down)return early?F({consumed:true,state:null,reason:"missing-label"}):null;
 if(a.qi!==300)return F({consumed:true,state:null,reason:"insufficient-qi"});
 return F({consumed:true,state:own(p,{id:a.id,actorSymbol:270,outerFrame:2,x:a.x+(a.vecX??0)*speedPlus,y:a.y,facing:a.facing,qi:0,frame:827,pose:"wankai",actionLabel:"万解",actionState:50,vecX:0,vecY:0,dampingX:0,dampingY:0,casterOnly:false,shake:0,shine:0,canBeHit:false,isAllowBeHit:false,cues:F([]),from:early?"j1":"stand"})});
}
export function stepZeroWanKai(p,s,{animation=false,worldRan=true,paused=false}={}){
 if(!isZeroWanKaiClock(p,s)||s.pose!=="wankai")return null;if(paused||!worldRan&&!s.casterOnly)return s;
 const n={...s,cues:[],shine:0};
 if(animation){
  ++n.frame;if(n.actorSymbol===270)switch(n.frame){
   case 828:n.casterOnly=true;n.cues.push(4);break;
   case 846:n.cues.push(846);break;
   case 852:n.cues.push(852);n.shake=5;break;
   case 854:n.shake=0;break;
   case 871:n.shine=0xff0000;n.shake=4;break;
   case 875:Object.assign(n,{actorSymbol:729,outerFrame:3,frame:1121,actionLabel:"开场",shake:4});break;
  }else switch(n.frame){
   case 1130:n.cues.push(1130);break;
   case 1132:n.cues.push(1132,2132);n.shine=0xff0000;break;
   case 1161:n.shake=0;break;
   case 1181:n.casterOnly=false;break;
   case 1186:Object.assign(n,{frame:1,pose:"idle",actionLabel:"站立",actionState:0,canBeHit:true,isAllowBeHit:true});break;
  }
 }
 n.cues=F(n.cues);return own(p,n);
}
