import {hasYinDefenseGrant} from "./stock-yin-defense.mjs";
// #435 original ground directional roots. The F361 target-relative warp,
// F333 alternate down-U grant and F421/F516 J restart are distinct source paths.
import {isOriginalYinDirection} from "./original-stock-yin.mjs";
import {hasYinChainGrant} from "./stock-yin-first-j.mjs";
import {createStockJump,stepStockJumpPhysics} from "./stock-jump.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,clocks=new WeakMap(),own=(pack,s)=>(clocks.set(s,pack),F(s));
const routes=F({"down-j":[300,339,347,"砍技1","direction-j"],"up-j":[353,395,395,"砍技2","direction-j"],
 u:[402,425,431,"招1","direction-u"],"down-u":[449,468,482,"招2","direction-u"],"down-u-alt":[456,468,482,"招21","direction-u"],"up-u":[500,521,527,"招3","direction-u"]});
const vo=(id,power,hitType,hitx,hity,hurtTime,hurtType,isBreakDef=false)=>F({id,power,hitType,hitx,hity,hurtTime,hurtType,isBreakDef});
const hits=F({kj1:vo("kj1",20,1,2,0,500,0),kj2:vo("kj2",80,6,3,0,500,0),kj21:vo("kj21",40,1,10,-6,0,1),
 zh1:vo("zh1",30,4,3,0,400,0),zh12:vo("zh12",30,4,-8,0,400,0),zh2:vo("zh2",130,5,15,0,0,1,true),zh3:vo("zh3",40,4,2,-2,400,0),zh31:vo("zh31",40,4,-8,8,400,0)});
