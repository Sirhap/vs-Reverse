// Ordinary #505 native chain. The shared lane keeps input, collision, freeze and KO ownership.
import {enterJuggoFirstJ,stepJuggoFirstJ,readJuggoFirstJHitVO,readJuggoChainHitVO} from "./stock-juggo-first-j.mjs";
import {isOriginalJuggoChain,isOriginalJuggoDirectionJ} from "./original-stock-juggo.mjs";
import {enterJuggoDirectionJ,stepJuggoDirectionJ,isJuggoDirectionJ,readJuggoDirectionJHitVO} from "./stock-juggo-direction-j.mjs";
import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
import {beginStockAssistOrdinaryVictim,stepStockAssistOrdinaryVictim} from "./stock-assist-ordinary-hurt.mjs";
import {appendStockHurtDamage,beginNarutoZhao3Victim,stepNarutoZhao3Victim,releaseNarutoZhao3HurtResume} from "./stock-naruto-zhao3-victim.mjs";
import {getOriginalStockFootstepBuffers} from "./original-stock-footsteps.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {beginSasukeXzJ4Hurt,stepSasukeXzJ4Hurt} from "./stock-sasuke-xz-j4-hurt.mjs";
export const symbol=505,hurtFrame=1085,idleFrames=12;
export {enterJuggoFirstJ as enterJ,stepJuggoFirstJ as stepJ,readJuggoFirstJHitVO as readHitVO};
const enabled=(entry,mode)=>mode===40&&isOriginalJuggoChain(entry.juggoChain);
const directionEnabled=(entry,mode)=>enabled(entry,mode)&&isOriginalJuggoDirectionJ(entry.juggoDirectionJ);
const chainArt=(entry,a)=>a.actionLabel==="砍1"?entry.firstJ:entry.juggoChain;
const chainOptions=(entry,input,mode,a,active)=>enabled(entry,mode)&&a.slot==="p2"
 ?{chainPack:entry.juggoChain,input:active===false?{}:input}:{chainPack:null,input:{}};
