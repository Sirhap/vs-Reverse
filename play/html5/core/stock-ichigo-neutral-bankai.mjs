// FighterMcCtrler checks the JK chord before normal ground/air controls. Failed qi still consumes
// this poll; the two original movie clips share one FighterMain and its HP, qi and stamina.
import {isOriginalStockIchigoBankaiTransform} from "./original-stock-ichigo-bankai-transform.mjs";
const own=new WeakMap(),F=Object.freeze,tag=(type,more={})=>F({type,...more}),damp=v=>Math.sign(v)*Math.max(0,Math.abs(v)-.9);
function state(pack,data,events){const s=F({...data,events:F(events)});own.set(s,pack);return s;}
export const isIchigoNeutralBankai=(s,p)=>own.has(s)&&own.get(s)===p&&isOriginalStockIchigoBankaiTransform(p);
function advance(pack,s,events){
 const f=++s.frame;
 if(s.actor===642){
  if(f===1006){s.casterOnly=true;events.push(tag("cut-in",{face:11,focusOne:true,blackBack:true,effect:841,fxY:-50,sound:4}));}
  if(f===1009)events.push(tag("voice",{id:601,pcm:pack.cue(642,f)}));
  if(f===1071)events.push(tag("shine",{color:9697014}),tag("shake",{x:0,y:3}));
  if(f===1091){
   // nextFrame on the outer movie immediately initializes the replacement at 开场, not its idle.
   s.outer=3;s.actor=1168;s.frame=912;s.pose="opening";
   events.push(tag("handoff",{fromActor:642,fromFrame:1091,outer:3,actor:1168,frame:912}),tag("shake",{x:0,y:3}));
  }
 }else{
  if(f===938)events.push(tag("voice",{id:1134,pcm:pack.cue(1168,f)}),tag("end-shake"));
  if(f===959){s.casterOnly=false;events.push(tag("resume",{cameraResume:true,blackFadeOut:true}));}
  if(f===970){s.frame=1;s.pose="idle";s.actionState=0;s.allowBeHit=true;events.push(tag("stand",{actor:1168,sourceFrame:970}));}
 }
}
export function pollIchigoNeutralBankai(pack,a,held={}, {enabled=false,worldRan=true,paused=false,animation=false,constrainedX=a?.x}={}){
 if(!isOriginalStockIchigoBankaiTransform(pack)||!enabled||!worldRan||paused||held.attack!==true||held.jump!==true||held.down||a?.id!=="ichigo"||a.slot!=="p1"||!a.alive||!a.grounded||a.inAir||a.actorSymbol!=null&&a.actorSymbol!==642||
    ![1,-1].includes(a.facing)||![constrainedX,a.y,a.qi,a.vecX??0,a.vec2X??0].every(Number.isFinite)||a.qi<0||a.qi>300)return null;
 const stand=a.active==="move"&&a.pose==="idle"&&a.frame===1&&a.actionState===0;
 const early=a.active==="attack"&&a.actionState===10&&a.actionLabel==="砍1"&&(a.frame===127||a.frame===128);
 if(!stand&&!early)return null;
 if(held.up)return early?F({consumed:true,state:null,reason:"missing-label"}):null;
 if(a.qi!==300)return F({consumed:true,state:null,reason:"insufficient-qi"});
 const v=a.vec2X??0,from=early?"early-j1":"stand",s={actor:642,outer:2,frame:1001,pose:"wankai",allowBeHit:false,actionState:50,qi:0,x:constrainedX+((a.vecX??0)+v)*.5,y:a.y,facing:a.facing,vecX:0,vec2X:damp(v),casterOnly:false};
 const ev=[tag("request",{from,grantFrame:a.frame,cost:300})];if(animation)advance(pack,s,ev);
 return F({consumed:true,state:state(pack,s,ev)});
}
export function stepIchigoNeutralBankai(pack,prior,{animation=false,worldRan=true,paused=false,constrainedX=prior?.x}={}){
 if(!isIchigoNeutralBankai(prior,pack)||prior.pose==="idle"||!Number.isFinite(constrainedX))return null;
 if(paused||!worldRan&&!prior.casterOnly)return prior;
 const s={...prior},ev=[];if(!s.casterOnly){s.x=constrainedX+s.vec2X*.5;s.vec2X=damp(s.vec2X);}
 if(animation)advance(pack,s,ev);return state(pack,s,ev);
}
