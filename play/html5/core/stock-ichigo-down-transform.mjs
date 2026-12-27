// Down+JK chooses outer 4 directly. There is no Bankai middle form and no fabricated second charge.
import {isOriginalStockIchigoHalfTransform} from "./original-stock-ichigo-half-transform.mjs";
import {createIchigoTransformClock} from "./stock-ichigo-transform-clock.mjs";
function advance(pack,s,ev,tag){
 const f=++s.frame;
 if(s.actor===642){
  if(f===1102){s.casterOnly=true;ev.push(tag("cut-in",{face:11,focusOne:true,blackBack:true,effect:841,fxY:-50,sound:4}));}
  if(f===1103)ev.push(tag("voice",{id:613,pcm:pack.cue(642,f)}));
  if(f===1125){s.outer=4;s.actor=1855;s.frame=1048;s.pose="opening";
   ev.push(tag("handoff",{fromActor:642,fromFrame:1125,outer:4,actor:1855,frame:1048}));}
 }else{
  if(f===1049)ev.push(tag("voice",{id:613,pcm:pack.cue(1855,f)}),tag("shake",{x:0,y:4}),tag("shine",{color:16711680}));
  if(f===1074)ev.push(tag("end-shake"));
  if(f===1075){s.casterOnly=false;ev.push(tag("resume",{cameraResume:true,blackFadeOut:true}));}
  if(f===1101){s.frame=1;s.pose="idle";s.actionState=0;s.allowBeHit=true;ev.push(tag("stand",{actor:1855,sourceFrame:1101}));}
 }
}
const clock=createIchigoTransformClock({valid:isOriginalStockIchigoHalfTransform,down:true,first:1101,advance});
export const isIchigoDownTransform=clock.is,pollIchigoDownTransform=clock.poll,stepIchigoDownTransform=clock.step;
