// One authenticated Mode20 enemy. #386/#18 is common; actors, transforms, speed and shadows are not.
import {isOriginalArcadeCandidateDash} from "./original-arcade-candidate-dash.mjs";
import {isStockArcadeCandidateFirstStage} from "./stock-arcade-mission.mjs";
import {createStockGroundDashShadow} from "./stock-ground-dash-shadow.mjs";
const f=Object.freeze;
export function createArcadeCandidateDash({mission,pack,play}={}){
 if(!isStockArcadeCandidateFirstStage(mission)||!isOriginalArcadeCandidateDash(pack,mission.p2.fighter)||typeof play!=="function")return null;
 const isS=pack.id==="sakura",receipts=new WeakSet(),shadow=createStockGroundDashShadow({candidatePack:pack,acceptReceipt:e=>receipts.has(e)}),events=[];
 let dust=[],launches=0;
 function cue(type,n,phase,a){
  const event=f({type,frame:n,seat:2,x:a.x,y:a.y,facing:a.facing}),r=f({frame:n,phase,seat:2,fighter:pack.id,events:f([event])});receipts.add(r);shadow.consume(r);
  events.push(event);if(events.length>24)events.shift();
  if(type==="dash-launch"){launches++;dust.push({...event,age:0});play(pack.audio);}
 }
 function move(a,anim){if(!anim)return a;const frame=a.frame+1;a={...a,frame,cachedBodyFrame:frame};
  if(frame===pack.launch){a.vecX=(isS?6*3:8*2.3)*a.facing;a.isCross=true;cue("dash-launch",frame,"motion",a);}
  if(frame===pack.brake){a.dampingX=Math.abs(a.vecX)*.5;a.isCross=false;a.actionState=0;a.isAllowBeHit=true;cue("dash-stop",frame,"brake",a);}
  if(frame===pack.idle){cue("dash-idle",frame,"idle",a);a={...a,frame:1,child:3,pose:"idle",active:"move",actionLabel:"站立",actionState:0,
    vecX:0,dampingX:0,cachedBodyFrame:1,isAllowBeHit:true,isCross:false,idleFacingTicks:1};}
  return a;
 }
 return f({enter(a,key,anim){if(!isOriginalArcadeCandidateDash(pack,a?.id)||a.slot!=="p2"||!a.alive||a.actionState!==0||
    !["idle","walk"].includes(a.pose)||!a.isTouchBottom||a.y!==570||key?.action!=="dash"||a.energy<20&&a.energyOverLoad)return null;
  const facing=!!key.left===!!key.right?a.facing:key.right?1:-1;
  const v={...a,x:a.x+a.vecX*.5,frame:pack.first,child:0,vecX:0,dampingX:0,facing,pose:"dash",active:"dash",actionLabel:"瞬步",actionState:15,
   isCross:false,isAllowBeHit:false,cachedBodyFrame:null,energy:Math.max(0,a.energy-20),energyOverLoad:a.energyOverLoad||a.energy<20,energyCooldown:24};
  cue("dash-enter",pack.first,"start",v);return move(v,anim);},
 step(a,anim){if(a.id!==pack.id||a.pose!=="dash")return null;return move({...a,x:a.x+a.vecX*.5,vecX:Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-a.dampingX)},anim);},
 interrupt(a){if(a.id===pack.id&&a.pose==="dash")cue("dash-hurt",a.frame,"hurt",a);},
 advance(anim,prior){shadow.advance(anim,prior);if(anim)dust=dust.filter(d=>pack.dust(++d.age));},
 drawShadows(ctx){for(const p of shadow.read().paintOrder){ctx.save();ctx.globalAlpha*=p.alpha;pack.draw(ctx,p,true);ctx.restore();}},
 drawDust(ctx){for(const d of dust){const r=pack.dust(d.age),c=r?.cell;if(!c)continue;ctx.save();ctx.translate(d.x,d.y);ctx.scale(d.facing,1);ctx.drawImage(r.image,c.sx,c.sy,c.width,c.height,c.x,c.y,c.width,c.height);ctx.restore();}},
 read:()=>f({launches,events:[...events],dust:dust.map(d=>pack.dust(d.age)?.frame),shadows:shadow.read().paintOrder.map(r=>({frame:r.frame,alpha:r.alpha}))}),
 clear(){shadow.clear();dust=[];}});
}
