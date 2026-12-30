import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalToushirouFirstJ,isOriginalToushirouJ23} from "./original-stock-toushirou.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const live=new WeakSet(),own=s=>{live.add(s);return Object.freeze(s);};
const hit=Object.freeze({id:"k1",power:30,hitType:1,hitx:2,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const cases=Object.freeze({
 "砍1":Object.freeze({entry:148,move:150,speed:2.4,damping:.24,grant:156,end:161,idle:165,sounds:[152],hit,grants:["砍2","必杀","招1"],next:"砍2"}),
 "砍2":Object.freeze({entry:168,move:172,speed:8,damping:.8,grant:176,end:182,idle:191,sounds:[172],hit:Object.freeze({...hit,id:"k2",power:40,hitx:3,hurtTime:500}),grants:["砍3","超必杀","砍技2"],next:"砍3"}),
 "砍3":Object.freeze({entry:193,move:195,speed:4,damping:.16,grant:201,end:208,idle:213,sounds:[194,195],hit:Object.freeze({...hit,id:"k3",power:70,hitType:6,hitx:5,hity:-5,hurtTime:400}),grants:["上必杀","砍技1","招3","瞬步"]}),
});
const neutralJ=i=>i?.attack===true&&!i.up&&!i.down&&!i.jump;
const attack=i=>i?.attack===true&&!["left","right","up","down","guard","catch","jump","dash","skill","super","assist"].some(k=>i[k]);
export function enterToushirouFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false}={}){
 if(!enabled||preempted||alive!==true||grounded!==true||!attack(input)||a?.id!=="toushirou"||
   a.actorSymbol!=null&&a.actorSymbol!==612||![1,-1].includes(a.facing)||a.vecY!==0||![a.x,a.y].every(Number.isFinite)||
   !(a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&Number.isInteger(a.frame)&&a.frame>=10&&a.frame<27&&a.vecX===8*a.facing))return null;
 return own({id:"toushirou",actorSymbol:612,pose:"attack",actionLabel:"砍1",actionState:10,frame:148,
  x:a.x,y:a.y,facing:a.facing,vecX:0,dampingX:0,vecY:0,pendingEntry:true,soundFrame:null});
}
export function stepToushirouFirstJ(s,{worldRan=true,animation=false,constrainedX=s.x,input,chainPack=null}={}){
 if(!live.has(s))throw TypeError("Expected original Toushirou live strike");
 if(!worldRan)return s;if(!Number.isFinite(constrainedX))throw TypeError("Invalid stage clamp");
 const q=cases[s.actionLabel],source=isOriginalToushirouJ23(chainPack);
 if(!q||s.actionLabel!=="砍1"&&!source)throw TypeError("Missing signed Toushirou combo source");
 const x=constrainedX+(s.pendingEntry?0:s.vecX*STOCK_WALK_SPEED_PLUS);
 const v=s.pendingEntry?s.vecX:Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX);
 if(q.next&&hasToushirouChainGrant(s,q.next)){
  if(source&&neutralJ(input)){
   const next=cases[q.next],frame=next.entry+Number(animation);
   return own({...s,x,frame,actionLabel:q.next,actionState:10,vecX:0,dampingX:0,
      pendingEntry:false,soundFrame:animation&&next.sounds.includes(frame)?frame:null,chainEntry:next.entry});
  }
  if(!source&&s.actionLabel==="砍1"&&attack(input))
   return Object.freeze({...s,x,frame:168,pose:"handoff",actionLabel:"砍2",soundFrame:null});
 }
 const frame=s.frame+Number(animation);
 if(frame===q.idle)return Object.freeze({...s,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,soundFrame:null,chainEntry:null});
 const move=animation&&frame===q.move;
 return own({...s,x,frame,vecX:move?q.speed*s.facing:v,dampingX:move?q.damping:s.dampingX,pendingEntry:false,
   actionState:frame>=q.end?40:10,soundFrame:animation&&q.sounds.includes(frame)?frame:null,chainEntry:null});
}
export function hasToushirouChainGrant(s,action){
 if(!live.has(s)||s.actionState!==10)return false;
 const q=cases[s.actionLabel];
 return !!q&&s.frame>=q.grant&&s.frame<q.end&&q.grants.includes(action);
}
export function readToushirouFirstJHitVO(pack,s){return live.has(s)&&s.actionLabel==="砍1"&&isOriginalToushirouFirstJ(pack)?hit:null;}
export function readToushirouJ23HitVO(pack,s){return live.has(s)&&["砍2","砍3"].includes(s.actionLabel)&&isOriginalToushirouJ23(pack)?cases[s.actionLabel].hit:null;}
export function sampleToushirouFirstJContact(pack,s,t,{animationTick,opposingPair}={}){
 const hitVO=readToushirouFirstJHitVO(pack,s)||readToushirouJ23HitVO(pack,s);
 if(!hitVO||animationTick!==true||opposingPair!==true||!["ichigo","naruto"].includes(t?.id)||t.actorSymbol!==(t.id==="ichigo"?642:737)||
   t.frame!==1||t.cachedBodyFrame!==1||t.actionState!==0||!t.grounded||!t.alive)return null;
 const a=pack.attackArea(s.frame,s.x,s.y,s.facing);
 const rect=a&&stockSecondJIntersection({left:a.x,right:a.x+a.width,top:a.y,bottom:a.y+a.height},stockSecondJWorldRect(readStockFirstJFrame(t.id,1).body,t));
 return rect?Object.freeze({frame:s.frame,rect,hitVO}):null;
}
