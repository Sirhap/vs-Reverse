// Gigai #499 main-floor 瞬步, not the teleporter used during 砍下.
// F29 calls setBishaUP too, but #499 has no 上必杀 label: checkFrame rejects it.
import {readStockRukiaWalkBody,STOCK_RUKIA_WALK as W} from "./stock-rukia-walk.mjs";
import {readStockRukiaPush} from "./stock-rukia-body-pair.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const own=new WeakSet(),f=Object.freeze,ev=(type,frame,extra={})=>f({type,frame,...extra});
const result=(s,events)=>{own.add(s);return f({state:f(s),events:f(events)});};
export const isStockRukiaDash=s=>own.has(s)&&s.phase==="dash";
export const ownsStockRukiaDashBisha=s=>isStockRukiaDash(s)&&s.cross&&s.frame>=29&&s.frame<38;
export const dashCanReceiveAttack=s=>isStockRukiaDash(s)&&s.canBeHit&&s.bodyWarm;
function animate(s,events){
 const frame=++s.frame;s.bodyWarm=true;
 if(frame===29){s.vecX=W.speed*3*s.facing;s.cross=true;events.push(ev("dash-launch",frame,{x:s.x,y:s.y,facing:s.facing,effect:386,sound:18}));}
 if(frame===38){s.dampingX=Math.abs(s.vecX)*.5;s.cross=false;s.canBeHit=true;s.actionState=0;events.push(ev("dash-stop",frame));}
 if(frame===43){s.phase="idle";s.pose="idle";s.frame=1;s.vecX=0;s.dampingX=0;events.push(ev("dash-idle",43));}
}
export function enterStockRukiaDash(prior,held={}, {energy,energyOverLoad=false,enabled=true,preempted=false,animation=false,speedPlus=.5,constrainedX}={}){
 if(!enabled||preempted||!held.dash||held.down||!prior||!Number.isFinite(energy)||energy<0||energy<20&&energyOverLoad||
    prior.y!==XIANSHI_STAGE.playerBottom||!Number.isFinite(constrainedX??prior.x))return null;
 try{readStockRukiaWalkBody(prior);}catch{return null;}
 // FighterKeyCtrl.moveLEFT/moveRIGHT both reject simultaneous A+D.
 const facing=!!held.right===!!held.left?prior.facing:held.right?1:-1;
 const s={id:"rukia",fighterId:"rukia",actorSymbol:499,phase:"dash",pose:"dash",actionLabel:"瞬步",actionState:15,
   frame:28,x:(constrainedX??prior.x)+prior.vecX*speedPlus,y:prior.y,facing,vecX:0,vecY:0,dampingX:0,bodyWarm:false,cross:false,canBeHit:false};
 const events=[ev("dash-enter",28,{energyBefore:energy,energyAfter:Math.max(0,energy-20),energyOverLoad:energyOverLoad||energy<20})];
 if(animation)animate(s,events);return result(s,events);
}
export function stepStockRukiaDash(p,{animation=false,worldRan=true,constrainedX,speedPlus=.5}={}){
 if(!isStockRukiaDash(p))throw TypeError("Expected genuine Rukia dash");
 if(!worldRan)return f({state:p,events:f([])});
 const s={...p,x:(constrainedX??p.x)+p.vecX*speedPlus,vecX:Math.sign(p.vecX)*Math.max(0,Math.abs(p.vecX)-p.dampingX*speedPlus/.5)},events=[];
 if(animation)animate(s,events);return result(s,events);
}
export function pushStockRukiaDashPair(p,b,options){
 if(!isStockRukiaDash(p)||p.cross||!p.bodyWarm)return null;
 const push=readStockRukiaPush(p,b,options);if(!push)return null;
 const a=f({...p,x:push.xA});own.add(a);return f({p1:a,push});
}