export function yinDirectionPack(e,g){return routes[g]?.[4]==="direction-j"?e.yinDirectionJ:e.yinDirectionU;}
export function isYinGroundClock(e,s){return !!s&&Object.hasOwn(routes,s.group)&&isOriginalYinDirection(yinDirectionPack(e,s.group),routes[s.group][4])&&clocks.get(s)===yinDirectionPack(e,s.group);}
export function hasYinGroundGrant(e,s,next){
 if(!isYinGroundClock(e,s))return false;
 if(s.group==="down-j"&&s.frame>=333&&s.frame<339)return ["neutral-bisha","down-u-alt"].includes(next);
 if(s.group==="u"&&s.frame>=421&&s.frame<425||s.group==="up-u"&&s.frame>=516&&s.frame<521)return next==="j1";
 return false;
}
export function chooseYinGround(e,a,i,{enabled=true}={}){
 if(!enabled||!a?.alive||a.id!=="yin"||a.slot!=="p2"||a.actorSymbol!==435||!a.grounded||a.inAir||!i||i.super||i.assist)return null;
 const stand=a.active==="move"&&a.actionState===0&&a.pose==="idle",walk=a.active==="move"&&a.actionState===0&&a.pose==="walk",
  chain=a.active==="candidate-j"&&a.candidateJ?.frame===a.frame,current=a.active==="yin-ground"&&a.yinGround?.frame===a.frame;
 const guard=hasYinDefenseGrant(a);
 const can=g=>guard&&["down-j","down-u"].includes(g)||stand&&g!=="down-u-alt"||walk&&["up-j","u","up-u"].includes(g)||chain&&hasYinChainGrant(a.candidateJ,g)||current&&hasYinGroundGrant(e,a.yinGround,g);
 // Native floor order is skill2, skill1, zhao3, zhao2, attack, zhao1.
 for(const [g,held] of [["up-j",i.up&&i.attack],["down-j",i.down&&i.attack],["up-u",i.up&&i.skill],["down-u-alt",i.down&&i.skill],["down-u",i.down&&i.skill],["u",i.skill&&!i.up&&!i.down]])
  if(held&&!(g==="u"&&i.attack&&(stand||walk))&&can(g)&&isOriginalYinDirection(yinDirectionPack(e,g),routes[g][4]))return g;
 return null;
}
function sourceFrame(p,n,target,stage){
 const f=n.frame;
 const gain=[301,354,450].includes(f)?10:[403,501].includes(f)?5:0;
 if(gain)n.qiDelta=gain;
 if(f===305)Object.assign(n,{vecX:10*n.facing,vecY:0,dampingX:.5,dampingY:0});
 if(f===359)Object.assign(n,{slowCue:true,dustCue:true});
 if(f===361&&target&&[target.x,target.y,stage?.right].every(Number.isFinite)){
  const x=target.x<50?target.x+50:target.x>stage.right-50?target.x-50:target.x+50*n.facing;
  Object.assign(n,{x,y:target.y,facing:x<target.x?1:-1,teleported:true});
 }
 if(f===363||f===451||f===457)n.shadow=true;
 if(f===365)Object.assign(n,{vecX:10*n.facing,vecY:0,dampingX:1,dampingY:0});
 if(f===375)Object.assign(n,{vecX:-10*n.facing,vecY:0,dampingX:.5,dampingY:0});
 if(f===381)n.shadow=false;
 if(f===451||f===457)Object.assign(n,{vecX:5*n.facing,vecY:0,dampingX:0,dampingY:0});
 if(f===456)n.actionLabel="招21"; // ordinary 招2's own root naturally reaches the same label.
 if(f===464)n.dampingX=.5;
 if(f===465)Object.assign(n,{shadow:false,shine:true});
 if(f===routes[n.group][1])n.actionState=40;
 n.soundFrame=p.cueIds(f).length?f:null;n.bodyWarm=!!p.bodyArea(f,n.x,n.y,n.facing);return n;
}
export function tickYinGround(e,a,target,input,c){
 if(a.id!=="yin"||a.slot!=="p2"||a.actorSymbol!==435||!a.alive)return null;
 const s=a.active==="yin-ground"&&isYinGroundClock(e,a.yinGround)?a.yinGround:null,
  route=chooseYinGround(e,a,input,{enabled:c.worldRan!==false&&c.actionEnabled!==false}),camera=c.camera?.targetRect?{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}:c.camera,speedPlus=c.speedPlus??.5;
 if(route){
  const p=yinDirectionPack(e,route),r=routes[route],x=a.x+(a.vecX??0)*speedPlus,n=createStockJump("yin",{x,y:a.y,facing:a.facing,frame:r[0],group:route,phase:"acting",pose:"attack",actionLabel:r[3],actionState:11,isApplyG:true,inAir:false,platformContact:a.platformContact??a.move?.jumpState?.platformContact??null,shadow:false,qiDelta:0,soundFrame:null,dustCue:false,slowCue:false,shine:false,teleported:false,from:s?s.actionLabel:a.active==="candidate-j"?a.candidateJ.actionLabel:a.pose});
  return own(p,sourceFrame(p,n,target,c.stage));
 }
 if(!s)return null;
 if(c.worldRan===false)return s;
 const p=yinDirectionPack(e,s.group),n={...stepStockJumpPhysics({...s,x:a.x,y:a.y,vec2X:a.vec2X??0,damping2X:a.damping2X??0},{stage:c.stage,camera,speedPlus}),qiDelta:0,soundFrame:null,dustCue:false,slowCue:false,shine:false,teleported:false};
 if(!c.animation)return own(p,n);
 if(++n.frame===routes[n.group][2])return own(p,{...n,pose:n.inAir?"jump":"idle",phase:n.inAir?"fall":"idle",frame:n.inAir?65:1,actionLabel:n.inAir?"落":"站立",actionState:0,vecX:0,shadow:false,bodyWarm:false});
 return own(p,sourceFrame(p,n,target,c.stage));
}
export function sampleYinGround(e,s,a,target,{animation}={}){
 if(!animation||!isYinGroundClock(e,s)||a.frame!==s.frame||a.cachedBodyFrame!==a.frame||!target)return null;
 const p=yinDirectionPack(e,s.group),hitVO=hits[p.attackId(s.frame)],mark=hitVO&&p.attackArea(s.frame,a.x,a.y,a.facing),box=q=>({left:q.x,top:q.y,right:q.x+q.width,bottom:q.y+q.height});
 const rect=mark&&stockSecondJIntersection(box(mark),box(target));return rect?F({hitVO,rect}):null;
}
