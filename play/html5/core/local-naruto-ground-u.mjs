// Signed first-form Naruto Mode22 P2 招1. The detached source #318 belongs
// to the world snapshot, never to the owner/current action.
import {isOriginalNarutoGroundU} from "./original-naruto-ground-u.mjs";
import {narutoUAction,spawnNarutoGroundShot,advanceNarutoGroundShot,sampleNarutoGroundShot} from "./stock-arcade-naruto-ground-u.mjs";
import {createLocalStockActor,applyLocalStockHurt} from "./local-duel-actors.mjs";
import {localStockWorldBody} from "./local-duel-contact.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {advanceStockWalkPosition} from "./stock-walk.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {stockSecondJIntersection} from "./stock-contact-geometry.mjs";
const f=Object.freeze,empty=f([]);
const credit=(actor,amount)=>({...actor,qi:Math.min(300,(actor.qi??0)+amount)});

export function createLocalNarutoGroundU(pack,playSound){
 if(!isOriginalNarutoGroundU(pack)||typeof playSound!=="function")return null;
 const blocked=new WeakSet(),issued=new WeakSet();
 const owns=a=>a?.id==="naruto"&&a.slot==="p2"&&a.active==="naruto-u"&&a.uPack===pack&&a.frame>=401&&a.frame<=425;
 function step(a,target,input,c){
  if(c.mode!==22||a.id!=="naruto"||a.slot!=="p2")return null;
  const current=owns(a);
  if(!current&&!(c.actionEnabled&&input.zhao1===true&&a.alive&&a.active==="move"&&a.actionState===0&&a.grounded&&!a.inAir&&["idle","walk"].includes(a.pose)))return null;
  const camera={zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect};
  const moved=advanceStockWalkPosition(resolveStagePosition(a,{stage:c.stage,camera}),{speedPlus:c.speedPlus??.5});
  const before=current?a.frame:401,n=before+Number(c.animation);
  if(n===426){
   const neutral=createLocalStockActor("naruto",moved);
   return {...a,...neutral,hp:a.hp,qi:a.qi,fzqi:a.fzqi,energy:a.energy,energyMax:a.energyMax,uBody:null,uPack:null,uShot:null};
  }
  const spent=c.animation?stepStockGuardEnergyAnimation({...moved,actionState:before>=420?40:11}):moved;
  const action=narutoUAction(pack,{...spent,qi:Math.min(300,(a.qi??0)+Number(c.animation&&n===402)*5)},n);
  if(c.animation&&n===406)playSound(296);
  const hitGap=Math.max(0,(a.hitGap??0)-Number(c.animation));
  return {...action,uPack:pack,uBody:pack.body,uShot:c.animation&&n===408?spawnNarutoGroundShot(pack,action):null,
   cachedBodyFrame:c.animation?n:a.cachedBodyFrame,hitGap,canBeHit:hitGap===0,isAllowBeHit:hitGap===0};
 }
 function projectiles(prior,rendered,pushed,pair,c){
  const owner=rendered.p2;
  const fired=owns(owner)&&owner.frame===408&&owner.uShot;
  if(!prior?.length&&!fired)return prior?{narutoGroundShots:empty}:null;
  const live=prior?.filter(s=>issued.has(s))??[];
  if(fired)live.push(fired);
  const shots=[];let result=pair,boundary=null;
  for(const old of live){
   let shot=advanceNarutoGroundShot(pack,old,c.animation,c.stage,{speedPlus:c.speedPlus??.5});
   if(!shot)continue;
   const t=pushed.p1,body=localStockWorldBody(t);
   const rect=body&&{left:body.x,top:body.y,right:body.x+body.width,bottom:body.y+body.height};
   const overlap=shot.phase==="flight"&&stockSecondJIntersection(pack.bulletArea(shot.x,shot.y,shot.facing),rect);
   if(overlap&&c.animation&&t.alive&&t.canBeHit!==false&&(t.hitGap??0)===0){
    const known=t.id==="ichigo"&&t.slot==="p1"&&t.grounded&&!t.inAir&&t.y===570&&!t.isTouchSide&&t.hp>20&&
      ((t.active==="move"&&["idle","walk"].includes(t.pose))||t.active==="hurt")&&t.facing===-shot.facing;
    if(!known||result!==pair||pair.contacts?.length||pair.ko||c.suppressContacts||c.timeoutHpLocked){
      blocked.add(shot);boundary="naruto-ground-u-contact";
    }else if(!blocked.has(old)){
      const found=sampleNarutoGroundShot(pack,shot,rect),vo=pack.hitVO;
      if(found){
       const hitRect=found.contact,hit=f({id:vo.id,hitVO:vo,kind:"hit",hitType:vo.hitType,sourceAction:"naruto-ground-u",
        attacker:"p2",target:"p1",sourceFrame:408,bulletFrame:shot.frame,hpBefore:t.hp,hpAfter:t.hp-vo.power,
        hpLost:vo.power,rawDamage:vo.power,hitRect,hitCenter:f({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),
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
  return {...result,narutoGroundShots:f(shots),narutoGroundUBoundary:boundary};
 }
 return f({step,projectiles,owns,drawActor(ctx,a){return owns(a)&&pack.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);},
  drawShots(ctx,shots){for(const s of shots??[])if(issued.has(s))pack.draw(ctx,s.frame,s.x,s.y,s.facing,true);}});
}
