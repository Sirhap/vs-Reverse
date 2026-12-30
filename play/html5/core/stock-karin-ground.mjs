import {isOriginalKarinDirection,isOriginalKarinChain,isOriginalKarinProjectiles} from "./original-stock-karin.mjs";
import {hasKarinDefenseGrant} from "./stock-karin-defense.mjs";
import {hasKarinChainGrant,hasKarinChainAttackGrant} from "./stock-karin-first-j.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";
const F=Object.freeze,clocks=new WeakMap(),own=(p,s)=>(clocks.set(s,p),F(s));
const cases=F({"down-j":{group:"down-j",frame:287,label:"砍技1",idle:318},"up-j":{group:"up-j",frame:342,label:"砍技2",idle:383},"up-j21":{group:"up-j",frame:358,label:"砍技21",idle:383},"down-u":{group:"down-u",frame:444,label:"招2",idle:478},u:{group:"projectiles",frame:400,label:"招1",idle:430},"up-u":{group:"projectiles",frame:494,label:"招3",idle:522}});
const vo=(id,power,hitType,hitx,hity,hurtTime,hurtType,isBreakDef=false)=>F({id,power,hitType,hitx,hity,hurtTime,hurtType,isBreakDef});
const hits=F({kj1atm:vo("kj1",20,4,3,0,500,0),kj21atm:vo("kj21",30,1,4,0,600,0),kj22atm:vo("kj22",30,2,4,0,600,0),kj2atm:vo("kj2",100,6,6,-8,600,0),zh2atm:vo("zh2",80,5,6,-10,800,0,true)});
const cues=new Set([288,308,313,344,345,351,352,358,362,403,404,407,410,446,455,498,499]);
const signed=(p,g)=>g==="projectiles"?isOriginalKarinProjectiles(p):isOriginalKarinDirection(p,g);
export function isKarinGroundClock(p,s){return !!s&&signed(p,s.group)&&clocks.get(s)===p;}
export function hasKarinGroundGrant(p,s,next){
 if(!isKarinGroundClock(p,s))return false;
 if(s.group==="up-j"&&s.frame>=368&&s.frame<375)return ["neutral-bisha","up-u","jump"].includes(next);
 if(s.group==="down-u"&&s.frame>=465&&s.frame<471)return ["neutral-bisha","up-u"].includes(next);
 return false;
}
export function chooseKarinGround(packs,a,i,{enabled=true}={}){
 if(!enabled||!a?.alive||!a.grounded||a.inAir||a.actorSymbol!==425||a.id!=="karin"||a.slot!=="p2"||!i||i.jump||i.super||i.assist)return null;
 const stand=a.active==="move"&&a.actionState===0&&a.pose==="idle",walk=a.active==="move"&&a.actionState===0&&a.pose==="walk",chain=a.active==="candidate-j"&&a.candidateJ?.frame===a.frame,current=a.active==="karin-ground"&&a.karinGround?.frame===a.frame;
 const can=g=>hasKarinDefenseGrant(a)&&["down-j","down-u"].includes(g)||stand&&g!=="up-j21"||walk&&["up-j","u","up-u"].includes(g)||chain&&hasKarinChainGrant(a.candidateJ,g)||current&&hasKarinGroundGrant(packs[a.karinGround.group],a.karinGround,g);
 for(const [g,held] of [["up-j21",i.up&&i.attack],["up-j",i.up&&i.attack],["down-j",i.down&&i.attack],["up-u",i.up&&i.skill],["down-u",i.down&&i.skill],["u",i.skill&&!i.up&&!i.down]])if(held&&!(g==="u"&&i.attack&&(stand||walk||chain&&hasKarinChainAttackGrant(a.candidateJ)))&&can(g)&&signed(packs[cases[g].group],cases[g].group)&&
  (g!=="down-j"||isOriginalKarinChain(packs.chain)))return g;
 return null;
}
export function enterKarinGround(packs,a,i,{enabled=true,x=a?.x,speedPlus=.5}={}){
 const route=chooseKarinGround(packs,a,i,{enabled});if(!route||![1,-1].includes(a.facing)||![x,a.y,speedPlus].every(Number.isFinite))return null;
 const {group,frame,label}=cases[route],p=packs[group],move=frame===358;
 return own(p,{id:"karin",actorSymbol:425,group,route,frame,pose:"attack",actionLabel:label,actionState:11,x:x+(a.vecX??0)*speedPlus,y:a.y,facing:a.facing,vecX:move?10*a.facing:0,vecY:0,dampingX:move?1:0,qiDelta:0,soundFrame:cues.has(frame)?frame:null,shine:false,dustCue:false,slowCue:false,fire:false,bodyWarm:!!p.bodyArea(frame,x,a.y,a.facing)});
}
export function stepKarinGround(p,s,{worldRan=true,animation=false,constrainedX=s.x,target,stage,speedPlus=.5}={}){
 if(!isKarinGroundClock(p,s)||s.pose!=="attack")throw TypeError("Original Karin ground state");
 if(!worldRan)return s;if(!Number.isFinite(constrainedX))throw TypeError("Stage clamp");
 const n={...s,x:constrainedX+s.vecX*speedPlus,vecX:Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX*speedPlus/.5),qiDelta:0,soundFrame:null,shine:false,dustCue:false,slowCue:false,fire:false};
 if(animation){
  const f=++n.frame;
  if([288,445,495].includes(f))n.qiDelta=10;if([343,359,401].includes(f))n.qiDelta=5;
  if([343,350,358].includes(f)){n.vecX=10*n.facing;n.dampingX=1;}
  if(f===358)n.actionLabel="砍技21";
  if(f===298)n.dustCue=true;
  if(f===302&&target&&[target.x,target.y,stage?.right].every(Number.isFinite)){
   const x=target.x<30?target.x+30:target.x>stage.right-30?target.x-30:target.x+30*n.facing;
   Object.assign(n,{x,y:target.y,facing:x<target.x?1:-1,slowCue:true});
  }
  if(f===454)n.shine=true;
  if([404,407,410,499].includes(f))n.fire=true;
  if(cues.has(f))n.soundFrame=f;
  if(f===375||f===471)n.actionState=40;
  if(f===cases[n.route].idle)Object.assign(n,f===318?{pose:"handoff",actionLabel:"砍2"}:{frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0});
  n.bodyWarm=n.frame===1||!!p.bodyArea(n.frame,n.x,n.y,n.facing);
 }
 return own(p,n);
}
export function sampleKarinGround(p,s,a,target){
 if(!isKarinGroundClock(p,s)||a.frame!==s.frame||!target)return null;
 const hitVO=hits[p.attackLabel(s.frame)],area=hitVO&&p.attackArea(s.frame,a.x,a.y,a.facing),rect=area&&intersectStockBodies(area,target);
 return rect?F({hitVO,rect,sourceFrame:s.frame}):null;
}
