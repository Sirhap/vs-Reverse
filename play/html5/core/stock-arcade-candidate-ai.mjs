// Grounded neutral first-form CPU vs standing base Ichigo, on the original Level 1 and signed first-form ranges.
// Reports an original command or an explicit unsupported action. Does not start a game.
import {isVerifiedOriginalMode40SenlinPack} from "./original-mode40-senlin-resources.mjs";
import {source as forestSource} from "./original-arcade-forest-ai-data.mjs";
import {source} from "./original-arcade-candidate-ai-data.mjs";
import {readIchigoNarutoJ1TargetBody} from "./stock-naruto-j.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";
const f=Object.freeze, roles=new Map(), stationary=["skill1","skill2","zhao1","zhao2","zhao3"], moving=["skill2","zhao1","zhao3"];
const point=([a,b,c,d,tx,ty],[x,y])=>[tx+(a*x+c*y)/65536,ty+(b*x+d*y)/65536];
for(const [id,role] of Object.entries({...source,...forestSource})){
  const all={};
  for(const [key,g] of Object.entries(role.skills)){
    if(g.matrix===null){all[key]=f({frame:g.frame,breaks:g.breaks,body:null});continue;}
    // MovieClip.getBounds(_fighterDisplay): child marker -> AImain -> F2 mc.
    const pts=[[0,0],[1319,0],[1319,810],[0,810]].map(p=>point(role.outer,point(role.inner,point(g.matrix,p))).map(q=>q/20));
    const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);const x=Math.min(...xs),y=Math.min(...ys);
    all[key]=f({frame:g.frame,breaks:g.breaks,body:f({x,y,width:Math.max(...xs)-x,height:Math.max(...ys)-y})});
  }
  roles.set(id,f(all));
}
export const readArcadeCandidateNeutralGrant=(id,key)=>Object.hasOwn(source,id)?roles.get(id)[key]??null:null;
export const readArcadeForestNeutralGrant=(id,key)=>Object.hasOwn(forestSource,id)?roles.get(id)[key]??null:null;
// walk end, first J, actual follow grant, endAct, idle, and extra grants inside that window.
const dashBands={sakura:[28,29,40,43],sasuke:[32,33,44,47],kakashi:[28,29,36,39],lee:[27,28,35,38],neji:[26,29,33,40]};
const bands={kakashi:[23,140,148,153,157,["zhao1"],["bisha"]],lee:[22,148,154,160,163,[],[]],neji:[22,122,128,133,137,["zhao1","zhao2"],[]],
             sakura:[23,158,164,170,173,["zhao1"],[]],sasuke:[22,161,169,175,178,[],["bisha"]]};
