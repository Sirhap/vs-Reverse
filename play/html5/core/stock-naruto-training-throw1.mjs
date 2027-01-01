// Signed #737 floor grab: same buffer and animation clock as other original floor throws.
import {isOriginalNarutoThrow1 as signed} from "./original-naruto-throw1.mjs";
import {createBufferedFloorThrows,stockThrowCapture} from "./stock-buffered-floor-throw.mjs";
import {sampleStockThrowButton} from "./stock-throw-input.mjs";
const F=Object.freeze;
const finish=F({id:"sh12",power:50,hitType:3,hitx:5,hity:0,hurtTime:1000,hurtType:0,isBreakDef:false});
const clock=createBufferedFloorThrows({id:"naruto",symbol:737,specs:{
 1:{signed,start:520,stop:540,qi:10,cues:{525:[525]},capture:stockThrowCapture("sh1"),strikes:{526:finish}},
}});
export function pollNarutoTrainingThrow1(pack,a,b,input,c,body,constrainedX){
 const poll={wall:c.outerTick,poll:c.actionEnabled!==false&&a.active==="move"&&a.grounded===true&&!a.move?.jumpState&&a.actionState===0};
 const attackBuffer=sampleStockThrowButton(a.narutoCatchJ,input.attack,poll),actor={...a,narutoCatchJ:attackBuffer};
 if(c.mode!==40||!signed(pack)||a.id!=="naruto"||a.slot!=="p2"||a.actorSymbol!=null&&a.actorSymbol!==737)return {actor};
 const opts={animation:c.animation,speedPlus:c.speedPlus,constrainedX};
 if(a.active==="naruto-throw1")return {actor,next:clock.step(1,pack,a.narutoThrow1,{...opts,secondaryX:a.vec2X??0,secondaryDamping:a.damping2X??0})};
 if(!poll.poll||!attackBuffer.left)return {actor};
 return {actor,next:clock.enter(1,pack,{...a,actorSymbol:737},b,input,{...opts,attackBuffer,body:body(a),targetBody:body(b)})};
}
export function narutoTrainingThrow1Body(a){
 const s=a?.narutoThrow1,p=a?.narutoThrow1Pack;
 return a?.id==="naruto"&&a.slot==="p2"&&a.actorSymbol===737&&a.grounded===true&&a.alive===true&&a.active==="naruto-throw1"&&a.actionState===11&&clock.isClock(p,s)&&s.phase==="throw"&&s.bodyWarm&&s.frame===a.frame&&a.cachedBodyFrame===a.frame?p.frame(a.frame).body:null;
}
export function sampleNarutoTrainingThrow1(a,b,{animation}={}){
 const p=a.narutoThrow1Pack,s=a.narutoThrow1;
 if(!narutoTrainingThrow1Body(a)||b.hurtOverride||b.isSuperSteelBody===true)return null;
 const h=clock.read(1,p,s,a,b,b.body,{animation});if(!h)return null;
 const {hitVO,rect:hitRect}=h,first=hitVO.hitType===11;
 if(!first&&b.steel)return null;
 const hpAfter=Math.max(0,b.hp-hitVO.power),r=p.attackArea(a.frame,a.x,a.y,a.facing);
 return F({type:"stock-naruto-throw1-hit",kind:"hit",id:hitVO.id,attacker:"p2",target:"p1",sourceFrame:a.frame,victimFrame:b.frame,hitVO,hitType:hitVO.hitType,
  attackRect:F({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height}),bodyRect:F({left:b.body.x,top:b.body.y,right:b.body.x+b.body.width,bottom:b.body.y+b.body.height}),hitRect,
  hitCenter:F({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),hpBefore:b.hp,hpAfter,hpLost:b.hp-hpAfter,rawDamage:hitVO.power,
  ownerQiDelta:Math.min(15,hitVO.power*.17),targetQiDelta:Math.min(20,hitVO.power*.08),
  hurtVelocity:F({x:hitVO.hitx*a.facing,y:0}),effect:F({symbolId:first?397:651,soundId:first?25:9,freezeMs:400}),bypassedGuard:first&&b.defenseActive===true});
}
