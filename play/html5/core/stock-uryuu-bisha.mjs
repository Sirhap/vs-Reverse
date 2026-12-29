// Original #387 F522/F606 bisha; original root owns each marker, not a detached arrow.
import {isOriginalUryuuBisha} from "./original-stock-uryuu.mjs";
import {hasUryuuGroundUGrant,hasUryuuThirdAirSkillGrant} from "./stock-uryuu-first-j.mjs";
import {hasUryuuDashGrant} from "./stock-uryuu-dash.mjs";
import {hasUryuuUpJAirGrant} from "./stock-uryuu-ground.mjs";
import {hasUryuuAirBishaGrant} from "./stock-uryuu-air.mjs";
import {createStockJump,stepStockJumpPhysics} from "./stock-jump.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState,resumeJumpFromAction} from "./jump-preview-state.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,live=new WeakMap(),own=(p,s)=>(live.set(s,p),F(s));
const specs={ground:{start:522,stop:578,cut:526,end:550,ready:551,grantEnd:570,sounds:[533,552],markStart:552,markEnd:562,vo:F({id:"bs",power:300,hitType:5,hitx:20,hity:0,hurtTime:0,hurtType:1,isBreakDef:false,isBisha:true})},air:{start:606,stop:665,cut:611,end:630,ready:631,grantEnd:644,sounds:[607,621,634],markStart:634,markEnd:643,vo:F({id:"sbs",power:280,hitType:5,hitx:10,hity:10,hurtTime:0,hurtType:1,isBreakDef:false,isBisha:true})}};
export const isUryuuBishaClock=(p,s)=>isOriginalUryuuBisha(p,s?.kind)&&live.get(s)===p;
export function enterUryuuBisha(entry,a,target,input,{enabled=true,stage,camera,speedPlus=.5}={}){
 if(!enabled||!a?.alive||a.id!=="uryuu"||a.actorSymbol!==387||a.slot!=="p2"||!input?.super||a.qi<100||!Number.isFinite(a.qi)||![1,-1].includes(a.facing))return null;
 const ground=a.grounded&&!a.inAir;if(ground&&(input.up||input.down))return null;const kind=ground?"ground":"air",pack=kind==="ground"?entry.uryuuGroundBisha:entry.uryuuAirBisha;if(!isOriginalUryuuBisha(pack,kind))return null;
 let source=null,from=null;
 if(ground){if(a.active==="move"&&["idle","walk"].includes(a.pose)&&a.actionState===0){source=a;from=a.pose;}
  else if(hasUryuuDashGrant(entry.dash,a)){source=a;from="瞬步";}
  else if(a.active==="candidate-j"&&hasUryuuGroundUGrant(a.candidateJ)&&a.frame===a.candidateJ.frame){source=a.candidateJ;from=a.actionLabel;}}
 else{if(a.active==="move"&&!a.uryuuAirSpent&&a.move?.jumpState&&(a.move.jumpState.airHitTimes??1)>0&&["rise","midair","descent","fall"].includes(a.move.jumpState.phase)){source=a.move.jumpState;from="jump";}
  else if(a.active==="candidate-j"&&hasUryuuThirdAirSkillGrant(a.candidateJ)&&a.frame===a.candidateJ.frame){source=a.candidateJ;from="砍3";}
  else if(a.active==="uryuu-up-j"&&hasUryuuUpJAirGrant(entry.uryuuUpJ,a.uryuuUpJ)&&a.frame===a.uryuuUpJ.frame){source=a.uryuuUpJ;from="砍技2";}
  else if(hasUryuuAirBishaGrant(entry,a)){source=a.uryuuAir;from="跳砍";}
  }
 if(!source||!ground&&(input.skill||input.attack&&["jump","砍技2"].includes(from)))return null;const spec=specs[kind],phys=stepStockJumpPhysics({...createStockJump("uryuu",{x:a.x,y:a.y,facing:a.facing}),...source,x:a.x,y:a.y,facing:a.facing},{stage,camera,speedPlus,actorSpeedPlus:speedPlus});
 if(kind==="air"&&!phys.inAir)return null;
 return own(pack,{...phys,kind,from,pose:"bisha",phase:"bisha",frame:spec.start,actionLabel:kind==="ground"?"必杀":"空中必杀",actionState:12,qi:a.qi-100,vecX:0,vecY:0,dampingX:0,dampingY:0,isApplyG:true,isCross:false,isFighter:true,isAlive:true,casterOnly:false,bodyWarm:false,airHitTimes:kind==="air"?0:source.airHitTimes,childTick:0,soundFrame:null,shine:false});
}
export function stepUryuuBisha(pack,s,target,{animation=false,worldRan=true,paused=false,stage,camera,speedPlus=.5,x=s.x,y=s.y}={}){
 if(!isUryuuBishaClock(pack,s)||s.phase!=="bisha")throw TypeError("original Uryuu bisha clock required");
 if(paused||!worldRan&&!s.casterOnly)return s;
 const spec=specs[s.kind],phys=worldRan?stepStockJumpPhysics({...s,x,y},{stage,camera,speedPlus,actorSpeedPlus:speedPlus}):s;
 let q={...phys,soundFrame:null,shine:false};if(!animation)return own(pack,q);const f=++q.frame;
 if(s.kind==="air"&&f===607&&target?.alive&&[target.x,target.y].every(Number.isFinite))Object.assign(q,{x:target.x,y:target.y-200,facing:-1,inAir:true});
 if(f===spec.cut)q.casterOnly=true;
 if(f===spec.end)q.casterOnly=false;
 q.bodyWarm=f>=spec.ready;
 if(f===spec.ready)Object.assign(q,s.kind==="ground"?{vecX:-15*q.facing,vecY:0,dampingX:2,dampingY:0}:{vecX:0,vecY:-15,dampingX:0,dampingY:.5});
 if(spec.sounds.includes(f))q.soundFrame=f;
 if(s.kind==="air"&&f===622)q.shine=true;
 q.childTick=s.kind==="ground"&&f>=551&&f<=571?(f-551)%6:s.kind==="air"&&f>=633&&f<=653?(f-633)%6:0;
 if(f===spec.grantEnd)q.actionState=40;
 if(f===spec.stop)Object.assign(q,{frame:q.inAir?63:1,phase:q.inAir?"fall":"idle",pose:q.inAir?"jump":"idle",actionLabel:q.inAir?"落":"站立",actionState:0,vecX:0,casterOnly:false});
 return own(pack,q);
}
export function sampleUryuuBisha(pack,s,a,targetBody){
 if(!isUryuuBishaClock(pack,s)||s.phase!=="bisha"||!s.bodyWarm||s.frame!==a.frame)return null;const spec=specs[s.kind];if(s.frame<spec.markStart||s.frame>spec.markEnd||pack.attackLabel(s.frame)!==spec.vo.id)return null;
 const rect=r=>r&&({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height}),h=stockSecondJIntersection(rect(pack.attackArea(s.frame,a.x,a.y,a.facing)),rect(targetBody));return h?F({hitVO:spec.vo,rect:h}):null;
}

export function resumeUryuuBisha(pack,s,a,tick){
 if(!isUryuuBishaClock(pack,s)||s.phase!=="fall")throw TypeError("original bisha fall required");
 const prior=createJumpPreviewState(createStockWalk(a.id,s)),physics=createStockJump(a.id,{...s,inAir:true,controllerOnFloor:false}),move=resumeJumpFromAction(prior,physics,tick,{fromFrame:specs[s.kind].stop-1,jumpTimes:s.jumpTimes??0,event:"uryuu-bisha-return"});
 return {...a,...s,...move.actor,move:{...move,jumpState:{...move.jumpState,airHitTimes:s.airHitTimes??0}},active:"move",frame:63,actionState:0,actionLabel:"落",grounded:false,uryuuBisha:null,uryuuAirSpent:(s.airHitTimes??0)===0,cachedBodyFrame:null};
}
