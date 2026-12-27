// Original #696 砍技1/砍技2. The source grants, hit windows and clock
// remain independent of the training host's contact/guard presentation.
import {isOriginalRenjiDirectionJ} from "./original-stock-renji.mjs";
import {hasRenjiDirectionJGrant} from "./stock-renji-first-j.mjs";
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {hasRenjiGuardActionGrant} from "./stock-renji-guard.mjs";
const F=Object.freeze,live=new WeakSet(),own=s=>{live.add(s);return F(s);},none=F([]);
const cases=F({
 down:F({label:"砍技1",entry:203,end:224,idle:235,qi:204,sounds:[208,216],hit:F({id:"kj1",power:150,hitType:5,hitx:8,hity:-2,hurtTime:0,hurtType:1,isBreakDef:true})}),
 up:F({label:"砍技2",entry:248,end:273,idle:283,qi:249,sounds:[252,254],hit:F({id:"kj2",power:50,hitType:1,hitx:0,hity:-7,hurtTime:450,hurtType:0,isBreakDef:false})})
});
export function enterRenjiDirectionJ(pack,a,input,{alive,grounded,enabled=true,chain=null}={}){
 if(!isOriginalRenjiDirectionJ(pack)||!enabled||alive!==true||grounded!==true||a?.id!=="renji"||
   a.actorSymbol!=null&&a.actorSymbol!==696||![1,-1].includes(a.facing)||a.vecY!==0||![a.x,a.y,a.vecX].every(Number.isFinite)||
   input?.attack!==true||input.super||input.jump&&!hasRenjiGuardActionGrant(a)||input.catch)return null;
 const idle=a.pose==="idle"&&a.frame===1&&a.vecX===0;
 const walk=a.pose==="walk"&&a.frame>=10&&a.frame<27&&a.vecX===a.facing*8;
 const grant=dir=>hasRenjiDirectionJGrant(chain,dir)&&a.frame===chain.frame&&a.facing===chain.facing&&a.actionLabel===chain.actionLabel;
 // renderAction evaluates Skill2 before Skill1; setMoveAction grants only Skill2.
 const direction=input.up&&(idle||walk||grant("up"))?"up":input.down&&(idle||grant("down")||hasRenjiGuardActionGrant(a))?"down":null;
 if(!direction)return null;
 const p=cases[direction];
 return own({id:"renji",actorSymbol:696,x:a.x,y:a.y,facing:a.facing,pose:"attack",direction,actionLabel:p.label,actionState:11,frame:p.entry,
   vecX:0,vecY:0,dampingX:0,steelBody:false,superSteelBody:false,glow:false,soundFrame:null,qiDelta:0,shines:none,shake:null,upBishaGrant:false,dashGrant:false});
}
export function stepRenjiDirectionJ(pack,s,{worldRan=true,animation=false,constrainedX=s.x}={}){
 if(!isOriginalRenjiDirectionJ(pack)||!live.has(s)||!Number.isFinite(constrainedX))throw TypeError("Expected live signed Renji direction J");
 if(!worldRan)return s;
 const p=cases[s.direction],x=constrainedX+s.vecX*STOCK_WALK_SPEED_PLUS,frame=s.frame+Number(animation);
 if(frame===p.idle)return F({...s,x,frame:1,pose:"idle",actionLabel:"站立",actionState:0,vecX:0,dampingX:0,steelBody:false,glow:false,soundFrame:null,qiDelta:0,shines:none,shake:null,upBishaGrant:false,dashGrant:false});
 const launch=animation&&frame===207,stop=animation&&frame===216,steel=frame>=207&&frame<216;
 const upper=frame>=267&&frame<273;
 return own({...s,x,frame,actionState:frame>=p.end?40:11,vecX:launch?8*s.facing:stop?0:s.vecX,
   steelBody:steel,glow:steel,glowColor:steel?16777215:null,soundFrame:animation&&p.sounds.includes(frame)?frame:null,qiDelta:animation&&frame===p.qi?10:0,
   shines:animation&&frame===216?F([8444152,16777215]):animation&&frame===259?F([11382189]):none,
   shake:animation&&frame===216?F({x:0,y:3}):null,upBishaGrant:upper,dashGrant:upper});
}
export function readRenjiDirectionJHitVO(pack,s){
 return isOriginalRenjiDirectionJ(pack)&&live.has(s)&&pack.attackArea(s.frame,s.x,s.y,s.facing)?cases[s.direction].hit:null;
}
// F267 opens the upper-bisha grant before F273 clears inputs.
export const hasRenjiDirectionUpperBishaGrant=s=>live.has(s)&&s.direction==="up"&&s.frame>=267&&s.frame<273&&s.upBishaGrant===true;
