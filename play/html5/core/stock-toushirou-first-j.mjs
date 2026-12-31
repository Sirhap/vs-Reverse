import {hasToushirouDefenseGrant} from "./stock-toushirou-defense.mjs";
import {hasJumpLandingAttack} from "./jump-preview-state.mjs";
import {createStockJump,stepStockJumpPhysics} from "./stock-jump.mjs";
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalToushirouFirstJ,isOriginalToushirouJ23,isOriginalToushirouDirection,isOriginalToushirouU,isOriginalToushirouDownU,isOriginalToushirouUpU} from "./original-stock-toushirou.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const live=new WeakSet(),own=s=>{live.add(s);return Object.freeze(s);};
const hit=Object.freeze({id:"k1",power:30,hitType:1,hitx:2,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const cases=Object.freeze({
 "砍1":Object.freeze({entry:148,move:150,speed:2.4,damping:.24,grant:156,end:161,idle:165,sounds:[152],hit,grants:["砍2","必杀","招1"],next:"砍2"}),
 "砍2":Object.freeze({entry:168,move:172,speed:8,damping:.8,grant:176,end:182,idle:191,sounds:[172],hit:Object.freeze({...hit,id:"k2",power:40,hitx:3,hurtTime:500}),grants:["砍3","超必杀","砍技2"],next:"砍3"}),
 "砍3":Object.freeze({entry:193,move:195,speed:4,damping:.16,grant:201,end:208,idle:213,sounds:[194,195],hit:Object.freeze({...hit,id:"k3",power:70,hitType:6,hitx:5,hity:-5,hurtTime:400}),grants:["上必杀","砍技1","招3","瞬步"]}),
});
const neutralJ=i=>i?.attack===true&&!i.up&&!i.down&&!i.jump;
const attack=i=>i?.attack===true&&!["left","right","up","down","guard","catch","jump","dash","skill","super","assist"].some(k=>i[k]);
export function enterToushirouFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false,fromLanding=false}={}){
 if(!enabled||preempted||alive!==true||grounded!==true||!attack(input)||a?.id!=="toushirou"||
   a.actorSymbol!=null&&a.actorSymbol!==612||![1,-1].includes(a.facing)||a.vecY!==0||![a.x,a.y].every(Number.isFinite)||
   !(a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&Number.isInteger(a.frame)&&a.frame>=10&&a.frame<27&&a.vecX===8*a.facing||fromLanding&&a.pose==="jump"&&a.frame>=75&&a.frame<78&&hasJumpLandingAttack(a.move)))return null;
 return own({id:"toushirou",actorSymbol:612,pose:"attack",actionLabel:"砍1",actionState:10,frame:148,
  x:a.x,y:a.y,facing:a.facing,vecX:0,dampingX:0,vecY:0,pendingEntry:true,soundFrame:null});
}
export function stepToushirouFirstJ(s,{worldRan=true,animation=false,constrainedX=s.x,input,chainPack=null}={}){
 if(!live.has(s))throw TypeError("Expected original Toushirou live strike");
 if(!worldRan)return s;if(!Number.isFinite(constrainedX))throw TypeError("Invalid stage clamp");
 const q=cases[s.actionLabel],source=isOriginalToushirouJ23(chainPack);
 if(!q||s.actionLabel!=="砍1"&&!source)throw TypeError("Missing signed Toushirou combo source");
 const x=constrainedX+(s.pendingEntry?0:s.vecX*STOCK_WALK_SPEED_PLUS);
 const v=s.pendingEntry?s.vecX:Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX);
 if(q.next&&hasToushirouChainGrant(s,q.next)){
  if(source&&neutralJ(input)){
   const next=cases[q.next],frame=next.entry+Number(animation);
   return own({...s,x,frame,actionLabel:q.next,actionState:10,vecX:0,dampingX:0,
      pendingEntry:false,soundFrame:animation&&next.sounds.includes(frame)?frame:null,chainEntry:next.entry});
  }
  if(!source&&s.actionLabel==="砍1"&&attack(input))
   return Object.freeze({...s,x,frame:168,pose:"handoff",actionLabel:"砍2",soundFrame:null});
 }
 const frame=s.frame+Number(animation);
 if(frame===q.idle)return Object.freeze({...s,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,soundFrame:null,chainEntry:null});
 const move=animation&&frame===q.move;
 return own({...s,x,frame,vecX:move?q.speed*s.facing:v,dampingX:move?q.damping:s.dampingX,pendingEntry:false,
   actionState:frame>=q.end?40:10,soundFrame:animation&&q.sounds.includes(frame)?frame:null,chainEntry:null});
}
export function hasToushirouChainGrant(s,action){
 if(!live.has(s)||s.actionState!==10)return false;
 const q=cases[s.actionLabel];
 return !!q&&s.frame>=q.grant&&s.frame<q.end&&q.grants.includes(action);
}
export function readToushirouFirstJHitVO(pack,s){return live.has(s)&&s.actionLabel==="砍1"&&isOriginalToushirouFirstJ(pack)?hit:null;}
export function readToushirouJ23HitVO(pack,s){return live.has(s)&&["砍2","砍3"].includes(s.actionLabel)&&isOriginalToushirouJ23(pack)?cases[s.actionLabel].hit:null;}
export function sampleToushirouFirstJContact(pack,s,t,{animationTick,opposingPair}={}){
 const hitVO=readToushirouFirstJHitVO(pack,s)||readToushirouJ23HitVO(pack,s);
 if(!hitVO||animationTick!==true||opposingPair!==true||!["ichigo","naruto"].includes(t?.id)||t.actorSymbol!==(t.id==="ichigo"?642:737)||
   t.frame!==1||t.cachedBodyFrame!==1||t.actionState!==0||!t.grounded||!t.alive)return null;
 const a=pack.attackArea(s.frame,s.x,s.y,s.facing);
 const rect=a&&stockSecondJIntersection({left:a.x,right:a.x+a.width,top:a.y,bottom:a.y+a.height},stockSecondJWorldRect(readStockFirstJFrame(t.id,1).body,t));
 return rect?Object.freeze({frame:s.frame,rect,hitVO}):null;
}

