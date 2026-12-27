// F3/#1168 万解 -> F5/#2310. The old actor has no registered 虚护1 face.
import {loadOriginalIchigoWanjieFullTransform,isOriginalIchigoWanjieFullTransform} from "./original-stock-ichigo-wanjie.mjs";
import {isOriginalIchigoXuhuaMotion} from "./original-stock-ichigo-xuhua.mjs";
import {readIchigoWanjieFirstJHitVO} from "./stock-ichigo-wanjie-first-j.mjs";
const F=Object.freeze,arts=new WeakMap(),states=new WeakMap(),tag=(type,detail={})=>F({type,...detail}),damp=v=>Math.sign(v)*Math.max(0,Math.abs(v)-.9);
export const isOriginalBankaiFullTransform=p=>arts.has(p)&&isOriginalIchigoWanjieFullTransform(arts.get(p).old)&&isOriginalIchigoXuhuaMotion(arts.get(p).full);
export async function loadOriginalBankaiFullTransform(full,{signal}={}){
 if(!isOriginalIchigoXuhuaMotion(full))return null;
 const old=await loadOriginalIchigoWanjieFullTransform({signal});if(!old)return null;
 const p=F({face:null,draw(ctx,s,position=s){if(!isOriginalBankaiFullTransform(p)||!isBankaiFullTransform(s,p))return false;
  return (s.actor===1168?old:full).draw(ctx,s.frame,position.x,position.y,s.facing);},sounds(f){return isOriginalBankaiFullTransform(p)&&f===990?full.sounds(990):[];},
  dispose(){if(arts.delete(p))old.dispose();}});
 arts.set(p,{old,full});return p;
}
export const isBankaiFullTransform=(s,p)=>states.has(s)&&states.get(s)===p&&isOriginalBankaiFullTransform(p);
const own=(p,s,events)=>{const v=F({...s,events:F(events)});states.set(v,p);return v;};
function advance(p,s,events){
 const f=++s.frame;
 if(s.actor===1168){
  if(f===1063){s.casterOnly=true;events.push(tag("cut-in",{face:null,focusOne:true,effect:841,sound:4}));}
  if(f===1077){s.actor=2310;s.outer=5;s.frame=982;s.pose="opening";events.push(tag("handoff",{fromActor:1168,fromFrame:1077,outer:5,actor:2310,frame:982}));}
 }else{
  if(f===989)events.push(tag("shake",{x:0,y:6,ms:1000}));
  if(f===990){const audio=p.sounds(990);if(audio.length!==2)throw Error("Original #2310 opening requires both sounds");events.push(tag("voice",{id:1028,pcm:audio[0]}),tag("voice",{id:2213,pcm:audio[1]}));}
  if(f===1008){s.casterOnly=false;events.push(tag("resume",{cameraResume:true,blackFadeOut:true}));}
  if(f===1040){s.frame=1;s.pose="idle";s.actionState=0;s.allowBeHit=true;events.push(tag("stand",{actor:2310,sourceFrame:1040}));}
 }
}
export function pollBankaiFullTransform(p,a,input,{firstJPack,enabled=true,worldRan=true,paused=false,animation=false,constrainedX=a?.x}={}){
 if(!isOriginalBankaiFullTransform(p)||!enabled||!worldRan||paused||a?.id!=="ichigo_wanjie"||a.actorSymbol!==1168||a.slot!=="p1"||!a.alive||!a.grounded||a.inAir||
 !input?.attack||!input.jump||![1,-1].includes(a.facing)||![constrainedX,a.y,a.qi,a.vecX??0,a.vec2X??0].every(Number.isFinite)||a.qi<0||a.qi>300)return null;
 const stand=a.active==="move"&&a.pose==="idle"&&a.frame===1&&a.actionState===0,early=a.active==="bankai-j"&&[145,146].includes(a.frame)&&readIchigoWanjieFirstJHitVO(firstJPack,a.bankaiJ);
 if(!stand&&!early)return null;
 if(input.up||input.down)return early?F({consumed:true,state:null,reason:"missing-label"}):null;
 if(a.qi!==300)return F({consumed:true,state:null,reason:"insufficient-qi"});
 const v=a.vec2X??0,s={actor:1168,outer:3,frame:1060,pose:"wankai",allowBeHit:false,actionState:50,qi:0,x:constrainedX+((a.vecX??0)+v)*.5,y:a.y,facing:a.facing,vecX:0,vec2X:damp(v),casterOnly:false};
 const ev=[tag("request",{from:early?"early-j1":"stand",grantFrame:a.frame,cost:300})];if(animation)advance(p,s,ev);
 return F({consumed:true,state:own(p,s,ev)});
}
export function stepBankaiFullTransform(p,prior,{animation=false,worldRan=true,paused=false,constrainedX=prior?.x}={}){
 if(!isBankaiFullTransform(prior,p)||prior.pose==="idle"||!Number.isFinite(constrainedX))return null;
 if(paused||!worldRan&&!prior.casterOnly)return prior;
 const s={...prior},ev=[];if(!s.casterOnly){s.x=constrainedX+s.vec2X*.5;s.vec2X=damp(s.vec2X);}if(animation)advance(p,s,ev);
 return own(p,s,ev);
}
