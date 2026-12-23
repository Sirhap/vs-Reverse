// Grounded neutral first-form CPU vs standing base Ichigo, zero-to-subsuper Qi.
// Reports an original command or an explicit unsupported action. Does not start a game.
import {source} from "./original-arcade-candidate-ai-data.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";
const f=Object.freeze, roles=new Map(), stationary=["skill1","skill2","zhao1","zhao2","zhao3"], moving=["skill2","zhao1","zhao3"];
const point=([a,b,c,d,tx,ty],[x,y])=>[tx+(a*x+c*y)/65536,ty+(b*x+d*y)/65536];
for(const [id,role] of Object.entries(source)){
  const all={};
  for(const [key,g] of Object.entries(role.skills)){
    // MovieClip.getBounds(_fighterDisplay): child marker -> AImain -> F2 mc.
    const pts=[[0,0],[1319,0],[1319,810],[0,810]].map(p=>point(role.outer,point(role.inner,point(g.matrix,p))).map(q=>q/20));
    const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);const x=Math.min(...xs),y=Math.min(...ys);
    all[key]=f({frame:g.frame,breaks:g.breaks,body:f({x,y,width:Math.max(...xs)-x,height:Math.max(...ys)-y})});
  }
  roles.set(id,f(all));
}
export const readArcadeCandidateNeutralGrant=(id,key)=>roles.get(id)?.[key]??null;
const world=(body,a)=>({...body,x:a.x+body.x*a.facing-(a.facing<0?body.width:0),y:a.y+body.y});
function base(a){return a&&a.alive===true&&a.inAir===false&&a.actionState===0&&[a.x,a.y].every(Number.isFinite)&&[1,-1].includes(a.facing);}
export function sampleArcadeCandidateNeutral({level,cpu,target,moveFrame,otherTargets,defenseWasHeld,rng=Math.random}={}){
  const role=roles.get(cpu?.id);
  if(level!==1||!role||cpu.actorSymbol!==source[cpu.id].actor||!base(cpu)||!base(target)||!["idle","walk"].includes(cpu.pose)||
     target.id!=="ichigo"||target.actorSymbol!==642||target.pose!=="idle"||target.frame!==1||target.hitGap!==0||target.isAllowBeHit!==true||
     cpu.isTouchBottom!==true||cpu.y!==target.y||cpu.pose==="idle"&&cpu.frame!==1||cpu.pose==="walk"&&!(Number.isInteger(cpu.frame)&&cpu.frame>=10&&cpu.frame<=(cpu.id==="sakura"?23:22))||
     !(Number.isFinite(cpu.qi)&&cpu.qi>=0&&cpu.qi<100&&Number.isFinite(cpu.energy)&&cpu.energy>=0)||
     !Number.isInteger(moveFrame)||moveFrame<0||moveFrame>60||otherTargets!==0||defenseWasHeld!==false||typeof rng!=="function")return null;
  const targetBody=world(readStockFirstJFrame("ichigo",1).body,target),draws=[],inRange={};
  for(const [k,g] of Object.entries(role))inRange[k]=!!intersectStockBodies(world(g.body,cpu),targetBody);
  const sample=(key,threshold)=>{const roll=rng();if(!(typeof roll==="number"&&roll>=0&&roll<1))throw RangeError("Unexpected AI draw");
    const pass=roll*10<threshold;draws.push(f({key,threshold,roll,pass}));return pass;};
  const dist=Math.abs(cpu.x-target.x),dash=sample("dash",cpu.energy>=40&&dist>200&&cpu.facing!==target.facing?.5:0);
  const attack=sample("attack",.5)&&inRange.attack,grants=new Set();
  for(const k of cpu.pose==="walk"?moving:stationary)if(sample(k,role[k].breaks?0:.1)&&inRange[k])grants.add(k);
  sample("catch1",0);sample("catch2",0);sample("assist",0);
  const pursue=moveFrame<60||sample("move",3);
  let left=pursue&&cpu.x>target.x+40,right=pursue&&cpu.x<target.x-40;
  const nextMoveFrame=left||right?(moveFrame<60?moveFrame+1:0):60;
  if(!left&&!right&&cpu.facing===target.facing){left=cpu.x>target.x;right=!left;}
  const jump=sample("jump",.01);sample("jumpDown",.01);sample("downJump",0);sample("defense",0);
  // The bottom-floor jumpDown callback returns immediately; random draws are not retried.
  const action=["skill2","skill1","zhao3","zhao2",...(attack?["attack"]:[]),"zhao1"].find(k=>k==="attack"||grants.has(k))??
    (dash?"dash":jump?"jump":left||right?"walk":"idle");
  return f({id:cpu.id,action,frame:role[action]?.frame??null,nextMoveFrame,left,right,inRange:f(inRange),draws:f(draws)});
}
