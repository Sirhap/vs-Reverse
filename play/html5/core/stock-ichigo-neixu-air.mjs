// Original inner-hollow #729 dive. F82 enables floor/target checks; their
// F90 follow is an action change, not a hit. Only F92–94 carry tzatm.
import {isOriginalIchigoNeixuAir} from "./original-stock-ichigo-neixu.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createStockJump,stepStockJumpPhysics} from "./stock-jump.mjs";
import {createJumpPreviewState,resumeJumpFromAction} from "./jump-preview-state.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";
const floorEntries=new WeakSet();
export const isNeixuAirFloorReceipt=s=>floorEntries.has(s);
const states=new WeakMap(),F=Object.freeze,own=(p,s)=>(states.set(s,p),F(s));
const hit=F({id:"tz",power:90,hitType:6,hitx:5,hity:7,hurtTime:0,hurtType:1,isBreakDef:false});
export const ownsNeixuAir=(p,s)=>isOriginalIchigoNeixuAir(p)&&states.get(s)===p;
function advance(p,s,animation){
 if(!animation)return own(p,s);
 const f=s.frame+1;
 if(s.phase==="sword"){
  if(f===131)return own(p,{...s,frame:1,phase:"done",pose:"idle",actionState:0});
  return own(p,{...s,frame:f,fire:f===119,shine:f===119?0xff0000:0,cues:f===119?[119]:[],actionState:f>=128?40:10});
 }
 if(f===106)return own(p,{...s,frame:1,phase:"done",pose:"idle",actionState:0});
 const n={...s,frame:f===88?84:f};
 if(f===82)Object.assign(n,{qiDelta:5,vecX:-4.5*s.facing,vecY:-4.5});
 if(n.frame===84)Object.assign(n,{vecX:18*s.facing,vecY:13.5,shadow:true});
 if(f===97)n.actionState=40;
 return own(p,n);
}
function finish(a,s,c){
 const w=createJumpPreviewState(createStockWalk("ichigo_neixu",s));
 if(s.touch&&!s.inAir)return {...a,...w.actor,id:a.id,actorSymbol:729,frame:1,move:w,active:"move",actionState:0,actionLabel:"站立",neixuAir:null,grounded:true,inAir:false,dampingX:0,dampingY:0,canBeHit:true,isAllowBeHit:true,cachedBodyFrame:1,idleFrame:1};
 const phys=createStockJump("ichigo_neixu",{...s,airHitTimes:0,jumpTimes:0,frame:63});
 const move=resumeJumpFromAction(w,phys,c.tick,{fromFrame:s.actionLabel==="跳砍"?130:105,jumpTimes:0,deferLanding:true,event:"neixu-air-end"});
 return {...a,...move.actor,id:a.id,actorSymbol:729,move,active:"move",actionState:0,neixuAir:null,grounded:!phys.inAir,cachedBodyFrame:null};
}
export function stepTrainingNeixuAir(p,a,input,c,targetBody){
 if(!isOriginalIchigoNeixuAir(p)||a.slot!=="p2"||!a.alive||a.actorSymbol!==729||c.mode!==40)return null;
 const physics={stage:c.stage,camera:c.camera?.targetRect?{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}:c.camera,speedPlus:c.speedPlus??.5};
 const old=a.active==="neixu-air"?a.neixuAir:null;let s;
 const enter=(q,sword)=>advance(p,{...q,id:a.id,phase:sword?"sword":"dive",pose:"attack",actionLabel:sword?"跳砍":"跳招",actionState:sword?10:11,frame:sword?114:80,vecX:0,vecY:0,dampingX:0,dampingY:0,shadow:false,shine:0,qiDelta:0,cues:[],fire:false,touch:false,isApplyG:true,airHitTimes:0,jumpTimes:0,jumping:false,falling:false},c.animation);
 if(!old){
  const k=a.move?.jumpState;
  if(c.actionEnabled===false||a.active!=="move"||!k||(k.airHitTimes??1)<=0||!["rise","midair","descent","fall"].includes(k.phase)||(!input.skill&&!input.attack))return null;
  const q=stepStockJumpPhysics({...k,x:a.x,y:a.y,facing:a.facing},physics);if(!q.inAir)return null;
  s=enter(q,!!input.attack);
 }else{
  if(!ownsNeixuAir(p,old))return null;
  const n={...stepStockJumpPhysics({...old,x:a.x,y:a.y},physics),qiDelta:0,shine:0,cues:[],fire:false};
  const check=old.phase==="dive"&&p.checkArea(old.frame,n.x,n.y,n.facing);
  const target=check&&targetBody&&intersectStockBodies(check,targetBody);
  if(old.phase==="sword"&&old.frame>=123&&old.frame<128&&c.actionEnabled!==false&&input.skill){s=enter(n,false);}
  else if(check&&(target||!n.inAir)){
   s=own(p,{...n,phase:"impact",frame:90,actionLabel:"跳招3",vecX:0,vecY:0,dampingX:0,dampingY:0,shadow:false,shine:0xff0000,cues:[90,1090],touch:!target&&!n.inAir,...(!target?{jumpTimes:2,airHitTimes:1}:{})});
   if(s.touch)floorEntries.add(s);
  }else{if(old.phase==="sword"&&old.frame<128&&c.actionEnabled!==false)n.x+=(Number(!!input.right)-Number(!!input.left))*9*(c.speedPlus??.5);s=advance(p,n,c.animation);}
 }
 if(s.phase==="done")return finish(a,s,c);
 return {...a,...s,actorSymbol:729,active:"neixu-air",neixuAir:s,grounded:!s.inAir,qi:Math.min(300,a.qi+s.qiDelta),cachedBodyFrame:s.frame};
}
export function sampleNeixuAir(p,a,targetBody){
 const s=a.neixuAir;if(!ownsNeixuAir(p,s)||s.frame!==a.frame||!targetBody)return null;
 const area=p.attackArea(s.frame,a.x,a.y,a.facing),rect=area&&intersectStockBodies(area,targetBody);
 return rect?F({hitVO:hit,rect,neixuDive:true}):null;
}
