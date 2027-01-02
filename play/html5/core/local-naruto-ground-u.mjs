// Signed first-form Naruto Mode22 and Arcade Mode20 P2 招1. The detached source #318 belongs
// to the world snapshot, never to the owner/current action.
import {isOriginalNarutoGroundU} from "./original-naruto-ground-u.mjs";
import {narutoUAction,spawnNarutoGroundShot,advanceNarutoGroundShot,sampleNarutoGroundShot,isStockArcadeCpuNarutoGroundUScope,consumeStockArcadeCpuNarutoGroundU,markStockArcadeCpuNarutoGroundU,ownsStockArcadeCpuNarutoGroundU,readNarutoGroundUStageWall} from "./stock-arcade-naruto-ground-u.mjs";
import {createLocalStockActor,applyLocalStockHurt,neutralActor} from "./local-duel-actors.mjs";
import {localStockWorldBody} from "./local-duel-contact.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {advanceStockWalkPosition} from "./stock-walk.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {stockSecondJIntersection} from "./stock-contact-geometry.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {readIchigoSecondJFrame,stockSecondJWorldRect} from "./stock-second-j.mjs";
const f=Object.freeze,empty=f([]);
const credit=(actor,amount)=>({...actor,qi:Math.min(300,(actor.qi??0)+amount)});

