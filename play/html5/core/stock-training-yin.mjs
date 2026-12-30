// Original #435 ordinary Mode40 owner. Keep chain source and per-fighter
// policies here rather than teaching the shared lane another ad hoc J table.
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState,resumeJumpFromAction} from "./jump-preview-state.mjs";
import {tickYinGround,isYinGroundClock,yinDirectionPack,sampleYinGround} from "./stock-yin-ground.mjs";
import {enterYinGrantedJ1,enterYinFirstJ,stepYinFirstJ,readYinFirstJHitVO,readYinChainHitVO} from "./stock-yin-first-j.mjs";
import {isOriginalYinChain} from "./original-stock-yin.mjs";
import {getOriginalStockFootstepBuffers} from "./original-stock-footsteps.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
import {beginSasukeXzJ4Hurt,stepSasukeXzJ4Hurt} from "./stock-sasuke-xz-j4-hurt.mjs";
import {beginNarutoZhao3Victim,stepNarutoZhao3Victim,releaseNarutoZhao3HurtResume} from "./stock-naruto-zhao3-victim.mjs";

export const id="yin",symbol=435,hurtFrame=938,idleFrames=12;
export {enterYinFirstJ as enterJ,stepYinFirstJ as stepJ,readYinFirstJHitVO as readHitVO};
const chainArt=(entry,a)=>a.actionLabel==="砍1"?entry.firstJ:entry.yinChain;
const enabled=(entry,mode)=>mode===40&&isOriginalYinChain(entry.yinChain);
const chainOptions=(entry,input,mode,a,active)=>enabled(entry,mode)&&a.slot==="p2"
 ?{chainPack:entry.yinChain,input:active===false?{}:input}:{chainPack:null,input:{}};
const box=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
function stepGround(entry,a,target,input,c,x,clear){
 const j=enterYinGrantedJ1(entry,a,input,{enabled:c.actionEnabled!==false,x,speedPlus:c.speedPlus??.5});
 if(j)return {...a,...j,active:"candidate-j",candidateJ:j,yinGround:null,cachedBodyFrame:c.animation?j.frame:null};
 const n=tickYinGround(entry,{...a,x,actorSymbol:symbol},target,input,c);
 if(!n)return;
 const gap=Math.max(0,(a.hitGap??0)-Number(c.animation)),actor={...a,...n,active:"yin-ground",yinGround:n,candidateJ:null,
  qi:Math.min(300,a.qi+n.qiDelta),grounded:!n.inAir,cachedBodyFrame:n.bodyWarm?n.frame:null,hitGap:gap,canBeHit:!gap,isAllowBeHit:!gap};
 if(n.phase==="idle")return clear({...actor,yinGround:null});
 if(n.phase!=="fall")return actor;
 const move=resumeJumpFromAction(createJumpPreviewState(createStockWalk(id,n)),n,c.tick,{fromFrame:n.frame,jumpTimes:n.jumpTimes});
 return {...actor,...move.actor,move,active:"move",pose:"jump",frame:move.actor.frame,grounded:false,cachedBodyFrame:c.animation?move.actor.frame:null,yinGround:null};
}
function draw(entry,ctx,a,x,y){
 if(a.active==="yin-ground"&&isYinGroundClock(entry,a.yinGround))return yinDirectionPack(entry,a.yinGround.group).draw(ctx,a.frame,x,y,a.facing);
}
function body(entry,a){
 if(a.active==="yin-ground"&&isYinGroundClock(entry,a.yinGround))return yinDirectionPack(entry,a.yinGround.group).bodyArea(a.frame,a.x,a.y,a.facing);
}
function contact(entry,a,b,mode,bodyOf){
 if(!enabled(entry,mode)||a.id!==id||a.slot!=="p2"||b.id!=="ichigo"||!b.alive||a.cachedBodyFrame!==a.frame||b.cachedBodyFrame!==b.frame||b.hitGap||b.canBeHit===false||b.isAllowBeHit===false)return;
 if(a.active==="yin-ground")return sampleYinGround(entry,a.yinGround,a,bodyOf(b),{animation:true})??undefined;
 if(a.active!=="candidate-j")return;
 const pack=chainArt(entry,a),hitVO=(a.actionLabel==="砍1"?readYinFirstJHitVO:readYinChainHitVO)(pack,a.candidateJ);
 const mark=pack.attackArea(a.frame,a.x,a.y,a.facing),target=bodyOf(b),rect=mark&&target&&stockSecondJIntersection(box(mark),box(target));
 return hitVO&&rect?{hitVO,rect}:null;
}
function victimHurt(entry,owner,victim,hit,world){
 if(!enabled(entry,world.mode)||owner.id!==id||owner.slot!=="p2"||victim.id!=="ichigo"||victim.slot!=="p1"||hit.kind!=="hit")return;
 const vo=hit.hitVO;
 if(owner.active==="yin-ground"){
  if(!isYinGroundClock(entry,owner.yinGround)||vo.id!==yinDirectionPack(entry,owner.yinGround.group).attackId(owner.frame))return;
  if(vo.hurtType!==1&&vo.hity===0&&!victim.inAir)return;
 }else if(owner.active!=="candidate-j"||vo!==readYinChainHitVO(entry.yinChain,owner.candidateJ)||!["k4","k5"].includes(vo.id))return;
 const next=vo.hurtType===1?beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit):{...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false};
 return {...next,qi:Math.min(300,victim.qi+vo.power*.08)};
}
function stepVictim(entry,a,c){
 if(!enabled(entry,c.mode)||a.slot!=="p1"||a.id!=="ichigo")return;
 if(a.zhao3Victim){const n=stepNarutoZhao3Victim(a,c);if(n)return n.active==="move"?{...n,childFrame:0}:n;}
 if(a.xzAirHurt){const n=stepSasukeXzJ4Hurt(a,c);return {...n,isAllowBeHit:n.canBeHit!==false};}
 const n=releaseNarutoZhao3HurtResume(a,c.animation);if(n!==a)return n;
}
function audio(entry){
 const steps=getOriginalStockFootstepBuffers(entry.steps),buffers={153:entry.firstJ.sound(153),201:steps[0],202:steps[1],203:steps[2],204:entry.reactions.voice("hurt")};
 if(entry.yinChain)for(const n of [48,93,104,115,118])buffers[n]=entry.yinChain.sound(n);
 for(const [p,ids] of [[entry.yinDirectionJ,[57,153]],[entry.yinDirectionU,[176,187,192]]])if(p)for(const id of ids)buffers[id===153?2153:id]=p.sound(id);
 return {ids:Object.keys(buffers).map(Number),buffers,cues:f=>f===153?[153]:f===355?[2153]:[...(entry.yinChain?.cueIds(f)??[]),...(entry.yinDirectionJ?.cueIds(f)??[]),...(entry.yinDirectionU?.cueIds(f)??[])],
  move:a=>a.pose==="walk"&&[14,19].includes(a.footstepFrame)?[201+Math.floor(Math.random()*3)]:[],hurtId:204};
}
export const ground=Object.freeze({directions:enabled,chainArt,chainOptions,stepGround,draw,body,contact,victimHurt,stepVictim,audio});