export function sampleArcadeForestNeutral(args={}){
 const {map,cpu,target}=args;if(!isVerifiedOriginalMode40SenlinPack(map)||!Object.hasOwn(forestSource,cpu?.id))return null;
 const floor=cpu.platformContact;
 if(!( ["idle","walk","j1","dash"].includes(cpu.pose)||cpu.pose==="hurt"&&["idle","walk","j1","dash"].includes(cpu.retainedGrant)&&Number.isInteger(cpu.retainedGrantFrame))||!floor||!map.stage.floors.includes(floor)||target?.platformContact!==floor||
   ![cpu,target].every(a=>a.isTouchBottom===false&&a.y===floor.y&&a.x>floor.xFrom&&a.x<floor.xTo))return null;
 return sampleNeutral(args,true);
}
export function sampleArcadeCandidateNeutral(args={}){return Object.hasOwn(source,args.cpu?.id)?sampleNeutral(args,false):null;}
const world=(body,a)=>({...body,x:a.x+body.x*a.facing-(a.facing<0?body.width:0),y:a.y+body.y});
function base(a){return a&&a.alive===true&&a.inAir===false&&[a.x,a.y].every(Number.isFinite)&&[1,-1].includes(a.facing);}
function targetBodyFrame(a){
  if(a.pose==="idle"&&a.actionState===0&&a.frame===1||a.pose==="walk"&&a.actionState===0&&a.frame>=10&&a.frame<=25||
    a.pose==="attack"&&a.actionLabel==="砍1"&&a.actionState===10&&a.frame>=127&&a.frame<=138||
    a.pose==="attack"&&a.actionLabel==="砍2"&&a.frame>=144&&a.frame<=161&&a.actionState===(a.frame<160?10:40)||
    a.pose==="hurt"&&a.actionState===21&&a.frame>=777&&a.frame<=784)return true;
  return false;
}
function sampleNeutral({level,cpu,target,moveFrame,otherTargets,defenseWasHeld,rng=Math.random},forest){
  const role=roles.get(cpu?.id);
  if(level!==1||!role||cpu.actorSymbol!==(forest?forestSource:source)[cpu.id].actor||!base(cpu)||!base(target)||target.id!=="ichigo"||target.actorSymbol!==642||
     !targetBodyFrame(target)||typeof target.isAllowBeHit!=="boolean"||(!forest&&cpu.isTouchBottom!==true)||cpu.y!==target.y||
     !(Number.isFinite(cpu.qi)&&cpu.qi>=0&&cpu.qi<=300&&Number.isFinite(cpu.energy)&&cpu.energy>=0)||
     !Number.isInteger(moveFrame)||moveFrame<0||moveFrame>60||otherTargets!==0||typeof defenseWasHeld!=="boolean"||typeof rng!=="function")return null;
  const [walkLast,jStart,jFollow,jEnd,jIdle,extraSkills,extraSupers]=bands[cpu.id];
  const [dashFirst,dashLaunch,dashBrake,dashIdle]=dashBands[cpu.id];
  const cid=cpu.pose==="hurt"?cpu.retainedGrant:cpu.pose;
  const free=cid==="idle"||cid==="walk",j1=cid==="j1",dashRole=cid==="dash",at=cpu.frame;
  if(!free&&!j1&&!dashRole||cpu.pose==="dash"&&(at<dashFirst||at>=dashIdle||cpu.actionState!==(at<dashBrake?15:0))||cpu.pose==="hurt"&&cpu.actionState!==21||cpu.pose==="idle"&&(at!==1||cpu.actionState!==0)||
    cpu.pose==="walk"&&(!(at>=10&&at<=walkLast)||cpu.actionState!==0)||cpu.pose==="j1"&&(at<jStart||at>=jIdle||
      cpu.actionState!==(at<jEnd?10:40)))return null;
  const cache=Object.hasOwn(target,"cachedBodyFrame")?target.cachedBodyFrame:target.frame;
  const local=cache===target.frame?readIchigoNarutoJ1TargetBody(target.frame):null;
  const targetBody=local?world(local,target):null,draws=[],inRange={};
  for(const [k,g] of Object.entries(role))inRange[k]=!!g.body&&!!intersectStockBodies(world(g.body,cpu),targetBody);
  const sample=(key,threshold)=>{const roll=rng();if(typeof roll!=="number"||!(roll>=0&&roll<1))throw RangeError("Unexpected AI draw");
    const pass=roll*10<threshold;draws.push(f({key,threshold,roll,pass}));return pass;};
  const targJ=target.actionState===10,targHurt=target.actionState===21,cont=cpu.actionState===10;
  const index=cpu.pose==="hurt"?cpu.retainedGrantFrame:at;
  const follow=j1&&index>=jFollow&&index<jEnd;
  const dist=Math.abs(cpu.x-target.x),dash=sample("dash",!targJ&&cpu.energy>=40&&dist>200&&cpu.facing!==target.facing?.5:0);
  const attack=(free||follow)&&target.isAllowBeHit&&sample("attack",cont&&!targJ?1:.5)&&(cont||inRange.attack),grants=new Set();
  const available=free?(cid==="walk"?moving:stationary):follow?extraSkills:[];
  for(const k of available)if(sample(k,targJ?0:role[k].breaks?(cont?.1:0):(cont?0:.1))&&target.isAllowBeHit&&inRange[k])grants.add(k);
  const supers=dashRole&&index>=dashLaunch&&index<dashBrake?["bisha","bishaUp","bishaSuper"]:free?["bisha","bishaUp",...(cid==="idle"?["bishaSuper"]:[])]:follow?extraSupers:[];
  for(const k of supers)if(role[k]&&cpu.qi>=(k==="bishaSuper"?300:100)){
    const prob=targJ?0:role[k].breaks?(cont?0:.1):targHurt?.2:(cont?0:.2);
    if(sample(k,prob)&&target.isAllowBeHit&&inRange[k])grants.add(k);
  }
  if(!targHurt){sample("catch1",0);sample("catch2",0);}sample("assist",0);
  const pursue=moveFrame<60||sample("move",targJ?2:3);
  let left=pursue&&cpu.x>target.x+40,right=pursue&&cpu.x<target.x-40;
  const nextMoveFrame=left||right?(moveFrame<60?moveFrame+1:0):60;
  if(!left&&!right&&cpu.facing===target.facing){left=cpu.x>target.x;right=!left;}
  const jump=sample("jump",cont?(targHurt?0:1):.01);const drop=sample("jumpDown",.01);sample("downJump",0);
  const defense=(defenseWasHeld&&sample("heldDefense",targHurt?0:targJ?10:2))||sample("defense",targJ?.5:0);
  if(cpu.pose==="hurt"&&cpu.qi>=150&&cpu.hp<=cpu.hpMax*.6)sample("specialSkill",0);
  if(cpu.qi>=200&&cpu.actionState===10&&dist<=80)sample("ghostStep",0);
  const action=cpu.pose==="hurt"?"hurt":(["bishaSuper","bishaUp","bisha","skill2","skill1","zhao3","zhao2",...(attack?["attack"]:[]),"zhao1"].find(k=>k==="attack"||grants.has(k))??
    (dashRole?"dashing":j1?"j1":defense?"defense":dash?"dash":jump?"jump":forest&&drop&&!left&&!right&&cid==="idle"?"jump-down":left||right?"walk":"idle"));
  return f({id:cpu.id,action:action==="attack"&&j1?"follow-j":action,frame:role[action]?.frame??null,nextMoveFrame,left,right,defense,inRange:f(inRange),draws:f(draws)});
}
