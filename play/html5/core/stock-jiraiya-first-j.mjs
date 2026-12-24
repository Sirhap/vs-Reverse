// Ordinary Jiraiya #371 F133→147. F134 sound/k1atm, F135 movement, F138 J2
// and Bisha/Zhao1 grants; F143 endAct and F147 idle.
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalJiraiyaFirstJ} from "./original-stock-jiraiya.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const live=new WeakSet(),own=s=>{live.add(s);return Object.freeze(s);};
const hit=Object.freeze({id:"k1",power:20,hitType:2,hitx:3,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const attack=i=>i?.attack===true&&!["left","right","up","down","guard","catch","jump","dash","skill","super","assist"].some(k=>i[k]);
export function enterJiraiyaFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false}={}){
 if(!enabled||preempted||alive!==true||grounded!==true||!attack(input)||a?.id!=="jiraiya"||
   a.actorSymbol!=null&&a.actorSymbol!==371||![1,-1].includes(a.facing)||a.vecY!==0||![a.x,a.y].every(Number.isFinite)||
   !(a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&Number.isInteger(a.frame)&&a.frame>=10&&a.frame<23&&a.vecX===10*a.facing))return null;
 return own({id:"jiraiya",actorSymbol:371,pose:"attack",actionLabel:"砍1",actionState:10,frame:133,
   x:a.x,y:a.y,facing:a.facing,vecX:0,dampingX:0,vecY:0,soundFrame:null});
}
export function stepJiraiyaFirstJ(s,{worldRan=true,animation=false,constrainedX=s.x,input}={}){
 if(!live.has(s))throw TypeError("Expected original Jiraiya J1");
 if(!worldRan)return s;if(!Number.isFinite(constrainedX))throw TypeError("Invalid original stage clamp");
 const x=constrainedX+s.vecX*STOCK_WALK_SPEED_PLUS,vecX=Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX);
 if(s.frame>=138&&s.frame<143&&attack(input))return Object.freeze({...s,x,frame:152,pose:"handoff",actionLabel:"砍2",soundFrame:null});
 const frame=s.frame+Number(animation);
 if(frame===147)return Object.freeze({...s,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,soundFrame:null});
 const propel=animation&&frame===135;
 return own({...s,x,frame,vecX:propel?10*s.facing:vecX,dampingX:propel?1:s.dampingX,actionState:frame>=143?40:10,soundFrame:animation&&frame===134?134:null});
}
export function readJiraiyaFirstJHitVO(pack,s){return live.has(s)&&isOriginalJiraiyaFirstJ(pack)?hit:null;}
export function sampleJiraiyaFirstJContact(pack,s,t,{animationTick,opposingPair}={}){
 if(!readJiraiyaFirstJHitVO(pack,s)||animationTick!==true||opposingPair!==true||t?.id!=="ichigo"||t.actorSymbol!==642||
   t.frame!==1||t.cachedBodyFrame!==1||t.actionState!==0||!t.grounded||!t.alive)return null;
 const a=pack.attackArea(s.frame,s.x,s.y,s.facing);
 const rect=a&&stockSecondJIntersection({left:a.x,right:a.x+a.width,top:a.y,bottom:a.y+a.height},stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,t));
 return rect?Object.freeze({frame:s.frame,rect,hitVO:hit}):null;
}
