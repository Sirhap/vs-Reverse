// Ordinary #566 招2 F475–505, independent #285 source. No borrowing #169.
import {isOriginalItachiDownU} from './original-stock-itachi.mjs';
import {readItachiFirstJHitVO,readItachiChainHitVO} from './stock-itachi-first-j.mjs';
import {stepStockJumpPhysics} from './stock-jump.mjs';
import {stockSecondJIntersection} from './stock-second-j.mjs';
const clocks=new WeakMap(),children=new WeakMap(),F=Object.freeze;
const own=(store,pack,s)=>{store.set(s,pack);return F(s);};
const box=r=>r&&({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
const hitVO=F({zh2atm:F({id:'zh2',power:30,hitType:1,hitx:3,hity:-5,hurtTime:500,hurtType:0,isBreakDef:false}),zh21atm:F({id:'zh21',power:50,hitType:3,hitx:2,hity:-5,hurtTime:500,hurtType:0,isBreakDef:false})});
export const isItachiDownUClock=(p,s)=>isOriginalItachiDownU(p)&&clocks.get(s)===p;
export const isItachiDownUClone=(p,s)=>isOriginalItachiDownU(p)&&children.get(s)===p;
export function enterItachiDownU(p,a,input,{enabled=true,speedPlus=.5,firstPack,chainPack}={}){
 if(!enabled||!isOriginalItachiDownU(p)||a?.id!=='itachi'||a.actorSymbol!==566||!a.alive||!a.grounded||a.inAir||a.vecY!==0||
  ![1,-1].includes(a.facing)||![a.x,a.y,a.vecX,speedPlus].every(Number.isFinite)||input?.down!==true||input.skill!==true||
  ['left','right','up','attack','super','special','dash','assist','jump','catch','burst'].some(k=>input[k]))return null;
 const j=a.candidateJ,source=readItachiFirstJHitVO(firstPack,j)??readItachiChainHitVO(chainPack,j),windows={k1:[144,148],k3:[185,192]},window=source&&windows[source.id];
 const linked=a.active==='candidate-j'&&j?.frame===a.frame&&window&&a.frame>=window[0]&&a.frame<window[1];
 const idle=a.active==='move'&&a.actionState===0&&a.pose==='idle'&&a.frame===1&&a.vecX===0;
 if(!linked&&!idle)return null;
 return own(clocks,p,{frame:475,pose:'attack',actionLabel:'招2',actionState:11,x:a.x+a.vecX*speedPlus,y:a.y,facing:a.facing,vecX:0,vecY:0,dampingX:0,soundFrame:null,spawn:false,from:linked?source.id:'idle'});
}
export function stepItachiDownU(p,s,{worldRan=true,animation=false,constrainedX=s?.x}={}){
 if(!isItachiDownUClock(p,s)||!Number.isFinite(constrainedX))return null;if(!worldRan)return s;
 const f=s.frame+Number(animation);
 if(f===505)return F({...s,x:constrainedX,frame:1,pose:'idle',actionLabel:'站立',actionState:0,soundFrame:null,spawn:false});
 return own(clocks,p,{...s,x:constrainedX,frame:f,actionState:f>=496?40:11,soundFrame:animation&&f===480?480:null,spawn:animation&&f===479});
}
export function hasItachiDownUGrant(p,s,route){return isItachiDownUClock(p,s)&&s.frame>=489&&s.frame<496&&['up-bisha','ground-bisha','up-u'].includes(route);}
export function spawnItachiDownUClone(p,s,tick){
 if(!isItachiDownUClock(p,s)||!s.spawn||s.frame!==479)return null;
 const mount=p.cloneMount(s.frame,s.x,s.y,s.facing);if(!mount)return null;
 return own(children,p,{...mount,symbol:285,id:`p2-zh2-${tick}`,birthTick:tick,frame:1,phase:'travel',facing:s.facing,
  vecX:0,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:0,isApplyG:true,isFighter:false,inAir:false,cachedHitFrame:null,triggerFrame:null,cueFrame:null});
}
const hitName=f=>f>=28&&f<=30?'zh2atm':f>=38&&f<=39?'zh21atm':null;
export function stepItachiDownUClone(p,s,targetBody,c={}){
 if(!isItachiDownUClone(p,s))return null;if(c.worldRan===false)return s;
 let n={...stepStockJumpPhysics(s,{...c,camera:c.camera?.targetRect?{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}:c.camera}),cueFrame:null};
 if(s.phase==='travel'&&targetBody){const check=p.cloneArea(s.frame,n.x,n.y,n.facing,'zh30atm');
  if(check&&stockSecondJIntersection(box(check),box(targetBody)))n={...n,frame:26,phase:'hit',vecX:5*n.facing,vecY:-10,dampingX:1,dampingY:.5,triggerFrame:s.frame,cachedHitFrame:null};
 }
 if(c.animation){n.frame++;
  if(n.frame===3)n.vecX=15*n.facing;
  if(n.phase==='travel'&&n.frame===25||n.frame===47)return null;
  if(n.frame===43)n.phase='tail';
  const marker=hitName(n.frame);n.cachedHitFrame=marker&&p.cloneArea(n.frame,n.x,n.y,n.facing,marker)?n.frame:null;
  if(p.cloneCueIds(n.frame).length)n.cueFrame=n.frame;
 }
 return own(children,p,n);
}
export function sampleItachiDownUClone(p,s,victim,targetBody,{animation,worldRan}={}){
 if(!isItachiDownUClone(p,s)||worldRan===false||!animation||s.phase!=='hit'||s.cachedHitFrame!==s.frame||
  victim?.id!=='ichigo'||!victim.alive||victim.hitGap||victim.canBeHit===false||victim.isAllowBeHit===false||!targetBody)return null;
 const name=hitName(s.frame),vo=hitVO[name],marker=name&&p.cloneArea(s.frame,s.x,s.y,s.facing,name),rect=marker&&stockSecondJIntersection(box(marker),box(targetBody));
 return vo&&rect?{state:s,hit:F({hitVO:vo,rect,sourceFrame:s.frame,detachedSymbol:285}),gain:vo.power*.13}:null;
}
export function advanceItachiDownUClones(p,prior,clock,targetBody,c){
 if(!isOriginalItachiDownU(p))return F([]);if(c.worldRan===false)return prior;
 const live=prior.filter(q=>isItachiDownUClone(p,q)),newChild=spawnItachiDownUClone(p,clock,c.tick);
 if(newChild)live.push(newChild);
 return F(live.map(q=>stepItachiDownUClone(p,q,targetBody,c)).filter(Boolean));
}
