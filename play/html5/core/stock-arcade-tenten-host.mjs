// Standalone second-stage Tenten owner. A native HP/guard/KO receiver is not part of this component.
import {isStockArcadeWinnerNextStage} from "./stock-arcade-winner-flow.mjs";
import {isVerifiedOriginalMode40SenlinPack} from "./original-mode40-senlin-resources.mjs";
import {isOriginalTenten} from "./original-stock-tenten.mjs";
import {readArcadeSaiDecision as readSourceAssistDecision} from "./stock-arcade-sai-assist.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
const F=Object.freeze;
const hit=(id,power,hitType,hitx,hurtTime,hurtType)=>F({id,power,hitType,hitx,hity:0,hurtTime,hurtType,isBreakDef:false});
const hits=F({atm1:hit("atm1",10,1,2,800,0),atm2:hit("atm2",50,6,10,0,1)});
const ownSeat=(owner,id)=>owner?.slot==="p2"&&owner.id===id&&[1,-1].includes(owner.facing)&&[owner.x,owner.y,owner.fzqi].every(Number.isFinite);
const p1=t=>t?.slot==="p1"&&t.id==="ichigo";
export function createArcadeTentenHost({mission,stage,media}={}){
 if(!isStockArcadeWinnerNextStage(mission)||mission.index!==1||mission.p1.fighter!=="ichigo"||mission.p2.assister!=="tenten"||
    !["kakashi","lee","neji"].includes(mission.p2.fighter)||mission.map!=="senlin"||!isVerifiedOriginalMode40SenlinPack(stage)||!isOriginalTenten(media))return null;
 const g=stage.stage,entities=[];let actor=null,decision=null,serial=0,closed=false;
 function valid(){if(closed||!isOriginalTenten(media)||!isVerifiedOriginalMode40SenlinPack(stage))throw Error("Retired Tenten host");}
 const read=()=>F({actor:actor?F({...actor}):null,bullets:F(entities.filter(v=>v!==actor).map(v=>F({...v}))),decision});
 function supported(x,y){return Math.abs(y-g.playerBottom)<.001||g.floors.some(f=>Math.abs(f.y-y)<.001&&x>=f.xFrom&&x<=f.xTo);}
 return F({
  // Pass the existing updateAssist draw (target's action state). No extra RNG and no substitute summon command.
  sample(target,roll){valid();if(!p1(target))throw TypeError("Expected P1 Ichigo");return decision=readSourceAssistDecision(mission.aiLevel,target.actionState,roll);},
  step({owner,target,animation=false,effectAnimation=false,paused=false,controlsEnabled=false}={}){
   valid();if(!ownSeat(owner,mission.p2.fighter)||!p1(target))throw TypeError("Wrong Tenten seats");
   const events=[],contacts=[],fx=(type,v,extra)=>events.push(F({type,x:v.x,y:v.y,...extra}));
   function nextActor(){
    const a=actor;a.frame++;
    if(media.sound(a.frame))fx("sound",a,{frame:a.frame});
    if(a.frame===16){a.cinematic=true;fx("bisha",a,{symbol:842,sound:8,y:a.y-50});}
    if(a.frame===38){a.cinematic=false;fx("restore",a);}
    const spawn=media.spawn(a.frame);
    if(spawn){
     const b={id:++serial,kind:spawn.kind,x:a.x+spawn.dx*a.direct,y:a.y+spawn.dy,direct:a.direct,frame:1,hittable:true};entities.push(b);fx("fire",b,{id:b.id,kind:b.kind,frame:a.frame});
    }
    if(a.frame===114){a.isAttacking=false;fx("end-act",a);}
    if(a.frame===117){fx("portal",a,{symbol:776,sound:10});fx("retire",a,{frame:117,parked:1});entities.splice(entities.indexOf(a),1);actor=null;}
   }
   if(!paused&&effectAnimation&&actor?.cinematic)nextActor();
   const pauseWorld=paused||actor?.cinematic===true;
   let fzqi=owner.fzqi;
   if(!pauseWorld){
    if(controlsEnabled&&decision?.assist&&!actor&&owner.alive===true&&owner.grounded===true&&[0,20].includes(owner.actionState)&&fzqi>=100){
     const x=owner.x-30*owner.facing;
     // This stationary lane only owns supported spawns; do not hover above a ledge.
     if(!supported(x,owner.y))throw RangeError("Unsupported Tenten platform edge");
     actor={kind:"tenten",x,y:owner.y,direct:owner.facing,frame:2,cinematic:false,isAttacking:true};entities.push(actor);fzqi=0;fx("portal",actor,{symbol:776,sound:10});fx("call",actor,{frame:2});
    }
    if(animation&&fzqi<100)fzqi+=.2;
    // GameState.getGameSprites returns its live vector: a fired bullet runs this same callback.
    for(let i=0;i<entities.length;i++){
     const s=entities[i];if(s===actor){if(animation&&!s.cinematic)nextActor();continue;}
     const b=media.bullet(s.kind);
     if(s.hittable){
      s.x+=(s.kind==="atm1"?20:30)*.5*s.direct;
      if(s.y>g.playerBottom){s.hittable=false;s.frame=b.hit;fx("floor",s,{id:s.id});}
      else if(s.x>g.right+20||s.x<g.left-20||s.y>g.bottom+20){entities.splice(i,1);fx("miss",s,{id:s.id});continue;}
     }
     if(animation){
      s.frame++;if(s.frame===b.loop)s.frame=1;
      else if(s.frame===b.remove){entities.splice(i,1);fx("bullet-retire",s,{id:s.id,frame:b.remove});}
     }
    }
    if(animation&&!actor?.cinematic&&target.alive===true&&target.grounded===true&&target.frame===1&&target.cachedBodyFrame===1&&
       target.actionLabel==="站立"&&target.actionState===0&&target.canBeHit!==false&&target.isAllowBeHit!==false){
     const body=stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,target);
     for(const s of entities){
      if(s===actor||!s.hittable)continue;const b=media.bullet(s.kind),[x,y,width,height]=b.box;
      const world=stockSecondJWorldRect({x,y,width,height},{x:s.x,y:s.y,facing:s.direct});
      const rect=stockSecondJIntersection(world,body);if(!rect)continue;
      contacts.push(F({id:s.id,kind:s.kind,frame:s.frame,hitVO:hits[s.kind],rect}));s.frame=b.hit;s.hittable=false;
     }
    }
   }
   return F({pauseWorld,state:read(),fzqi,events:F(events),contacts:F(contacts)});
  },read,dispose(){closed=true;entities.length=0;actor=null;decision=null;}
 });
}
