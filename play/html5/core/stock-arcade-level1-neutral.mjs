// FighterAILogicBase.getAIResult, first column. Ground-floor Naruto vs first-form Ichigo;
// never coerce an unsupported roll into another attack, nor use the VS CPU level-six AI.
import {readOriginalNarutoNeutralRange} from "./stock-cpu-opening-trial.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {readIchigoNarutoJ1TargetBody} from "./stock-naruto-j.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";
const still=Object.freeze({left:false,right:false,attack:false});
const stand=["skill1","skill2","zhao1","zhao2","zhao3"],walk=["skill2","zhao1","zhao3"];
const place=(r,a)=>({...r,x:a.renderX+(a.facing===1?r.x:-r.x-r.width),y:a.renderY+r.y});
export function createArcadeLevelOneFirstContact({rng=Math.random}={}){
 let moveFrame=0,commands=still,phase="neutral",reason=null,decision=null,contact=null,contacts=0,round=0;
 const stop=why=>{reason=why;phase="boundary";commands=still;};
 return Object.freeze({next:({enabled})=>enabled&&!reason?commands:still,
   afterWorld(s,prev,enabled){
    if(!enabled||reason||s.tick===prev.tick)return;
    const which=s.clock?.snapshot().round??1;
    if(which!==round){moveFrame=0;round=which;commands=still;}
    if(s.contacts.length){contact=s.contacts[0];contacts++;}
    if(s.phase!=="battle"||s.freeze>0){commands=still;return;}
    if(!s.animation)return;
    const a=s.p1,b=s.p2;
    const attacking=b.active==="attack"&&b.actionLabel==="砍1",hurt=b.active==="hurt"&&b.actionState===21;
    if(!(attacking||hurt||b.active==="move"&&b.actionState===0)||b.inAir||a.inAir||a.y!==b.y||s.stage.id!=="muyecun"||
       ![a,b].every(x=>x.alive&&Number.isFinite(x.renderX)&&Number.isFinite(x.renderY))){stop("actor-state");return;}
    const attack=a.actionState===10&&a.active==="attack"&&["砍1","砍2"].includes(a.actionLabel),targetHurt=a.actionState===21&&a.active==="hurt";
    const recovery=a.actionState===40&&a.active==="attack"&&["砍1","砍2"].includes(a.actionLabel);
    if(!(attack||targetHurt||recovery||a.active==="move"&&a.actionState===0)){stop("target-state");return;}
    const local=targetHurt?readIchigoNarutoJ1TargetBody(a.frame):readStockFirstJFrame("ichigo",1)?.body;
    const bounds=local?place(local,a):null,dx=Math.abs(a.renderX-b.renderX),draws=[];
    function sample(id,threshold){const roll=rng();if(!(roll>=0&&roll<1))throw RangeError("Invalid AI draw");
      const ok=roll*10<threshold;draws.push(Object.freeze({id,threshold,roll,ok}));return ok;}
    const inRange=k=>bounds&&!!intersectStockBodies(place(readOriginalNarutoNeutralRange(k),b),bounds);
    const ready=!attacking&&!hurt,follow=attacking&&b.frame>=134;
    const dash=sample("dash",!attack&&b.energy>=40&&dx>200&&b.facing!==a.facing?.5:0);
    const j=(ready||follow)&&sample("attack",attack?.5:attacking?1:.5)&&(attacking||inRange("attack"));
    const skills=(ready?(b.pose==="walk"?walk:stand):follow?["zhao1"]:[]).filter(k=>
      sample(k,attack||k==="skill1"||attacking?0:.1)&&inRange(k));
    // With enough Qi a real super can preempt normals. Do not silently substitute a J.
    const supers=[];
    if((ready||follow)&&(b.qi??0)>=100){
      if(sample("bisha",attack?0:follow?0:.1)&&inRange("bisha"))supers.push("bisha");
      if(ready&&sample("bishaUp",attack?0:.2)&&inRange("bishaUp"))supers.push("bishaUp");
      if(ready&&b.pose==="idle"&&b.qi>=300&&sample("bishaSuper",attack?0:.1)&&inRange("bishaSuper"))supers.push("bishaSuper");
    }
    if(!targetHurt){sample("catch1",0);sample("catch2",0);}sample("assist",0);
    const pursue=moveFrame<60||sample("move",attack?2:3);
    let left=pursue&&b.renderX>a.renderX+40,right=pursue&&b.renderX<a.renderX-40;
    moveFrame=left||right?(moveFrame<60?moveFrame+1:0):60;
    if(!left&&!right&&a.facing===b.facing){left=b.x>a.x;right=!left;}
    const jump=sample("jump",attacking?(targetHurt?0:1):.01);sample("jump-down",.01);sample("down-jump",0);
    // Original doJumpDown returns at the map bottom even if its AI lottery won.
    const defense=sample("defense",attack?.5:0);
    const competing=["skill2","skill1","zhao3","zhao2",...(j?[]:["zhao1"])].find(k=>skills.includes(k));
    const blocked=supers.at(-1)??(follow&&j?"naruto-j2":competing??(ready&&!j&&defense?"defense":ready&&!j&&dash?"dash":ready&&!j&&jump?"jump":null));
    decision=Object.freeze({tick:s.outerTick,moveFrame,inAttackRange:inRange("attack"),draws:Object.freeze(draws)});
    if(blocked){stop(blocked);return;}
    phase=hurt?"hurt":attacking?"first-j":"neutral";commands=ready?Object.freeze({left,right,attack:!!j}):still;
   },read:()=>Object.freeze({level:1,reason,phase,decision,commands,contact,contacts})});
}
