// Signed ordinary-form Sasuke practice receiver: source neutral walk/jump/J1.
// No source AI, later combo, guard or unsupported assist/KO route is claimed.
import {isOriginalArcadeCandidateEntry} from "./original-arcade-candidate-entry.mjs";
import {enterSasukeFirstJ,stepSasukeFirstJ,readSasukeFirstJGeometry,readSasukeFirstJHit} from "./stock-sasuke-first-j.mjs";
import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
import {readIchigoNarutoJ1TargetBody} from "./stock-naruto-j.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {resolveStockVillageBodyPush} from "./stock-body-push.mjs";
import {applyLocalStockHurt,createLocalStockActor,makeLocalStockStep} from "./local-duel-actors.mjs";
import {advanceStockWalkPosition} from "./stock-walk.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
const F=Object.freeze;
const base=makeLocalStockStep({capabilities:{p1:["walk","jump","ground-j1"],p2:["walk","jump"]}});
const flat=r=>r?{x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top}:null;
export function createTrainingSasukeHooks(entry){
 if(!isOriginalArcadeCandidateEntry(entry,"sasuke"))return null;
 const clear=a=>{const {sasukeJ,...old}=a;return {...old,...createLocalStockActor("sasuke",a),hp:a.hp,hpMax:a.hpMax,qi:a.qi,fzqi:a.fzqi};};
 function stepActor(a,b,input,c){
  if(a.slot==="p1")return base(a,b,a.active==="attack"?{...input,attack:false}:input,c);
  const camera={zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect};
  const fixed=resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera});
  if(a.active==="sasuke-hurt"){
   const age=a.hurtAge+Number(c.animation),m=advanceStockWalkPosition(fixed);
   if(age>a.hurtHold)return clear(m);
   const frame=798+Math.min(7,age);
   return {...m,hurtAge:age,frame,cachedBodyFrame:c.animation?frame:a.cachedBodyFrame,hitGap:Math.max(0,4-age),
    vecX:Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-.1)};
  }
  let j=a.sasukeJ;
  if(!j&&a.active==="move"&&!a.move.jumpState&&c.actionEnabled!==false){
   const start=advanceStockWalkPosition(fixed);
   j=enterSasukeFirstJ(start,input,{alive:a.alive,grounded:a.grounded,fromWalk:a.pose==="walk"});
  }
  if(!j){const n=base(a,b,input,c);return n.pose==="idle"&&a.pose==="idle"?{...n,idleFrame:c.animation?a.idleFrame%8+1:a.idleFrame}:n;}
  const s=stepSasukeFirstJ(j,{animation:c.animation,constrainedX:a.sasukeJ?fixed.x:j.x,input:{}});
  if(s.pose==="idle")return clear({...a,...s});
  return {...a,...s,sasukeJ:s,active:"sasuke-j",cachedBodyFrame:c.animation?s.frame:a.cachedBodyFrame};
 }
 function body(a){
  if(a.cachedBodyFrame!==a.frame)return null;
  if(a.id==="ichigo")return flat(stockSecondJWorldRect(a.active==="hurt"?readIchigoNarutoJ1TargetBody(a.frame):readStockFirstJFrame("ichigo",a.frame)?.body??(a.pose==="walk"?readStockFirstJFrame("ichigo",1).body:null),a));
  if(a.active==="sasuke-j"){const r=flat(readSasukeFirstJGeometry(a.sasukeJ)?.body);return r?{...r,x:r.x+a.x-a.sasukeJ.x}:null;}
  if(a.active==="sasuke-hurt")return entry.actor.bodyArea(a.frame,a.x,a.y,a.facing);
  return entry.movement.bodyArea(a.frame,a.x,a.y,a.facing);
 }
 const props=a=>({...a,body:body(a),fighterId:a.id,actorSymbol:a.id==="sasuke"?548:642,heavy:3,speedPlus:.5,isTouchSide:a.isTouchSide===true,isCross:false,destroyed:false});
 function pushBodies(a,b){
  const p=resolveStockVillageBodyPush(props(a),props(b),{renderHit:true,gameSpeedPlus:.5},entry);
  return p?{p1:{...a,x:p.xA},p2:{...b,x:p.xB}}:{p1:a,p2:b};
 }
 function contact(a,b,world){
  if(!world.animation||!a.alive||!b.alive)return null;
  if(a.id==="sasuke"&&a.active==="sasuke-j"&&a.cachedBodyFrame===a.frame&&b.hp>20&&
     b.active==="move"&&b.frame===1&&b.cachedBodyFrame===1&&b.grounded&&(b.hitGap??0)===0){
   const dx=a.x-a.sasukeJ.x,body=stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,{...b,x:b.x-dx});
   const h=readSasukeFirstJHit(a.sasukeJ,body);
   if(h)return {hitVO:h.hitVO,rect:{...h.rect,x:h.rect.x+dx}};
  }
  if(a.id==="ichigo"&&a.active==="attack"&&a.actionLabel==="砍1"&&a.cachedBodyFrame===a.frame&&b.hp>40&&b.active==="move"&&b.frame===1&&b.cachedBodyFrame===1&&b.grounded){
   const marker=readStockFirstJFrame("ichigo",a.frame)?.attack,worldBody=body(b);
   if(!marker||!worldBody)return null;
   const rect=stockSecondJIntersection(stockSecondJWorldRect(marker,a),{left:worldBody.x,top:worldBody.y,right:worldBody.x+worldBody.width,bottom:worldBody.y+worldBody.height});
   if(rect)return {hitVO:readStockFirstJHitVO("ichigo"),rect};
  }
  return null;
 }
 function resolveContacts(a,b,world){
  const strike=contact(b,a,world),counter=contact(a,b,world);
  if(!strike&&!counter)return {p1:a,p2:b,contacts:F([]),freeze:0};
  const contacts=[];
  function apply(h,owner,victim){
   const {hitVO,rect}=h,hit=F({id:hitVO.id,kind:"hit",attacker:owner.slot,target:victim.slot,sourceFrame:owner.frame,hitVO,hitType:hitVO.hitType,
    hpBefore:victim.hp,hpAfter:victim.hp-hitVO.power,hitRect:F(rect),hitCenter:F({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),hurtVelocity:F({x:hitVO.hitx*owner.facing,y:0})});
   contacts.push(hit);
   const v=applyLocalStockHurt(victim,hit);
   return {...v,...(victim.id==="sasuke"?{sasukeJ:null,active:"sasuke-hurt",frame:798}:{}),qi:Math.min(300,v.qi+hitVO.power*.08)};
  }
  let p1=strike?apply(strike,b,a):a,p2=counter?apply(counter,a,b):b;
  if(strike)p2={...p2,qi:Math.min(300,p2.qi+strike.hitVO.power*.17)};
  if(counter)p1={...p1,qi:Math.min(300,p1.qi+counter.hitVO.power*.17)};
  return {p1,p2,contacts:F(contacts),freeze:3};
 }
 return F({stepActor,pushBodies,resolveContacts,trackQi:true});
}
