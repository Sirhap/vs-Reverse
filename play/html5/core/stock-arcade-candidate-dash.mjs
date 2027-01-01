// One authenticated Mode20 enemy. #386/#18 is common; actors, transforms, speed and shadows are not.
import {isOriginalArcadeCandidateDash} from "./original-arcade-candidate-dash.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {isStockArcadeOppositeWinnerSecondStage,isStockArcadeWinnerNextStage,isStockArcadeWinnerThirdStage,isStockArcadeWinnerFourthStage,isStockArcadeWinnerFifthStage,isStockArcadeWinnerSixthStage,isStockArcadeWinnerSeventhStage,isStockArcadeWinnerEighthStage} from "./stock-arcade-winner-flow.mjs";
import {readArcadeTieredSurface} from "./stock-arcade-tiered-movement.mjs";
import {isStockArcadeCandidateFirstStage,isStockArcadeBleachFirstStage} from "./stock-arcade-mission.mjs";
import {ownsBleachArcadeTarget} from "./stock-arcade-bleach-naruto-strike.mjs";
import {createStockGroundDashShadow} from "./stock-ground-dash-shadow.mjs";
const f=Object.freeze,speeds=f({renji:8*2.3,uryuu:30,chad:18,ichigo_zero:17.5,madara:70,pain:35,konan:30,naruto_xianren:22.5,jiraiya:50,orochimaru:30,itachi:30,karin:30,sasuke_xz:42,juggo:17.5,gaara:8*3,temari:9*3.5,killerbee:11*6,sakura:6*3,sasuke:8*2.3,lee:10*2.5,kakashi:10*3,neji:8*5});
const bleachSymbols=f({renji:696,uryuu:387,chad:541,ichigo_zero:270});
const forestSymbols=f({madara:906,pain:622,konan:561,naruto_xianren:539,jiraiya:371,orochimaru:559,itachi:566,karin:425,sasuke_xz:602,juggo:505,gaara:500,temari:505,killerbee:759,lee:472,kakashi:642,neji:539});
export function createArcadeCandidateDash({mission,pack,play,resources,receipts}={}){
 const tiered=isStockArcadeWinnerFourthStage(mission)||(isStockArcadeWinnerFifthStage(mission)||isStockArcadeWinnerSixthStage(mission)||isStockArcadeWinnerSeventhStage(mission)),forest=isStockArcadeWinnerNextStage(mission)||isStockArcadeWinnerThirdStage(mission)||isStockArcadeWinnerEighthStage(mission)||tiered;
 const opposite=isStockArcadeOppositeWinnerSecondStage(mission)&&mission.p2.fighter==="renji",bleach=isStockArcadeBleachFirstStage(mission)||opposite,entry=resources?.p2?.stageTwo;
 if(!(bleach?resources?.mission===mission&&ownsStockBattleLoadingReceipts(resources,receipts)&&entry?.dash===pack&&resources.map.scene===(opposite?"xianshi":"jianchang"):forest?resources?.mission===mission&&ownsStockBattleLoadingReceipts(resources,receipts)&&resources.p2.stageTwo.id===pack?.id:
   isStockArcadeCandidateFirstStage(mission))||!isOriginalArcadeCandidateDash(pack,mission.p2.fighter)||pack.customMove===true||typeof play!=="function")return null;
 const ownedDash=new WeakSet();
 const signed=a=>ownsBleachArcadeTarget(a,{mission,entry,resources,receipts});
 const onPlatform=a=>bleach?a.actorSymbol===bleachSymbols[a.id]&&a.grounded===true&&a.inAir===false&&a.isTouchBottom===true&&a.y===resources.map.stage.playerBottom&&a.x>resources.map.stage.left&&a.x<resources.map.stage.right:!forest||a.actorSymbol===forestSymbols[a.id]&&a.grounded===true&&a.inAir===false&&
   (tiered?readArcadeTieredSurface(a,resources.map):resources.map.stage.floors.includes(a.platformContact)&&a.platformContact&&a.isTouchBottom===false&&
   a.y===a.platformContact.y&&a.x>a.platformContact.xFrom&&a.x<a.platformContact.xTo);
 const cues=new WeakSet(),shadow=pack.offset?createStockGroundDashShadow({candidatePack:pack,acceptReceipt:e=>cues.has(e)}):null,events=[];
 let dust=[],launches=0;
 function cue(type,n,phase,a){
  const event=f({type,frame:n,seat:2,x:a.x,y:a.y,facing:a.facing}),r=f({frame:n,phase,seat:2,fighter:pack.id,events:f([event])});cues.add(r);shadow?.consume(r);
  events.push(event);if(events.length>24)events.shift();
  if(type==="dash-launch")launches++;
  if(type==="dash-effect"||type==="dash-launch"&&(pack.cue===undefined||pack.cue===pack.launch)){
    if(pack.dust(0))dust.push({...event,age:0});play(pack.audio);
  }
 }
 function move(a,anim){if(!anim)return a;const frame=a.frame+1;a={...a,frame,cachedBodyFrame:frame};
  if(frame===pack.cue&&frame!==pack.launch)cue("dash-effect",frame,"startup",a);
  if(frame===pack.launch){a.vecX=speeds[pack.id]*a.facing;a.isCross=true;cue("dash-launch",frame,"motion",a);}
  if(frame===pack.brake){a.dampingX=Math.abs(a.vecX)*.5;if(pack.id==="pain")a.vecX=0;a.isCross=false;a.actionState=0;a.isAllowBeHit=true;if(bleach)a.canBeHit=true;cue("dash-stop",frame,"brake",a);}
  if(frame===pack.idle){cue("dash-idle",frame,"idle",a);a={...a,frame:1,child:3,pose:"idle",active:"move",actionLabel:"站立",actionState:0,
    vecX:0,dampingX:0,cachedBodyFrame:1,isAllowBeHit:true,isCross:false,isApplyG:true,idleFacingTicks:1};}
  return a;
 }
 return f({enter(a,key,anim,speedPlus=.5){if(!isOriginalArcadeCandidateDash(pack,a?.id)||a.slot!=="p2"||!a.alive||a.actionState!==0||
    !["idle","walk"].includes(a.pose)||(bleach?!signed(a)||!onPlatform(a):forest?!onPlatform(a):!a.isTouchBottom||a.y!==570)||!Number.isFinite(a.energy)||key?.action!=="dash"||a.energy<20&&a.energyOverLoad)return null;
  const facing=key.right?1:key.left?-1:a.facing;
  const v={...a,x:a.x+a.vecX*speedPlus,frame:pack.first,child:0,vecX:0,dampingX:0,facing,pose:"dash",active:"dash",actionLabel:"瞬步",actionState:15,
   isApplyG:false,isCross:false,isAllowBeHit:false,...(bleach?{canBeHit:false}:{}),cachedBodyFrame:null,energy:Math.max(0,a.energy-20),energyOverLoad:a.energyOverLoad||a.energy<20,energyCooldown:24};
  cue("dash-enter",pack.first,"start",v);const next=move(v,anim);if(bleach)ownedDash.add(next);return next;},
 step(a,anim,speedPlus=.5){if(!isOriginalArcadeCandidateDash(pack,a.id)||a.pose!=="dash"||!onPlatform(a)||bleach&&!ownedDash.has(a)&&!signed(a))return null;const next=move({...a,x:a.x+a.vecX*speedPlus,vecX:Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-a.dampingX*speedPlus/.5)},anim);if(bleach)ownedDash.add(next);return next;},
 interrupt(a){if(a.id===pack.id&&a.pose==="dash")cue("dash-hurt",a.frame,"hurt",a);},
 advance(anim,prior){shadow?.advance(anim,prior);if(anim)dust=dust.filter(d=>pack.dust(++d.age));},
 drawShadows(ctx){for(const p of shadow?.read().paintOrder??[]){ctx.save();ctx.globalAlpha*=p.alpha;pack.draw(ctx,p,true);ctx.restore();}},
 drawDust(ctx){for(const d of dust){const r=pack.dust(d.age),c=r?.cell;if(!c)continue;ctx.save();ctx.translate(d.x,d.y);ctx.scale(d.facing,1);ctx.drawImage(r.image,c.sx,c.sy,c.width,c.height,c.x,c.y,c.width,c.height);ctx.restore();}},
 read:()=>f({launches,events:[...events],dust:dust.map(d=>pack.dust(d.age)?.frame),shadows:(shadow?.read().paintOrder??[]).map(r=>({frame:r.frame,alpha:r.alpha}))}),
 clear(){shadow?.clear();dust=[];}});
}