export function createLocalNarutoGroundU(pack,playSound,{mission=null,map=null}={}){
 if(!isOriginalNarutoGroundU(pack)||typeof playSound!=="function")return null;
 const arcade=!!mission;
 if(arcade&&!isStockArcadeCpuNarutoGroundUScope(mission,map,pack))return null;
 const inScope=c=>arcade?c.mode===20&&c.arcadeMission===mission&&c.stage===map.stage:c.mode===22;
 const blocked=new WeakSet(),issued=new WeakSet(),fireConsumed=new WeakSet();
 const owns=a=>arcade?ownsStockArcadeCpuNarutoGroundU(a,mission,map,pack):a?.id==="naruto"&&a.slot==="p2"&&a.active==="naruto-u"&&a.uPack===pack&&a.frame>=401&&a.frame<=425;
 function step(a,target,input,c){
  if(!inScope(c)||a.id!=="naruto"||a.slot!=="p2")return null;
  const current=owns(a);
  if(!current&&!(arcade?c.actionEnabled!==false&&consumeStockArcadeCpuNarutoGroundU(mission,map,pack,a,input):c.actionEnabled&&input.zhao1===true&&a.alive&&a.active==="move"&&a.actionState===0&&a.grounded&&!a.inAir&&["idle","walk"].includes(a.pose)))return null;
  const camera={zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect};
  const moved=advanceStockWalkPosition(resolveStagePosition(a,{stage:c.stage,camera}),{speedPlus:c.speedPlus??.5});
  const before=current?a.frame:401,n=arcade&&!current?401:before+Number(c.animation);
  if(n===426){
   if(arcade)return neutralActor({...a,...moved,arcadeCpuGroundU:null,uPack:null,uBody:null,uShot:null,actionGrants:f({})},c.animation);
   const neutral=createLocalStockActor("naruto",moved);
   return {...a,...neutral,hp:a.hp,qi:a.qi,fzqi:a.fzqi,energy:a.energy,energyMax:a.energyMax,uBody:null,uPack:null,uShot:null};
  }
  const spent=c.animation?stepStockGuardEnergyAnimation({...moved,actionState:before>=420?40:11}):moved;
  const action=narutoUAction(pack,{...spent,qi:Math.min(300,(a.qi??0)+Number(c.animation&&n===402)*5)},n);
  if(c.animation&&n===406)playSound(296);
  const hitGap=Math.max(0,(a.hitGap??0)-Number(c.animation));
  const token=arcade?markStockArcadeCpuNarutoGroundU(mission,map,pack,action):null;
  if(arcade&&!token)return null;
  return {...action,...(arcade?{arcadeCpuGroundU:token,actorSymbol:737,actionGrants:n>=411&&n<420?f({zhao2:"招2",bisha:"必杀"}):f({})}:{}),uPack:pack,uBody:pack.body,uShot:c.animation&&n===408?spawnNarutoGroundShot(pack,action,arcade?{worldHold:60}:undefined):null,
   cachedBodyFrame:c.animation?n:a.cachedBodyFrame,hitGap,canBeHit:hitGap===0,isAllowBeHit:hitGap===0};
 }
 function projectiles(prior,rendered,pushed,pair,c){
  if(!inScope(c))return null;
  const owner=rendered.p2;
  const stop=(why,shots)=>({p1:pushed.p1,p2:pushed.p2,ko:null,freeze:0,contacts:[f({kind:"boundary",sourceAction:why,attacker:"p2",target:"p1",sourceFrame:408})],narutoGroundShots:f(shots),narutoGroundUBoundary:why});
  const striker=pushed.p1,marker=arcade&&c.animation&&striker.active==="attack"&&striker.cachedBodyFrame===striker.frame?
    (striker.actionLabel==="砍1"?readStockFirstJFrame("ichigo",striker.frame)?.attack:striker.actionLabel==="砍2"?readIchigoSecondJFrame(striker.frame)?.attack:null):null;
  const strike=marker&&stockSecondJWorldRect(marker,striker);
  const casterBody=arcade&&owns(owner)&&localStockWorldBody(pushed.p2);
  if(strike&&casterBody&&pushed.p2.hitGap===0&&pushed.p2.canBeHit!==false&&pushed.p2.isAllowBeHit!==false&&
    stockSecondJIntersection(strike,{left:casterBody.x,right:casterBody.x+casterBody.width,top:casterBody.y,bottom:casterBody.y+casterBody.height}))
      return stop("naruto-ground-u-caster-interruption",prior??[]);
  const fired=owns(owner)&&owner.frame===408&&owner.uShot&&(!arcade||!fireConsumed.has(owner.uShot))?owner.uShot:null;
  if(!prior?.length&&!fired)return prior?{narutoGroundShots:empty}:null;
  const live=prior?.filter(s=>issued.has(s))??[];
  if(fired){if(arcade)fireConsumed.add(fired);live.push(fired);}
  const shots=[];let result=pair,boundary=null;
  for(const old of live){
   if(arcade)issued.delete(old);
   let shot=advanceNarutoGroundShot(pack,old,c.animation,c.stage,{speedPlus:c.speedPlus??.5});
   if(!shot)continue;
   const t=pushed.p1,body=localStockWorldBody(t);
   const rect=body&&{left:body.x,top:body.y,right:body.x+body.width,bottom:body.y+body.height};
   if(arcade&&shot.phase==="flight"&&strike&&stockSecondJIntersection(strike,pack.bulletArea(shot.x,shot.y,shot.facing)))return stop("naruto-ground-u-projectile-clash",prior??[]);
   if(arcade&&shot.phase==="flight"&&c.animation&&pair.contacts?.length&&pair.ko)boundary="naruto-ground-u-round-transition";
   const overlap=shot.phase==="flight"&&stockSecondJIntersection(pack.bulletArea(shot.x,shot.y,shot.facing),rect);
   if(overlap&&c.animation&&t.alive&&t.canBeHit!==false&&(!arcade||t.isAllowBeHit!==false)&&(t.hitGap??0)===0){
    const wall=arcade&&readNarutoGroundUStageWall(t,map)===shot.facing;
    const known=t.id==="ichigo"&&t.slot==="p1"&&t.grounded&&!t.inAir&&t.y===570&&(!t.isTouchSide||wall)&&t.hp>20&&
      ((t.active==="move"&&["idle","walk"].includes(t.pose))||t.active==="hurt")&&(arcade?t.cachedBodyFrame===t.frame&&!t.steelBody&&!t.hurtOverride&&(t.defenseRate===undefined||t.defenseRate===1)&&(t.flatDefense===undefined||t.flatDefense===0):t.facing===-shot.facing);
    if(!known||result!==pair||pair.contacts?.length||pair.ko||c.suppressContacts||c.timeoutHpLocked){
      blocked.add(shot);boundary="naruto-ground-u-contact";
    }else if(!blocked.has(old)){
      const found=sampleNarutoGroundShot(pack,shot,rect,{wall}),vo=pack.hitVO;
      if(found){
       const hitRect=found.contact,hit=f({id:vo.id,hitVO:vo,kind:"hit",hitType:vo.hitType,sourceAction:"naruto-ground-u",
        attacker:"p2",target:"p1",sourceFrame:408,bulletFrame:shot.frame,hpBefore:t.hp,hpAfter:t.hp-vo.power,
        hpLost:vo.power,rawDamage:vo.power,...(wall?{wall:true,bulletHitSpeedBefore:shot.hitSpeedX,bulletHitSpeedAfter:found.updated.hitSpeedX}:{}),hitRect,hitCenter:f({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),
        hurtVelocity:f({x:vo.hitx*shot.facing,y:0}),effectSoundId:27});
       const victim=applyLocalStockHurt(pair.p1,hit);
       result={...pair,p1:c.trackQi?credit(victim,vo.power*.08):victim,p2:c.trackQi?credit(pair.p2,vo.power*.1):pair.p2,
        freeze:3,contacts:[hit]};
       shot=found.updated;
      }
    }
   }
   if(blocked.has(old))blocked.add(shot);
   issued.add(shot);shots.push(shot);
  }
  if(arcade&&boundary)return stop(boundary,shots);
  return {...result,narutoGroundShots:f(shots),narutoGroundUBoundary:boundary};
 }
 return f({step,projectiles,owns,drawActor(ctx,a){return owns(a)&&pack.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);},
  drawShots(ctx,shots){for(const s of shots??[])if(issued.has(s))pack.draw(ctx,s.frame,s.x,s.y,s.facing,true);}});
}