// FighterMcCtrler.renderFloorAction polls skill2 before skill1. doSkill clears
// the old velocity and grants. F282's own movement script runs on that same poll.
const downHit=Object.freeze({...hit,id:"kj1",power:100,hitType:5,hitx:8,hity:-4,hurtTime:0,hurtType:1});
const upHit=Object.freeze({...hit,id:"kj21",power:50,hitx:3});
const iceHit=Object.freeze({...hit,id:"kj2",power:70,hitType:8,hitx:5,hurtTime:0,hurtType:1});
const skills={
 "砍技1":{entry:215,qi:216,end:238,idle:247,sounds:[219,220]},
 "砍技2":{entry:249,qi:250,end:269,idle:277,sounds:[250,255]},
 "砍技22":{entry:282,qi:283,end:297,idle:302,sounds:[283,288]},
};
const directions=new WeakMap();
export const isToushirouDirection=(pack,s)=>isOriginalToushirouDirection(pack)&&directions.get(s)===pack;
export function readToushirouDirectionHitVO(pack,s){
 if(!isToushirouDirection(pack,s)||!pack.attackArea(s.frame,0,0,1))return null;
 return s.actionLabel==="砍技1"?downHit:[260,261,286,287].includes(s.frame)?upHit:iceHit;
}
export function tickToushirouDirection(pack,a,input,{animation=false,worldRan=true,enabled=true,x=a.x,speedPlus=STOCK_WALK_SPEED_PLUS}={}){
 if(!isOriginalToushirouDirection(pack)||a.id!=="toushirou"||a.actorSymbol!==612||!a.grounded||!a.alive||
   ![1,-1].includes(a.facing)||![x,a.y,speedPlus].every(Number.isFinite))return null;
 const prior=a.active==="candidate-j"&&a.candidateJ?.frame===a.frame?a.candidateJ:null;
 const current=isToushirouDirection(pack,prior)?prior:null;
 if(!worldRan)return current;
 const free=a.active==="move"&&!a.move?.jumpState&&["idle","walk"].includes(a.pose);
 let start=null;
 if(enabled&&input.attack&&!input.super&&!input.catch){
  if(input.up&&current?.actionLabel==="砍技2"&&current.frame>=262&&current.frame<269)start="砍技22";
  else if(input.up&&(free||hasToushirouChainGrant(prior,"砍技2")))start="砍技2";
  else if(input.down&&(free&&a.pose==="idle"||hasToushirouChainGrant(prior,"砍技1")||hasToushirouDefenseGrant(a)))start="砍技1";
 }
 if(!start&&!current)return null;
 const actionLabel=start??current.actionLabel,q=skills[actionLabel],frame=(start?q.entry:current.frame)+Number(animation);
 x+=(prior?.vecX??a.vecX)*speedPlus;
 if(frame===q.idle)return Object.freeze({pose:"idle",x,frame:1,actionState:0,actionLabel:"站立",vecX:0,dampingX:0,qiDelta:0,soundFrame:null});
 const move=start==="砍技22"||animation&&frame===255;
 const vecX=move?16*a.facing:start?0:Math.sign(current.vecX)*Math.max(0,Math.abs(current.vecX)-current.dampingX);
 const n=Object.freeze({id:a.id,actorSymbol:612,actionLabel,pose:"attack",frame,x,y:a.y,facing:a.facing,
   actionState:frame>=q.end?40:11,vecX,vecY:0,dampingX:move?1.6:start?0:current.dampingX,
   qiDelta:animation&&frame===q.qi?10:0,soundFrame:animation&&q.sounds.includes(frame)?frame:null,
   shine:animation&&frame===222?4312815:null});
 directions.set(n,pack);return n;
}

