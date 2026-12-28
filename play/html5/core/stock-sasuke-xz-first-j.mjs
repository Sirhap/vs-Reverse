// First-form Susano'o Sasuke #602 only: F179 砍1, F180 move(4)/damping(.4), F185 grant, F188 endAct, F192 idle.
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalSasukeXzFirstJ,isOriginalSasukeXzChain,isOriginalSasukeXzJ4,isOriginalSasukeXzJ5} from "./original-stock-sasuke-xz.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const live=new WeakSet(),own=s=>{live.add(s);return Object.freeze(s);};
const hitVO=Object.freeze({id:"k1",power:20,hitType:1,hitx:4,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const profiles=Object.freeze({
 "砍1":Object.freeze({entry:179,grant:185,end:188,idle:192,speed:4,damping:.4,sounds:[180],hit:hitVO,next:"砍2"}),
 "砍2":Object.freeze({entry:205,grant:213,end:216,idle:226,speed:7,damping:.7,sounds:[207],hit:Object.freeze({...hitVO,id:"k2",hurtTime:400}),next:"砍3"}),
 "砍3":Object.freeze({entry:237,grant:247,end:252,idle:259,speed:6,damping:.4,sounds:[239,240],hit:Object.freeze({...hitVO,id:"k3",power:40,hitx:6,hurtTime:500}),next:"砍4"}),
 "砍4":Object.freeze({entry:274,grant:283,end:293,idle:301,speed:10,damping:0,sounds:[276,277],hit:Object.freeze({...hitVO,id:"k4",power:60,hitType:6,hitx:8,hity:-7,hurtTime:500}),next:"砍5"}),
 "砍5":Object.freeze({entry:316,grant:332,end:335,idle:340,speed:0,damping:0,sounds:[318,320]}),
});
const neutralJ=i=>i?.attack===true&&!i.up&&!i.down&&!i.jump;

export function enterSasukeXzFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false}={}){
 if(!enabled||preempted||!alive||!grounded||a?.id!=="sasuke_xz"||a.actorSymbol!=null&&a.actorSymbol!==602||
    !(a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&a.frame>=10&&a.frame<14&&a.vecX===12*a.facing)||
    a.vecY!==0||![1,-1].includes(a.facing)||![a.x,a.y].every(Number.isFinite)||input?.attack!==true||
    ["left","right","up","down","jump","dash","super","skill","assist"].some(k=>input[k]))return null;
 return own({id:a.id,actorSymbol:602,x:a.x,y:a.y,facing:a.facing,frame:179,pose:"attack",actionState:10,actionLabel:"砍1",vecX:0,vecY:0,dampingX:0,soundFrame:null});
}
// CPU and other callers that only own J1 keep the original independent move.
// Mode40 must supply the authenticated chain pack and actual held input.
export function stepSasukeXzFirstJ(a,{animation=false,worldRan=true,constrainedX=a.x,input={},chainPack=null,j4Pack=null,j5Pack=null}={}){
 if(!live.has(a))throw TypeError("Live source Susanoo strike required");
 if(!worldRan)return a;
 if(!Number.isFinite(constrainedX))throw TypeError("Invalid source stage position");
 const p=profiles[a.actionLabel],chain=isOriginalSasukeXzChain(chainPack);
 if(!p||a.actionLabel!=="砍1"&&!chain||a.actionLabel==="砍4"&&!isOriginalSasukeXzJ4(j4Pack)||a.actionLabel==="砍5"&&!isOriginalSasukeXzJ5(j5Pack))throw TypeError("Missing source combo contract");
 const x=constrainedX+a.vecX*STOCK_WALK_SPEED_PLUS,v=Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-a.dampingX);
 if(chain&&p.next&&(p.next!=="砍4"||isOriginalSasukeXzJ4(j4Pack)&&!input.super)&&(p.next!=="砍5"||isOriginalSasukeXzJ5(j5Pack)&&!input.super&&!input.skill)&&a.frame>=p.grant&&a.frame<p.end&&neutralJ(input)){
  const next=profiles[p.next],frame=next.entry+Number(animation);
  return own({...a,x:x+(p.next==="砍5"?35*a.facing:0),frame,actionLabel:p.next,actionState:10,vecX:next.speed*a.facing,dampingX:next.damping,
    soundFrame:next.sounds.includes(frame)?frame:null,chainEntry:next.entry});
 }
 const frame=a.frame+Number(animation);
 if(frame===p.idle)return Object.freeze({...a,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,dampingX:0,soundFrame:null,chainEntry:null});
 const launch=a.actionLabel==="砍1"&&animation&&frame===180,retreat=a.actionLabel==="砍5"&&animation&&frame===328;
 return own({...a,x,frame,vecX:launch?4*a.facing:retreat?8*a.facing:v,dampingX:launch?.4:retreat?4:animation&&a.actionLabel==="砍4"&&frame===280?2:a.dampingX,soundFrame:animation&&p.sounds.includes(frame)?frame:null,actionState:frame>=p.end?40:10,chainEntry:null});
}
export const readSasukeXzFirstJHitVO=(pack,a)=>isOriginalSasukeXzFirstJ(pack)&&live.has(a)&&a.actionLabel==="砍1"?hitVO:null;
export const readSasukeXzChainHitVO=(pack,a)=>isOriginalSasukeXzChain(pack)&&live.has(a)&&["砍2","砍3"].includes(a.actionLabel)?profiles[a.actionLabel].hit:null;
export const readSasukeXzJ4HitVO=(pack,a)=>isOriginalSasukeXzJ4(pack)&&live.has(a)&&a.actionLabel==="砍4"?profiles[a.actionLabel].hit:null;
export function sampleSasukeXzFirstJContact(pack,a,target,{animationTick,opposingPair}={}){
 if(!readSasukeXzFirstJHitVO(pack,a)||animationTick!==true||opposingPair!==true||target?.fighterId!=="ichigo"||target.actorSymbol!==642||
    target.frame!==1||target.cachedBodyFrame!==1||target.actionState!==0||target.actionLabel!=="站立"||!target.alive||!target.grounded)return null;
 const hit=pack.attackArea(a.frame,a.x,a.y,a.facing);
 const rect=hit&&stockSecondJIntersection({left:hit.x,top:hit.y,right:hit.x+hit.width,bottom:hit.y+hit.height},stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,target));
 return rect?Object.freeze({sourceFrame:a.frame,hitVO,rect}):null;
}

export const hasSasukeXzDashGrant=(pack,a)=>isOriginalSasukeXzJ5(pack)&&live.has(a)&&a.actionLabel==="砍5"&&a.frame>=332&&a.frame<335&&a.actionState===10;
