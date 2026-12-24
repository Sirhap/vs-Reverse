// Mode40 P1 Tenten: original stationary City spawn and original Naruto
// source nonlethal type-1 and ordinary type-6 hurt-fly contact.
import {advanceTentenActor,advanceTentenBullet,TENTEN_HITS} from "./stock-tenten-clock.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {readNarutoSecondJTargetBody,stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {applyLocalStockHurt} from "./local-duel-actors.mjs";
import {sampleTrainingTentenHeavyHit} from "./stock-tenten-heavy-contact.mjs";
import {beginStockNarutoTentenFly} from "./stock-naruto-ground-u-fly.mjs";
const F=Object.freeze,empty=F([]);
export const newTrainingTenten=()=>F({actor:null,bullets:empty,serial:0,effects:empty});
export function beginTrainingTentenWall(old,{input={},paused=false,effectAnimation=false,media,stage}){
 let actor=old.actor?{...old.actor}:null,bullets=old.bullets.map(b=>({...b})),serial=old.serial,effects=[...old.effects];
 const events=[],contacts=[];
 function emit(type,v,extra){const event=F({type:type==="miss"&&v.unverifiedOverlap?"unresolved-exit":type,x:v.x,y:v.y,...extra});events.push(event);
  if(type==="portal"||type==="bisha")effects.push(F({...event,age:0}));}
 function stepActor(){
  advanceTentenActor(actor,media,emit,(spawn,a)=>{
   const b={id:++serial,kind:spawn.kind,x:a.x+spawn.dx*a.direct,y:a.y+spawn.dy,direct:a.direct,frame:1,hittable:true};bullets.push(b);emit("fire",b,{id:b.id,kind:b.kind,frame:a.frame});
  },()=>{actor=null;});
 }
 if(!paused&&effectAnimation){
  effects=effects.map(e=>F({...e,age:e.age+1})).filter(e=>e.age<(e.type==="portal"?11:16));
  if(actor?.cinematic)stepActor();
 }
 return {
  pauseWorld:actor?.cinematic===true,
  beforeActor(a){
   if(input.assist&&a.fzqi>=100&&a.alive&&a.grounded&&a.y===stage.playerBottom&&[0,20].includes(a.actionState)){
    actor={kind:"tenten",x:a.x-30*a.facing,y:a.y,direct:a.facing,frame:2,cinematic:false,isAttacking:true};
    emit("portal",actor,{symbol:776,sound:10});emit("call",actor,{frame:2});return {...a,fzqi:0};
   }
   return a;
  },
  afterActor(a,animation){return {...a,fzqi:Math.min(100,a.fzqi+(animation?.2:0))};},
  beforeContacts(pair,world){
   if(actor&&!actor.cinematic&&world.animation)stepActor();
   if(!actor?.cinematic)bullets=bullets.filter(b=>advanceTentenBullet(b,media.bullet(b.kind),stage,world.animation,emit));
   return {suppressContacts:actor?.cinematic===true};
  },
  afterContacts(pair,world){
   const v=pair.p2;
   if(!world.animation||pair.contacts.length||v.id!=="naruto"||!v.alive||v.cachedBodyFrame!==v.frame||v.hitGap>0||v.canBeHit===false||!v.grounded)return pair;
   const body=v.active==="hurt"?readNarutoSecondJTargetBody(v.frame):
    v.active==="move"&&["walk","idle"].includes(v.pose)?readStockFirstJFrame("naruto",1).body:null;
   if(!body)return pair;
   for(const b of bullets){
    if(!b.hittable)continue;
    const spec=media.bullet(b.kind),[x,y,width,height]=spec.box;
    const rect=stockSecondJIntersection(stockSecondJWorldRect({x,y,width,height},{x:b.x,y:b.y,facing:b.direct}),stockSecondJWorldRect(body,v));
    if(!rect)continue;
    if(b.kind==="atm2"){
     const hit=sampleTrainingTentenHeavyHit(media,b,v,{animation:world.animation,stage}),fly=hit&&beginStockNarutoTentenFly(v,hit);
     if(fly){
      b.frame=spec.hit;b.hittable=false;contacts.push(hit);
      return {...pair,p1:{...pair.p1,qi:Math.min(300,pair.p1.qi+7.5)},p2:{...v,...fly.state,groundUFly:fly.state,groundUFlyEvents:fly.receipt.events,active:"ground-u-fly",qi:Math.min(300,v.qi+4)},freeze:24,contacts:F([hit])};
     }
    }
    if(b.kind!=="atm1"||v.hp<=10){if(!b.unverifiedOverlap)emit("unsupported-contact",b,{kind:b.kind,id:b.id});b.unverifiedOverlap=true;continue;}
    const hitVO=TENTEN_HITS.atm1,hit=F({kind:"hit",attacker:"tenten",target:"p2",id:hitVO.id,hitVO,hitType:1,sourceFrame:b.frame,projectileId:b.id,hpBefore:v.hp,hpAfter:v.hp-10,hitRect:F(rect),hitCenter:F({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),hurtVelocity:F({x:2*b.direct,y:0})});
    b.frame=spec.hit;b.hittable=false;contacts.push(hit);
    return {...pair,p1:{...pair.p1,qi:Math.min(300,pair.p1.qi+1.5)},p2:{...applyLocalStockHurt(v,hit),qi:Math.min(300,v.qi+.8)},freeze:3,contacts:F([hit])};
   }
   return pair;
  },
  finish(){const state=F({actor:actor?F(actor):null,bullets:F(bullets.map(F)),serial,effects:F(effects)});
   return F({state,evidence:F({...state,events:F(events),contacts:F(contacts)})});}
 };
}
