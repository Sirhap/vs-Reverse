// Mode20 ordinary Sakura source bisha admission, native camera cut-in and
// non-damaging checker. Damage beyond the authentic follow-up is not admitted.
import {beginSakuraGroundBisha,stepSakuraGroundBisha,ownsSakuraGroundBisha} from "./stock-arcade-sakura-ground-bisha.mjs";
import {isOriginalSakuraGroundBisha} from "./original-stock-sakura-ground-bisha.mjs";
import {isOriginalSakuraBishaFace1} from "./original-stock-sakura-bisha-face1.mjs";
import {isOriginalStockBishaCutIn,startStockBishaCutIn,advanceStockBishaCutIn,createStockBishaCutInPainter} from "./original-stock-bisha-cut-in.mjs";
import {isOriginalIchigoGroundBisha} from "./original-stock-ichigo-ground-bisha.mjs";
import {isVerifiedOriginalKonEffects,readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {isStockArcadeCandidateFirstStage} from "./stock-arcade-mission.mjs";
import {isOriginalArcadeCandidateEntry} from "./original-arcade-candidate-entry.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
const f=Object.freeze,states=new WeakMap();
function valid(resources,receipts){
 const m=resources?.mission,e=resources?.p2?.candidate;
 return resources?.mode===20&&isStockArcadeCandidateFirstStage(m)&&m.p2.fighter==="sakura"&&m.aiLevel===1&&
  isOriginalArcadeCandidateEntry(e,"sakura")&&isOriginalSakuraGroundBisha(e.sakuraBisha)&&isOriginalSakuraBishaFace1(e.sakuraBishaFace1)&&
  isOriginalStockBishaCutIn(resources.p1?.arcadeBishaCutIn)&&isOriginalIchigoGroundBisha(resources.p1?.arcadeBisha)&&isVerifiedOriginalKonEffects(resources.kon?.effects)&&ownsStockBattleLoadingReceipts(resources,receipts);
}
export function ownsArcadeSakuraBisha(a,mission){
 const s=a?.sakuraBishaState,o=states.get(s);
 return !!o&&o.resources.mission===mission&&valid(o.resources,o.receipts)&&a.id==="sakura"&&a.actorSymbol===629&&a.slot==="p2"&&a.active==="sakura-bisha"&&a.frame===s.frame&&ownsSakuraGroundBisha(o.resources.p2.candidate.sakuraBisha,s);
}
export function createArcadeSakuraBisha({resources,receipts,play}={}){
 if(!valid(resources,receipts)||typeof play!=="function")return null;
 const e=resources.p2.candidate,art=e.sakuraBisha,cut=createStockBishaCutInPainter(resources.p1.arcadeBishaCutIn,e.sakuraBishaFace1),common=resources.kon.effects,beginSound=resources.p1.arcadeBisha.cue(488);
 if(!cut||!beginSound||beginSound.sampleRate!==11025||beginSound.numberOfChannels!==1||beginSound.length!==13248)return null;
 let face=null,flash=null;const events=[];const record=e=>{events.push(f(e));if(events.length>48)events.shift();};
 function project(a,s,entry,animation){
  if(s.frame===1){return {...a,...s,qi:a.qi,active:"move",pose:"idle",actionLabel:"站立",sakuraBishaState:null,child:3,cachedBodyFrame:1,idleFacingTicks:1};}
  states.set(s,{resources,receipts});return {...a,...s,qi:entry?s.qi:a.qi,active:"sakura-bisha",child:0,sakuraBishaState:s,cachedBodyFrame:entry?null:animation?s.frame:s.branch?null:a.cachedBodyFrame,strike:null};
 }
 function consume(a,s,other,t){
  if(s.events.includes("cinema-start")){face=startStockBishaCutIn(s.x,other.x,t.camera.zoom);flash={age:0,x:s.x,y:s.y-50};play(beginSound);record({type:"cinema-start",frame:s.frame});}
  else if(face)face=advanceStockBishaCutIn(face);
  if(s.events.includes("cinema-end")){face=null;record({type:"cinema-end",frame:s.frame});}
  if(s.events.includes("cue-58")){play(art.cue(588));record({type:"cue",frame:s.frame,id:58});}
  if(s.branch)record({type:"checker",frame:603,targetX:other.x,targetY:other.y,x:s.x});
 }
 return f({
  enter(a,other,cmd,t,x){if(!valid(resources,receipts)||!other.alive||other.id!=="ichigo"||other.actorSymbol!==642||other.slot!=="p1"||
   !other.grounded||other.inAir||a.y!==resources.map.stage.playerBottom||other.y!==a.y)return null;
   const s=beginSakuraGroundBisha(art,a,cmd,{enabled:t.actionEnabled!==false,animation:t.animation,x,speedPlus:t.speedPlus??.5});if(!s)return null;
   record({type:"enter",frame:s.frame,qiBefore:a.qi,qiAfter:s.qi});return project(a,s,true,t.animation);},
  step(a,other,t,x,body){
   if(!ownsArcadeSakuraBisha(a,resources.mission))return null;
   const s=stepSakuraGroundBisha(art,a.sakuraBishaState,{worldRan:!a.sakuraBishaState.casterOnly,animation:t.animation,x,speedPlus:t.speedPlus??.5,targetBody:body});
   if(!s)return null;consume(a,s,other,t);return project(a,s,false,t.animation);
  },
  body:a=>ownsArcadeSakuraBisha(a,resources.mission)?art.body(a):null,
  drawActor:(ctx,a)=>ownsArcadeSakuraBisha(a,resources.mission)&&art.draw(ctx,a),
  drawBack:ctx=>face?cut.draw(ctx,face):false,
  draw(ctx){if(!flash)return;const p=readOriginalKonEffectFrame(common,"flash",flash.age),c=p?.cell;if(c){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.imageSmoothingEnabled=false;ctx.drawImage(p.image,c.sx,c.sy,c.sw,c.sh,flash.x+c.x,flash.y+c.y,c.sw,c.sh);}finally{ctx.restore();}}},
  advanceFx(animation){if(flash&&animation&&++flash.age>=16)flash=null;},
  cinematic:()=>!!face,read:()=>f({face:face?[face.slot,face.frame]:null,flash:flash?f({...flash}):null,events:f([...events])}),
  clear(){face=null;flash=null;events.length=0;}
 });
}
