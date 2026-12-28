// Original ordinary #373 W+I: upward root travel and two independent hit markers.
import {isOriginalUlquiorraUpperBisha} from "./original-stock-ulquiorra.mjs";
import {isStockUlquiorraDash} from "./stock-ulquiorra-dash.mjs";
import {hasUlquiorraDirectionGrant} from "./stock-ulquiorra-ground.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,live=new WeakMap(),own=(p,s)=>(live.set(s,p),F(s)),rect=r=>r&&({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
const hits=F({sbsatm:F({id:"sbs",power:10,hitType:1,hitx:13,hity:-13,hurtTime:500,hurtType:0,isBreakDef:false,isBisha:true}),sbs1atm:F({id:"sbs1",power:200,hitType:5,hitx:20,hity:5,hurtTime:0,hurtType:1,isBreakDef:false,isBisha:true})});
export const isUlquiorraUpperBishaClock=(p,s)=>isOriginalUlquiorraUpperBisha(p)&&live.get(s)===p;
export function enterUlquiorraUpperBisha(pack,a,input,{enabled=true,entry,speedPlus=.5}={}){
 if(!enabled||!isOriginalUlquiorraUpperBisha(pack)||a?.id!=="ulquiorra"||a.actorSymbol!==373||a.slot!=="p2"||!a.alive||!a.grounded||a.inAir||![a.x,a.y,a.qi].every(Number.isFinite)||a.qi<100||![1,-1].includes(a.facing)||input?.super!==true||input.up!==true||input.down)return null;
 const ordinary=a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose),dash=isStockUlquiorraDash(a)&&a.bishaUpGranted===true&&a.frame>=24&&a.frame<29,from=a.active==="ulquiorra-ground"&&a.ulquiorraGround?.frame===a.frame&&hasUlquiorraDirectionGrant(entry?.ulquiorraGround?.[a.ulquiorraGround.group],a.ulquiorraGround,"upper-bisha");
 if(!ordinary&&!dash&&!from)return null;
 return own(pack,{id:"ulquiorra",actorSymbol:373,x:a.x+(dash||from||a.pose==="walk"?(a.vecX??0)*speedPlus:0),y:a.y,facing:a.facing,qi:a.qi-100,frame:534,pose:"bisha",phase:"cast",actionLabel:"上必杀",actionState:12,vecX:0,vecY:0,dampingX:0,dampingY:0,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0,gravity:4,isApplyG:true,inAir:false,isFighter:true,isAlive:true,platformContact:a.platformContact??a.move?.jumpState?.platformContact??null,casterOnly:false,bodyWarm:true,cues:F([]),shine:null,shadow:false});
}
export function stepUlquiorraUpperBisha(pack,s,{animation=false,worldRan=true,paused=false,stage,camera,speedPlus=.5,x=s?.x,y=s?.y}={}){
 if(!isUlquiorraUpperBishaClock(pack,s)||s.phase!=="cast")throw TypeError("Original Ulquiorra W+I clock");
 if(paused||!worldRan&&!s.casterOnly)return s;
 const k=s.casterOnly?s:stepStockJumpPhysics({...s,x,y},{stage,camera,speedPlus});
 const n={...k,cues:[],shine:null};
 if(animation){++n.frame;n.bodyWarm=n.frame<535||n.frame>=559;switch(n.frame){
 case 536:n.casterOnly=true;break;
 case 555:n.casterOnly=false;break;
 case 558:Object.assign(n,{vecX:15*n.facing,vecY:-15,dampingX:0,dampingY:0,shadow:true});n.cues.push(558);break;
 case 559:n.shine=0;break;
 case 576:Object.assign(n,{vecX:10*n.facing,vecY:-1,dampingX:1,dampingY:.05});break;
 case 580:n.actionState=40;break;
 case 591:Object.assign(n,n.inAir?{frame:55,phase:"fall",pose:"jump",actionState:0,actionLabel:"落",vecX:0,shadow:false}:{frame:1,phase:"idle",pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0,shadow:false});break;
 }}
 n.cues=F(n.cues);return own(pack,n);
}
export function sampleUlquiorraUpperBisha(pack,s,a,targetBody){
 if(!isUlquiorraUpperBishaClock(pack,s)||s.phase!=="cast"||s.casterOnly||s.frame!==a.frame)return null;
 const hitVO=hits[pack.attackLabel(s.frame)],r=hitVO&&stockSecondJIntersection(rect(pack.attackArea(s.frame,a.x,a.y,a.facing)),rect(targetBody));
 return r?F({hitVO,rect:r}):null;
}
