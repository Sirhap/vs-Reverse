// Source-defined F2 Temari #505 and Killer Bee #759 normal J1.
// Entry source frame scripts execute AFTER spending the prior walking vector.
import {STOCK_WALK_PROFILES,STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalTemariFirstJ,isOriginalTemariChain} from "./original-stock-temari.mjs";
import {isOriginalKillerbeeFirstJ} from "./original-stock-killerbee.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const f=Object.freeze,live=new WeakSet();
const own=s=>{live.add(s);return f(s);};
const power=(power,hitx,hurtTime)=>f({id:"k1",power,hitType:2,hitx,hity:0,hurtTime,hurtType:0,isBreakDef:false});
export const STOCK_ROOFTOP_J1=f({
  temari:f({entry:178,launch:178,grant:184,end:191,idle:199,sound:180,hit:power(30,3,400),speed:9,verify:isOriginalTemariFirstJ}),
  killerbee:f({entry:146,launch:147,grant:150,end:156,idle:156,sound:147,hit:power(20,3,200),speed:11,verify:isOriginalKillerbeeFirstJ}),
});
export function enterRooftopRivalFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false}={}){
  const p=STOCK_ROOFTOP_J1[a?.id],walk=STOCK_WALK_PROFILES[a?.id];
  if(!p||!enabled||preempted||alive!==true||grounded!==true||a.actorSymbol!=null&&a.actorSymbol!==walk.sprite||
    ![1,-1].includes(a.facing)||![a.x,a.y].every(Number.isFinite)||a.vecY!==0||
    !(a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&a.frame>=10&&a.frame<walk.loopFrame&&a.vecX===walk.speed*a.facing)
    ||input?.attack!==true||["left","right","up","down","jump","dash","super","skill","assist"].some(k=>input[k]))return null;
  const moving=p.launch===p.entry;
  return own({id:a.id,actorSymbol:walk.sprite,x:a.x,y:a.y,facing:a.facing,frame:p.entry,pose:"attack",actionLabel:"砍1",
    actionState:10,vecX:moving?p.speed*.5*a.facing:0,vecY:0,dampingX:moving?p.speed*.05:0,pendingEntry:true,soundFrame:null});
}
const temariSecond=f({entry:205,launch:207,grant:214,end:221,idle:229,sound:208,raw:9,decay:.9,
 hit:f({id:"k2",power:50,hitType:2,hitx:5,hity:0,hurtTime:500,hurtType:0,isBreakDef:false})});
const temariThird=f({entry:238,launch:242,end:259,idle:264,sounds:[240,243],raw:13.5,decay:1.35,
 hit:f({id:"k3",power:80,hitType:3,hitx:7,hity:-8,hurtTime:600,hurtType:0,isBreakDef:false})});
export function stepRooftopRivalFirstJ(a,{animation=false,worldRan=true,constrainedX=a.x,input,chainPack}={}){
  if(!live.has(a))throw TypeError("Expected active original rooftop rival J1");
  if(!worldRan)return a;
  if(!Number.isFinite(constrainedX))throw RangeError("Invalid stage clamp");
  const second=a.id==="temari"&&a.actionLabel==="砍2",third=a.id==="temari"&&a.actionLabel==="砍3";
  if((second||third)&&!isOriginalTemariChain(chainPack))throw TypeError("Expected Temari chain source");
  const p=third?temariThird:second?temariSecond:STOCK_ROOFTOP_J1[a.id],next=third?null:second?temariThird:a.id==="temari"?temariSecond:null,x=constrainedX+(a.pendingEntry?0:a.vecX*STOCK_WALK_SPEED_PLUS),
    decayed=a.pendingEntry?a.vecX:Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-a.dampingX);
  if(next&&isOriginalTemariChain(chainPack)&&a.frame>=p.grant&&a.frame<p.end&&a.actionState===10&&
    input?.attack&&!input.up&&!input.down&&!input.jump&&!input.skill&&!input.super&&!input.dash&&!input.assist)
   return own({...a,x,frame:next.entry+Number(animation),actionLabel:second?"砍3":"砍2",actionState:10,
    vecX:0,vecY:0,dampingX:0,soundFrame:null,pendingEntry:false});
  const frame=a.frame+Number(animation);
  if(frame===p.idle)return f({...a,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,dampingX:0,soundFrame:null,pendingEntry:false});
  const launch=animation&&frame===p.launch&&p.launch!==p.entry;
  return own({...a,x,frame,vecX:launch?(p.raw??p.speed*.5)*a.facing:decayed,dampingX:launch?(p.decay??p.speed*.05):a.dampingX,
    soundFrame:animation&&(frame===p.sound||p.sounds?.includes(frame))?frame:null,actionState:frame>=p.end?40:10,pendingEntry:false});
}
export function readRooftopRivalFirstJHitVO(pack,state){
  const p=STOCK_ROOFTOP_J1[state?.id];
  return p?.verify(pack)&&live.has(state)&&state.actionLabel==="砍1"?p.hit:null;
}
export function sampleRooftopRivalFirstJContact(pack,state,target,{animationTick,opposingPair}={}){
  const hitVO=readRooftopRivalFirstJHitVO(pack,state);
  if(!hitVO||animationTick!==true||opposingPair!==true||target?.id!=="ichigo"||target.actorSymbol!==642||
    target.frame!==1||target.cachedBodyFrame!==1||target.actionState!==0||!target.alive||!target.grounded)return null;
  const b=pack.attackArea(state.frame,state.x,state.y,state.facing);
  const rect=b&&stockSecondJIntersection({left:b.x,right:b.x+b.width,top:b.y,bottom:b.y+b.height},
    stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,target));
  return rect?f({frame:state.frame,hitVO,rect}):null;
}

export const readTemariSecondJHitVO=(pack,state)=>isOriginalTemariChain(pack)&&live.has(state)&&state.id==="temari"&&state.actionLabel==="砍2"&&[209,210].includes(state.frame)?temariSecond.hit:null;
export const readTemariThirdJHitVO=(pack,state)=>isOriginalTemariChain(pack)&&live.has(state)&&state.id==="temari"&&state.actionLabel==="砍3"&&[245,246,247].includes(state.frame)?temariThird.hit:null;

export const hasTemariDownJGrant=(pack,s)=>isOriginalTemariChain(pack)&&live.has(s)&&s.id==="temari"&&s.actionLabel==="砍2"&&s.actionState===10&&s.frame>=214&&s.frame<221;