// F315 招1 stays on #612. No detached attacker is created. F326 changes
// damping after this callback's movement, so the next world step still spends 16.
const uLive=new WeakMap();
const zh1=Object.freeze({...hit,id:"zh1",power:25,hitType:4,hitx:5,hurtTime:200});
const zh12=Object.freeze({...zh1,id:"zh12",hurtType:1});
export const isToushirouU=(pack,s)=>isOriginalToushirouU(pack)&&uLive.get(s)===pack;
export function readToushirouUHitVO(pack,s){
 if(!isToushirouU(pack,s)||!pack.attackArea(s.frame,0,0,1))return null;
 return s.frame<335?zh1:zh12;
}
export function tickToushirouU(pack,a,input,{enabled=true,animation=false,worldRan=true,x=a.x,speedPlus=STOCK_WALK_SPEED_PLUS}={}){
 if(!isOriginalToushirouU(pack)||a.id!=="toushirou"||a.actorSymbol!==612||!a.grounded||!a.alive||
    ![1,-1].includes(a.facing)||![x,a.y,speedPlus].every(Number.isFinite))return null;
 const prior=a.active==="candidate-j"&&a.candidateJ?.frame===a.frame?a.candidateJ:null;
 const current=isToushirouU(pack,prior)?prior:null;
 if(!worldRan)return current;
 if(!current){
  const free=a.active==="move"&&!a.move?.jumpState&&["idle","walk"].includes(a.pose);
  if(!enabled||!input.skill||input.up||input.down||input.attack||input.super||input.catch||
    !free&&!hasToushirouChainGrant(prior,"招1"))return null;
 }
 const frame=(current?.frame??315)+Number(animation);
 const extra=a.vec2X??0;
 x+=((prior?.vecX??a.vecX)+extra)*speedPlus;
 const decay=(v,d)=>Math.sign(v)*Math.max(0,Math.abs(v)-d);
 if(frame===346)return Object.freeze({pose:"idle",frame:1,x,actionLabel:"站立",actionState:0,vecX:0,dampingX:0,steelBody:false,isCross:false,shadow:false,qiDelta:0,soundFrame:null,shine:null});
 const n=Object.freeze({id:a.id,actorSymbol:612,pose:"attack",actionLabel:"招1",frame,actionState:frame<339?11:40,
  x,y:a.y,facing:a.facing,vecX:animation&&frame===319?16*a.facing:current?decay(current.vecX,current.dampingX):0,
  vecY:0,dampingX:frame>=326?.8:0,vec2X:decay(extra,a.damping2X??0),
  steelBody:frame>=319&&frame<339,isCross:frame>=319&&frame<326,shadow:frame>=319&&frame<337,
  shine:animation&&frame===319?11593976:null,qiDelta:animation&&frame===316?5:0,
  soundFrame:animation&&[317,320].includes(frame)?frame:null});
 uLive.set(n,pack);return n;
}

// F375 招2 is original stationary floor action. Moving FighterMcCtrler
// grants only 招1/招3. Guard's 招2 grant belongs to its distinct signed lane.
const downULive=new WeakMap();
const zh2=Object.freeze({...hit,id:"zh2",power:50,hitType:8,hitx:2,hurtTime:1000,isBreakDef:true});
const white=Object.freeze({color:16777215,alpha:30}),blue=Object.freeze({color:4312815,alpha:20});
const doubleShine=Object.freeze([white,blue]),whiteShine=Object.freeze([white]),noShine=Object.freeze([]);
export const isToushirouDownU=(pack,s)=>isOriginalToushirouDownU(pack)&&downULive.get(s)===pack;
export function readToushirouDownUHitVO(pack,s){
 return isToushirouDownU(pack,s)&&pack.attackArea(s.frame,0,0,1)?zh2:null;
}
export function tickToushirouDownU(pack,a,input,{enabled=true,animation=false,worldRan=true,x=a.x,speedPlus=STOCK_WALK_SPEED_PLUS}={}){
 if(!isOriginalToushirouDownU(pack)||a.id!=="toushirou"||a.actorSymbol!==612||!a.grounded||!a.alive||
    ![1,-1].includes(a.facing)||![x,a.y].every(Number.isFinite))return null;
 const prior=a.active==="candidate-j"&&a.candidateJ?.frame===a.frame?a.candidateJ:null;
 const current=isToushirouDownU(pack,prior)?prior:null;
 if(!worldRan)return current;
 if(!current){
  const standing=a.active==="move"&&!a.move?.jumpState&&a.pose==="idle"&&a.frame===1&&a.vecX===0;
  const guard=hasToushirouDefenseGrant(a);
  if(guard)x+=a.vecX*speedPlus;
  if(!enabled||!standing&&!guard||!input.skill||!input.down||input.up||input.attack||input.super||input.catch)return null;
 }
 const frame=(current?.frame??375)+Number(animation);
 if(frame===416)return Object.freeze({pose:"idle",frame:1,x,actionLabel:"站立",actionState:0,vecX:0,vecY:0,dampingX:0,qiDelta:0,soundFrame:null,shines:noShine});
 const n=Object.freeze({id:a.id,actorSymbol:612,pose:"attack",actionLabel:"招2",frame,actionState:frame<409?11:40,
  x,y:a.y,facing:a.facing,vecX:0,vecY:0,dampingX:0,qiDelta:animation&&frame===376?10:0,
  soundFrame:animation&&[376,395].includes(frame)?frame:null,
  shines:animation?(frame===395?doubleShine:frame===399?whiteShine:noShine):noShine});
 downULive.set(n,pack);return n;
}