const box=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
function stepGround(entry,a,b,input,c,x,clear,base,bodyOf){
 if(!directionEnabled(entry,c.mode)||a.slot!=="p2")return;
 const pack=entry.juggoDirectionJ,prior=a.active==="juggo-direction-j"&&isJuggoDirectionJ(pack,a.juggoDirectionJ)?a.juggoDirectionJ:null;
 const src=prior??enterJuggoDirectionJ(pack,{...a,actorSymbol:symbol},input,{enabled:c.actionEnabled!==false,x,speedPlus:c.speedPlus??.5});
 if(!src)return;
 const n=stepJuggoDirectionJ(pack,src,{animation:c.animation,worldRan:c.worldRan!==false,constrainedX:prior?x:src.x,speedPlus:c.speedPlus??.5,targetBody:bodyOf(b),vec2X:prior?a.vec2X??src.vec2X:src.vec2X,damping2X:prior?a.damping2X??src.damping2X:src.damping2X});
 const gap=Math.max(0,(a.hitGap??0)-Number(c.animation)),actor={...a,...n,active:"juggo-direction-j",juggoDirectionJ:n,candidateJ:null,
  qi:Math.min(300,a.qi+n.qiDelta),cachedBodyFrame:c.animation?n.frame:null,hitGap:gap,canBeHit:!gap,isAllowBeHit:!gap};
 return n.pose==="idle"?clear({...actor,juggoDirectionJ:null,steelBody:false}):actor;
}
function body(entry,a){if(a.active==="juggo-direction-j"&&isJuggoDirectionJ(entry.juggoDirectionJ,a.juggoDirectionJ))return entry.juggoDirectionJ.bodyArea(a.frame,a.x,a.y,a.facing);}
const child=q=>q.frame>=195&&q.frame<209?q.frame-195:0;
function draw(entry,ctx,a,x,y){if(a.active==="juggo-direction-j"&&isJuggoDirectionJ(entry.juggoDirectionJ,a.juggoDirectionJ))return entry.juggoDirectionJ.draw(ctx,a.frame,x,y,a.facing,child(a.juggoDirectionJ));}
function contact(entry,a,b,mode,bodyOf){
 if(directionEnabled(entry,mode)&&a.id==="ichigo"&&a.slot==="p1"&&a.active==="attack"&&a.actionLabel==="砍1"&&b.active==="juggo-direction-j"){
  const mark=readStockFirstJFrame("ichigo",a.frame)?.attack,t=bodyOf(b),r=mark&&t&&stockSecondJIntersection(stockSecondJWorldRect(mark,a),box(t));
  return a.cachedBodyFrame===a.frame&&b.cachedBodyFrame===b.frame&&!b.hitGap&&b.canBeHit!==false&&b.isAllowBeHit!==false&&r?{hitVO:readStockFirstJHitVO("ichigo"),rect:r,steel:b.steelBody===true&&!b.energyOverLoad}:null;
 }
 if(!enabled(entry,mode)||a.id!=="juggo"||a.slot!=="p2"||b.id!=="ichigo"||!b.alive)return;
 const direction=directionEnabled(entry,mode)&&a.active==="juggo-direction-j",chain=a.active==="candidate-j"&&a.actionLabel!=="砍1";
 if(!direction&&!chain)return;
 if(a.cachedBodyFrame!==a.frame||b.cachedBodyFrame!==b.frame||b.hitGap||b.canBeHit===false||b.isAllowBeHit===false)return null;
 const pack=direction?entry.juggoDirectionJ:entry.juggoChain,hitVO=direction?readJuggoDirectionJHitVO(pack,a.juggoDirectionJ):readJuggoChainHitVO(pack,a.candidateJ),m=pack.attackArea(a.frame,a.x,a.y,a.facing),t=bodyOf(b);
 const rect=m&&t&&stockSecondJIntersection(box(m),box(t));return hitVO&&rect?{hitVO,rect}:null;
}
function victimHurt(entry,owner,victim,hit,world){
 if(!enabled(entry,world.mode)||owner.id!=="juggo"||owner.slot!=="p2"||victim.id!=="ichigo"||victim.slot!=="p1"||hit.kind!=="hit")return;
 const vo=hit.hitVO,qi=Math.min(300,victim.qi+Math.min(20,vo.power*.08));
 if(directionEnabled(entry,world.mode)&&owner.active==="juggo-direction-j"&&vo===readJuggoDirectionJHitVO(entry.juggoDirectionJ,owner.juggoDirectionJ)){
  if(vo.id==="kj2")return {...beginStockAssistOrdinaryVictim(victim,hit,{active:"hurt",hold:Math.max(4,Math.round(vo.hurtTime*.03)+3),holdKey:"juggoCatchHold"}),juggoCatchResume:false,currentHurtDamage:appendStockHurtDamage(victim,hit),qi};
  if(vo.id==="kj21")return {...beginNarutoZhao3Victim({...victim,juggoCatchHold:null,juggoCatchResume:false,xzAirHurt:false},hit),qi};
  return;
 }
 if(vo.id!=="k3"||vo!==readJuggoChainHitVO(entry.juggoChain,owner.candidateJ))return;
 return {...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false,qi};
}
function stepVictim(entry,a,c){
 if(!enabled(entry,c.mode)||a.slot!=="p1"||a.id!=="ichigo")return;
 if(a.juggoCatchHold!=null){const n=stepStockAssistOrdinaryVictim(a,c,{holdKey:"juggoCatchHold",resumeKey:"juggoCatchResume"});return n.active==="hurt"&&c.animation?{...n,frame:777,cachedBodyFrame:777}:n;}
 if(a.juggoCatchResume&&c.animation)return {...a,juggoCatchResume:false,canBeHit:true,isAllowBeHit:true};
 if(a.zhao3Victim){const n=stepNarutoZhao3Victim(a,c);if(n)return n.active==="move"?{...n,childFrame:0}:n;}
 if(a.xzAirHurt){const n=stepSasukeXzJ4Hurt(a,c);return {...n,isAllowBeHit:n.canBeHit!==false};}
 const n=releaseNarutoZhao3HurtResume(a,c.animation);if(n!==a)return n;
}
function audio(entry){
 const steps=getOriginalStockFootstepBuffers(entry.steps),buffers={121:entry.firstJ.sound(121),46:entry.movement.sound(46),201:steps[0],202:steps[1],203:steps[2]};
 if(entry.juggoChain)for(const f of [140,164,167])buffers[f]=entry.juggoChain.sound(f);
 if(entry.juggoDirectionJ)for(const f of [197,223,264,284,285])buffers[f]=entry.juggoDirectionJ.sound(f);
 return {ids:Object.keys(buffers).map(Number),buffers,cues:f=>f===121||entry.juggoChain&&[140,164,167].includes(f)||entry.juggoDirectionJ&&[197,223,264,284,285].includes(f)?[f]:[],
  move:a=>a.move?.evidence.event==="launch"?[46]:[15,20].includes(a.footstepFrame)?[201+Math.floor(Math.random()*3)]:[]};
}
const ichigoCatchStopped=(entry,a)=>directionEnabled(entry,40)&&a.juggoCatchHold!=null;
export const ground=Object.freeze({ichigoCatchStopped,directions:directionEnabled,chainArt,chainOptions,stepGround,body,draw,contact,victimHurt,stepVictim,audio});
