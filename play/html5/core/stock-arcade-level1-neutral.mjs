// FighterAILogicBase.getAIResult, first column. Ground-floor Naruto vs first-form Ichigo;
// never coerce an unsupported roll into another attack, nor use the VS CPU level-six AI.
import {readOriginalNarutoNeutralRange} from "./stock-cpu-opening-trial.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";
const still=Object.freeze({left:false,right:false,attack:false});
const stand=["skill1","skill2","zhao1","zhao2","zhao3"],walk=["skill2","zhao1","zhao3"];
const place=(r,a)=>({...r,x:a.renderX+(a.facing===1?r.x:-r.x-r.width),y:a.renderY+r.y});
export function createArcadeLevelOneFirstContact({rng=Math.random}={}){
 let moveFrame=0,commands=still,phase="neutral",reason=null,decision=null,contact=null;
 const stop=why=>{reason=why;phase="boundary";commands=still;};
 return Object.freeze({next:({enabled})=>enabled&&!reason?commands:still,
   afterWorld(s,prev,enabled){
    if(!enabled||reason||s.tick===prev.tick)return;
    if(s.contacts.length){contact=s.contacts[0];stop("contact");return;}
    if(s.phase!=="battle"){stop("result");return;}
    if(!s.animation)return;
    const a=s.p1,b=s.p2;
    // F128 entry clears actions, F130 changes motion; the first continuation flag is F134.
    // Advance the real J1 during this lock; stop at its continuation window if it missed.
    if(b.active==="attack"&&b.frame>=128&&b.frame<=133){commands=still;phase="first-j";return;}
    if(b.active!=="move"||b.actionState!==0||b.inAir||a.inAir||a.y!==b.y||s.stage.id!=="muyecun"||
       ![a,b].every(x=>x.alive&&Number.isFinite(x.renderX)&&Number.isFinite(x.renderY))||
       a.facing!==-b.facing||b.facing!==Math.sign(a.x-b.x)||b.qi>=100){stop("actor-state");return;}
    const attack=a.actionState===10&&a.active==="attack"&&a.actionLabel==="砍1";
    if(!(attack||a.active==="move"&&a.actionState===0)){stop("target-state");return;}
    const local=readStockFirstJFrame("ichigo",attack?a.frame:1)?.body;
    if(!local){stop("target-frame");return;}
    const bounds=place(local,a),dx=Math.abs(a.renderX-b.renderX),draws=[];
    function sample(id,threshold){const roll=rng();if(!(roll>=0&&roll<1))throw RangeError("Invalid AI draw");
      const ok=roll*10<threshold;draws.push(Object.freeze({id,threshold,roll,ok}));return ok;}
    const inRange=k=>!!intersectStockBodies(place(readOriginalNarutoNeutralRange(k),b),bounds);
    const dash=sample("dash",!attack&&b.energy>=40&&dx>200?.5:0);
    const j=sample("attack",.5)&&inRange("attack");
    const skills=(b.pose==="walk"?walk:stand).filter(k=>sample(k,attack||k==="skill1"?0:.1)&&inRange(k));
    sample("catch1",0);sample("catch2",0);sample("assist",0);
    const pursue=moveFrame<60||sample("move",attack?2:3);
    const left=pursue&&b.renderX>a.renderX+40,right=pursue&&b.renderX<a.renderX-40;
    moveFrame=left||right?(moveFrame<60?moveFrame+1:0):60;
    const jump=sample("jump",.01),jumpDown=sample("jump-down",.01);sample("down-jump",0);
    const defense=sample("defense",attack?.5:0);
    const competing=["skill2","skill1","zhao3","zhao2",...(j?[]:["zhao1"])].find(k=>skills.includes(k));
    // Unported branches stop visibly. Do not run a neutral CPU instead.
    const blocked=competing??(!j&&defense?"defense":!j&&dash?"dash":!j&&jump?"jump":!j&&jumpDown?"jump-down":null);
    decision=Object.freeze({tick:s.outerTick,moveFrame,inAttackRange:inRange("attack"),draws:Object.freeze(draws)});
    if(blocked){stop(blocked);return;}
    phase="neutral";commands=Object.freeze({left,right,attack:j});
   },read:()=>Object.freeze({level:1,reason,phase,decision,commands,contact})});
}