// F432 招3 is a ground-authorized rising body attack. Its own F440
// movePercent uses both signed physics axes; it is not an air-J or air-U.
const upULive=new WeakMap(),ownUpU=(pack,s)=>(upULive.set(s,pack),Object.freeze(s));
const zh3=Object.freeze({...hit,id:"zh3",power:40,hitType:4,hitx:6,hity:-7,hurtTime:500});
export const isToushirouUpU=(pack,s)=>isOriginalToushirouUpU(pack)&&upULive.get(s)===pack;
export function readToushirouUpUHitVO(pack,s){
 return isToushirouUpU(pack,s)&&pack.attackArea(s.frame,0,0,1)?zh3:null;
}
function sourceUpUFrame(n,animation){
 if(animation&&n.frame===433)n.qiDelta=5;
 if(animation&&[436,437].includes(n.frame))n.soundFrame=n.frame;
 if(animation&&n.frame===440)Object.assign(n,{vecX:12*n.facing,vecY:-16,dampingX:.4,dampingY:.4,shadow:true});
 return n;
}
export function tickToushirouUpU(pack,a,input,{enabled=true,animation=false,worldRan=true,x=a.x,speedPlus=STOCK_WALK_SPEED_PLUS,stage,camera}={}){
 if(!isOriginalToushirouUpU(pack)||a.id!=="toushirou"||a.actorSymbol!==612||!a.alive||
    ![1,-1].includes(a.facing)||![x,a.y,speedPlus].every(Number.isFinite))return null;
 const prior=a.active==="candidate-j"&&a.candidateJ?.frame===a.frame?a.candidateJ:null;
 const current=isToushirouUpU(pack,prior)?prior:null;
 if(!worldRan)return current;
 if(!current){
  const free=a.active==="move"&&!a.move?.jumpState&&["idle","walk"].includes(a.pose);
  if(!enabled||!a.grounded||a.inAir||!input.up||!input.skill||input.down||input.attack||input.super||input.catch||
     !free&&!hasToushirouChainGrant(prior,"招3"))return null;
  const n=createStockJump(a.id,{x:x+(prior?.vecX??a.vecX)*speedPlus,y:a.y,facing:a.facing,id:a.id,actorSymbol:612,
     frame:432+Number(animation),phase:"acting",pose:"attack",actionLabel:"招3",actionState:11,shadow:false,
     qiDelta:0,soundFrame:null,platformContact:a.platformContact??a.move?.jumpState?.platformContact??null});
  return ownUpU(pack,sourceUpUFrame(n,animation));
 }
 // BaseGameSprite's physical movement runs before the source callback. A
 // grounded skill that rises does not consume a native K/air attack grant.
 const stageCamera=camera?.targetRect?{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}:camera;
 const phys=stepStockJumpPhysics({...current,x:a.x,y:a.y,vec2X:a.vec2X??0,vec2Y:a.vec2Y??0,
   damping2X:a.damping2X??0,damping2Y:a.damping2Y??0},{stage,camera:stageCamera,speedPlus});
 const n={...phys,grounded:!phys.inAir,controllerOnFloor:current.controllerOnFloor&&!phys.inAir,
   frame:current.frame+Number(animation),qiDelta:0,soundFrame:null};
 // The native idle() clears its action/shadow. If a real air poll already
 // cleared _isTouchFloor, even a physical landing first goes through fall().
 if(n.frame===458){
  const fall=!n.controllerOnFloor;
  return ownUpU(pack,{...n,frame:fall?68:1,fromFrame:458,phase:fall?"fall":"idle",pose:fall?"jump":"idle",
      actionState:0,actionLabel:fall?"落":"站立",vecX:0,shadow:false});
 }
 return ownUpU(pack,sourceUpUFrame(n,animation));
}
