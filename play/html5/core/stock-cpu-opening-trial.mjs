// Controlled first stock P2 Naruto decision chain. No intro RNG prefix, no
// default CPU substitution, and no continuation after the first source J.
import {traceStockLevel6Neutral} from "./stock-level6-neutral.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";

// Canonical Naruto parent F2→737 F1→AImain #10 F2→sprite #9→shape #8.
// Raw shape bounds (0,1319,0,810) twips, parent y scale 65582/65536.
const rangeData=Object.freeze({attackAIR:[38908,106327,31,-502],skillAIR:[50094,255004,-214,474,-38852,197783],bishaSuper:[68064,244278,324,-2456,-11,38],bishaUp:[-21,-38,-294,573,-133720,244278],bisha:[76032,116012,84,-964,-12,18],attack:[32920,32142,58,-277],skill1:[106764,74727,197,-454],
  skill2:[107718,95812,289,-641],zhao1:[223088,83632,423,-525],zhao2:[246136,72040,-302,-766],
  zhao3:[62940,46054,-536,-38,-124835,91342]});
const sy=65582/65536;
const empty=Object.freeze({left:false,right:false,attack:false});
const intersects=(a,b)=>Math.min(a.x+a.width,b.x+b.width)>Math.max(a.x,b.x)&&
  Math.min(a.y+a.height,b.y+b.height)>Math.max(a.y,b.y);
const mirror=(r,a)=>({...r,x:a.x+(a.facing===1?r.x:-r.x-r.width),y:a.y+r.y});

export function readOriginalNarutoNeutralRange(key){
  const d=rangeData[key];if(!d)return null;
  const [sx,sy2,x,y,b=0,c=0]=d;
  const corners=[[0,0],[1319,0],[0,810],[1319,810]].map(([u,v])=>[
    (x-3+(sx*u+c*v)/65536)/20,
    ((y+9+(b*u+sy2*v)/65536)*sy-478)/20,
  ]);
  const xs=corners.map(k=>k[0]),ys=corners.map(k=>k[1]);
  const l=Math.min(...xs),t=Math.min(...ys);
  return Object.freeze({x:l,y:t,width:Math.max(...xs)-l,height:Math.max(...ys)-t});
}

export function createStockCpuOpeningTrial(){
  let moveFrame=0,commands=empty,phase="opening",decision=null,commandsUsed=empty,contact=null;
  const toActor=a=>({state:a.actionState,pose:a.pose,alive:a.alive,inAir:!!a.inAir,x:a.x,y:a.y,
    facing:a.facing,energy:a.energy,qi:a.qi??0});
  const body=readStockFirstJFrame("ichigo",1).body;
  return Object.freeze({
    next({enabled}){
      commandsUsed=enabled?commands:empty;return commandsUsed;
    },
    afterWorld(state,previous,enabled){
      if(!enabled||state.tick===previous.tick||phase==="complete"||phase==="unsupported")return;
      const a=state.p1,b=state.p2;
      if(phase==="j"){
        const c=state.contacts.find(e=>e.attacker==="p2"&&e.target==="p1"&&e.id==="k1");
        if(c){contact=c;phase="complete";}
        else if(previous.p2.active==="attack"&&b.active!=="attack")phase="unsupported";
        commands=empty;return;
      }
      if(commandsUsed.attack&&b.active==="attack"){phase="j";commands=empty;return;}
      if(!state.animation)return;
      if(a.id!=="ichigo"||b.id!=="naruto"||a.hitGap>0||b.hitGap>0||
        a.renderX!==a.x||b.renderX!==b.x){
        phase="unsupported";commands=empty;return;
      }
      const inRange=Object.fromEntries(["attack","skill1","skill2","zhao1","zhao2","zhao3"].map(key=>
        [key,intersects(mirror(readOriginalNarutoNeutralRange(key),b),mirror(body,a))]));
      // Explicit per-decision diagnostic tape, separate from the original
      // global random stream and with no simulation writes to actor state.
      const tape=Array((b.pose==="walk"?12:14)+Number(moveFrame===60)).fill(.95);
      const r=traceStockLevel6Neutral({cpu:toActor(b),target:toActor(a),moveFrame,tape,
        fixture:{level:6,otherTargets:0,defenseWasHeld:false,targetCanBeHit:true,exactAuthoredGeometry:true,inRange,
          breaksDefense:{skill1:true,skill2:false,zhao1:false,zhao2:false,zhao3:false}}});
      if(!r?.commands){phase="unsupported";commands=empty;return;}
      decision=Object.freeze({wall:state.outerTick,targetX:a.x,cpuX:b.x,frame:b.frame,
        inAttackRange:inRange.attack,moveFrame,draws:r.draws,commands:r.commands});
      moveFrame=r.nextMoveFrame;commands=r.commands;phase="pursuit";
    },
    read:()=>Object.freeze({phase,decision,commandsUsed,contact,sourceLevel:6,controlledTape:true}),
  });
}
