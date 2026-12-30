// Ordinary #566 砍技1 and separately owned source #169. The travel marker
// zh30atm is only a checker: it has NO HitVO in this fighter's MainTimeline.
import {isOriginalItachiDownJ} from './original-stock-itachi.mjs';
import {readItachiFirstJHitVO,readItachiChainHitVO} from './stock-itachi-first-j.mjs';
import {stepStockJumpPhysics} from './stock-jump.mjs';
import {stockSecondJIntersection} from './stock-second-j.mjs';
const clocks=new WeakMap(),children=new WeakMap(),F=Object.freeze;
const own=(store,pack,s)=>{store.set(s,pack);return F(s);};
const box=r=>r&&({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
const vo=F({id:'kj1',power:130,hitType:7,hitx:10,hity:-2,hurtTime:0,hurtType:1,isBreakDef:false});
export const isItachiDownJClock=(p,s)=>isOriginalItachiDownJ(p)&&clocks.get(s)===p;
export const isItachiClone=(p,s)=>isOriginalItachiDownJ(p)&&children.get(s)===p;
export function enterItachiDownJ(p,a,input,{enabled=true,speedPlus=.5,firstPack,chainPack}={}){
 if(!enabled||!isOriginalItachiDownJ(p)||a?.id!=='itachi'||a.actorSymbol!==566||!a.alive||!a.grounded||a.inAir||a.vecY!==0||
  ![1,-1].includes(a.facing)||![a.x,a.y,a.vecX,speedPlus].every(Number.isFinite)||input?.down!==true||input.attack!==true||
  ['left','right','up','skill','super','special','dash','assist','jump','catch','burst'].some(k=>input[k]))return null;
 const j=a.candidateJ,source=readItachiFirstJHitVO(firstPack,j)??readItachiChainHitVO(chainPack,j),windows={k1:[144,148],k2:[161,168],k3:[185,192]},window=source&&windows[source.id];
 const linked=a.active==='candidate-j'&&j?.frame===a.frame&&window&&a.frame>=window[0]&&a.frame<window[1];
 const idle=a.active==='move'&&a.actionState===0&&a.pose==='idle'&&a.frame===1&&a.vecX===0;
 if(!linked&&!idle)return null;
 return own(clocks,p,{frame:247,pose:'attack',actionLabel:'砍技1',actionState:11,x:a.x+a.vecX*speedPlus,y:a.y,facing:a.facing,vecX:0,vecY:0,dampingX:0,qiDelta:0,soundFrame:null,spawn:false,from:linked?source.id:'idle'});
}
export function stepItachiDownJ(p,s,{worldRan=true,animation=false,constrainedX=s?.x}={}){
 if(!isItachiDownJClock(p,s)||!Number.isFinite(constrainedX))return null;
 if(!worldRan)return s;
 const f=s.frame+Number(animation);
 if(f===268)return F({...s,x:constrainedX,frame:1,pose:'idle',actionLabel:'站立',actionState:0,qiDelta:0,soundFrame:null,spawn:false});
 return own(clocks,p,{...s,x:constrainedX,frame:f,actionState:f>=257?40:11,qiDelta:animation&&f===248?5:0,
  soundFrame:animation&&[248,251].includes(f)?f:null,spawn:animation&&f===252});
}
export function spawnItachiClone(p,s,tick){
 if(!isItachiDownJClock(p,s)||!s.spawn||s.frame!==252)return null;
 const mount=p.cloneMount(s.frame,s.x,s.y,s.facing);if(!mount)return null;
 return own(children,p,{...mount,symbol:169,id:`p2-kj1-${tick}`,birthTick:tick,frame:1,phase:'travel',facing:s.facing,
  vecX:0,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:0,isApplyG:true,isFighter:false,inAir:false,cachedHitFrame:null,triggerFrame:null});
}
export function stepItachiClone(p,s,targetBody,c={}){
 if(!isItachiClone(p,s))return null;if(c.worldRan===false)return s;
 let n=stepStockJumpPhysics(s,{...c,camera:c.camera?.targetRect?{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}:c.camera});
 if(s.phase==='travel'&&targetBody){const check=p.cloneArea(s.frame,n.x,n.y,n.facing,'zh30atm');
  if(check&&stockSecondJIntersection(box(check),box(targetBody)))n={...n,frame:52,phase:'hit',dampingX:4,triggerFrame:s.frame,cachedHitFrame:null};
 }
 if(c.animation){n.frame++;
  if(n.frame===3)n.vecX=3*n.facing;
  if(n.phase==='travel'&&n.frame===51||n.frame===66)return null;
  if(n.frame===58)n.phase='tail';
  n.cachedHitFrame=p.cloneArea(n.frame,n.x,n.y,n.facing,'kj1atm')?n.frame:null;
 }
 return own(children,p,n);
}
export function sampleItachiClone(p,s,victim,targetBody,{animation,worldRan}={}){
 if(!isItachiClone(p,s)||worldRan===false||!animation||s.phase!=='hit'||s.cachedHitFrame!==s.frame||
  victim?.id!=='ichigo'||!victim.alive||victim.hitGap||victim.canBeHit===false||victim.isAllowBeHit===false||!targetBody)return null;
 const marker=p.cloneArea(s.frame,s.x,s.y,s.facing,'kj1atm'),rect=marker&&stockSecondJIntersection(box(marker),box(targetBody));
 return rect?{state:s,hit:F({hitVO:vo,rect,sourceFrame:s.frame,detachedSymbol:169}),gain:vo.power*.13}:null;
}
export function advanceItachiClones(p,prior,clock,targetBody,c){
 if(!isOriginalItachiDownJ(p))return F([]);if(c.worldRan===false)return prior;
 const live=prior.filter(q=>isItachiClone(p,q)),newChild=spawnItachiClone(p,clock,c.tick);
 if(newChild)live.push(newChild);
 return F(live.map(q=>stepItachiClone(p,q,targetBody,c)).filter(Boolean));
}
