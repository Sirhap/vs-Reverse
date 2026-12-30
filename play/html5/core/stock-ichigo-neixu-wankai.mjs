import {isOriginalNeixuWanKai} from "./original-stock-ichigo-neixu-transform.mjs";
import {isOriginalNeixuNextCombat} from "./original-stock-ichigo-neixu-next-combat.mjs";
import {createStockWalk,advanceStockWalkPosition} from "./stock-walk.mjs";
import {createJumpPreviewState,stepJumpPreview} from "./jump-preview-state.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {beginStockSingleFocus,stepStockSingleFocus} from "./stock-settlement-stage.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";
const I="ichigo_neixu_wanjie",F=Object.freeze,owners=new WeakMap(),own=(p,s)=>(owners.set(s,p),F(s));
const eOf=e=>e?.id==="ichigo_zero"?e.zeroNeixu:e;
export const ownsNeixuWanKai=(p,s)=>isOriginalNeixuWanKai(p)&&owners.get(s)===p;
const nextHit=F({id:"k1",power:30,hitType:1,hitx:3,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
function nextIdle(a){
 const m=createJumpPreviewState(createStockWalk(I,a));return {...a,...m.actor,id:a.id,actorSymbol:1055,outerFrame:4,move:m,active:"move",pose:"idle",frame:1,cachedBodyFrame:1,idleFrame:1,neixuWanKai:null,neixuNextJ:null,neixuNextHurt:null,actionState:0,canBeHit:true,isAllowBeHit:true};
}
function advance(p,a,s,animation){
 if(!ownsNeixuWanKai(p,s))return null;const n={...s,cues:[],shine:0};
 if(animation){++n.frame;if(n.actorSymbol===729)switch(n.frame){
  case 1262:n.casterOnly=true;n.cues.push(4);break;
  case 1263:case 1305:case 1309:n.cues.push(n.frame);break;
  case 1358:n.shine=0xff0000;n.shake=5;break;
  case 1360:Object.assign(n,{actorSymbol:1055,outerFrame:4,frame:989,actionLabel:"开场",shake:5,shine:0xff0000});break;
 }else switch(n.frame){
  case 991:case 993:n.cues.push(n.frame);break;
  case 1015:n.shake=0;break;
  case 1036:n.casterOnly=false;break;
  case 1047:return nextIdle({...a,...n,qi:a.qi,neixuWanKai:null});
 }}
 const q=own(p,n);return {...a,...q,qi:a.qi,active:"neixu-wankai",neixuWanKai:q,cachedBodyFrame:null};
}
export function stepNeixuWanKai(entry,a,input,c){
 const e=eOf(entry),p=e?.neixuWanKai;if(!isOriginalNeixuWanKai(p)||a.slot!=="p2"||c.mode!==40||!a.alive)return null;
 if(a.active==="neixu-wankai")return advance(p,a,a.neixuWanKai,c.animation);
 if(a.actorSymbol!==729&&! (entry.id==="ichigo_neixu"&&a.actorSymbol==null)||c.actionEnabled===false||a.active!=="move"||a.actionState!==0||!a.grounded||a.inAir||!["idle","walk"].includes(a.pose)||!input.attack||!input.jump||input.down||input.up)return null;
 if(a.qi<300)return {...a,vecX:0};
 const s=own(p,{id:a.id,actorSymbol:729,outerFrame:3,x:a.x+(a.vecX??0)*(c.speedPlus??.5),y:a.y,facing:a.facing,frame:1261,pose:"wankai",actionLabel:"万解",actionState:50,vecX:0,vecY:0,dampingX:0,dampingY:0,casterOnly:false,shake:0,shine:0,canBeHit:false,isAllowBeHit:false,cues:[]});
 return advance(p,{...a,qi:0,candidateJ:null,zeroNeixuJ:null,neixuDirectionJ:null,neixuDownU:null,neixuGroundProjectile:null},s,c.animation);
}
export function advanceNeixuWanKai(entry,battle,animation){
 const a=battle.p2,p=eOf(entry)?.neixuWanKai,s=a.neixuWanKai;if(!s?.casterOnly||!ownsNeixuWanKai(p,s))return null;
 const camera=battle.camera.zoom===3.5?battle.camera:beginStockSingleFocus(battle.camera);
 return {...battle,camera:stepStockSingleFocus(camera,a),p2:advance(p,a,s,animation),outerTick:battle.outerTick+1,animation:false,contacts:F([])};
}
export function stepNeixuNext(entry,a,b,input,c){
 const e=eOf(entry),p=e?.neixuNextCombat;if(!isOriginalNeixuNextCombat(p)||a.actorSymbol!==1055||a.active==="neixu-wankai")return null;
 const camera={zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},fixed=resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera,speedPlus:c.speedPlus??.5});
 const moved=advanceStockWalkPosition(fixed,{speedPlus:c.speedPlus??.5});
 if(a.active==="neixu-next-hurt"){
  const age=a.hurtAge+Number(c.animation),gap=Math.max(0,(a.hitGap??0)-Number(c.animation));if(age>a.hurtHold)return nextIdle(moved);
  const f=897+Math.min(age,7);return {...moved,hurtAge:age,frame:f,cachedBodyFrame:c.animation?f:a.cachedBodyFrame,hitGap:gap,canBeHit:!gap,isAllowBeHit:!gap,vecX:Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-.1)};
 }
 const old=a.active==="neixu-next-j"&&a.neixuNextJ;
 if(old&&owners.get(old)===p||a.active==="move"&&a.grounded&&!a.move?.jumpState&&a.actionState===0&&c.actionEnabled!==false&&input.attack&&!input.jump&&!input.skill&&!input.super&&!input.down&&!input.up&&!input.left&&!input.right){
  const f=old?old.frame+Number(c.animation):115;if(f===127)return nextIdle(moved);
  const n=own(p,{frame:f,vecX:old?f===117&&old.frame!==117?3.3*a.facing:Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-(old.dampingX??0)):0,dampingX:f>=117?.275:0,cue:old&&f===119&&old.frame!==119?119:null});
  return {...moved,...n,actorSymbol:1055,active:"neixu-next-j",neixuNextJ:n,pose:"attack",actionLabel:"砍1",actionState:10,cachedBodyFrame:c.animation||!old?f:a.cachedBodyFrame};
 }
 if(a.active!=="move")return a;
 const prior={...a.move,actor:{...a.move.actor,x:a.x,y:a.y},jumpState:a.move.jumpState?{...a.move.jumpState,x:a.x,y:a.y}:null};
 const n=stepJumpPreview(prior,{left:input.left,right:input.right,jump:input.jump&&!input.attack,down:input.down},{world:c.tick,animation:c.animation,targetX:b.x,stage:c.stage,camera,speedPlus:c.speedPlus??.5,actorSpeedPlus:c.speedPlus??.5,enabled:c.actionEnabled!==false,jumpEnabled:true,airJumpEnabled:true});
 return {...a,...n.actor,id:a.id,actorSymbol:1055,outerFrame:4,move:n,grounded:!n.actor.inAir,active:"move",cachedBodyFrame:c.animation?n.actor.frame:a.cachedBodyFrame,idleFrame:c.animation&&n.actor.pose==="idle"?(a.idleFrame??1)%12+1:a.idleFrame};
}
export function sampleNeixuNextJ(entry,a,b,body,world){
 const p=eOf(entry)?.neixuNextCombat,s=a.neixuNextJ;if(!isOriginalNeixuNextCombat(p)||owners.get(s)!==p||!world.animation||a.cachedBodyFrame!==a.frame||a.frame!==s.frame||b.id!=="ichigo"||b.slot!=="p1"||!b.alive||b.canBeHit===false||b.isAllowBeHit===false||b.hitGap>0||b.cachedBodyFrame!==b.frame)return null;
 const mark=p.attackArea(a.frame,a.x,a.y,a.facing),r=mark&&body&&intersectStockBodies(mark,body);return r?F({hitVO:nextHit,rect:r}):null;
}
export function beginNeixuNextHurt(a,h){
 return {...a,hp:h.hpAfter,active:"neixu-next-hurt",pose:"hurt",actionLabel:"被打",actionState:21,frame:897,cachedBodyFrame:null,neixuNextJ:null,hurtAge:0,hurtHold:Math.max(4,Math.round(h.hitVO.hurtTime*.03)+3),hitGap:4,canBeHit:false,isAllowBeHit:false,vecX:h.hurtVelocity.x,vecY:h.hurtVelocity.y,dampingX:.1,qi:Math.min(300,a.qi+Math.min(20,h.hitVO.power*.08))};
}
