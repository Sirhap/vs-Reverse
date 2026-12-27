import {isOriginalStockIchigoBankaiTransform} from "./original-stock-ichigo-bankai-transform.mjs";
import {createIchigoTransformClock} from "./stock-ichigo-transform-clock.mjs";
function advance(pack,s,events,tag){
 const f=++s.frame;
 if(s.actor===642){
  if(f===1006){s.casterOnly=true;events.push(tag("cut-in",{face:11,focusOne:true,blackBack:true,effect:841,fxY:-50,sound:4}));}
  if(f===1009)events.push(tag("voice",{id:601,pcm:pack.cue(642,f)}));
  if(f===1071)events.push(tag("shine",{color:9697014}),tag("shake",{x:0,y:3}));
  if(f===1091){
   // nextFrame on the outer movie immediately initializes the replacement at 开场, not its idle.
   s.outer=3;s.actor=1168;s.frame=912;s.pose="opening";
   events.push(tag("handoff",{fromActor:642,fromFrame:1091,outer:3,actor:1168,frame:912}),tag("shake",{x:0,y:3}));
  }
 }else{
  if(f===938)events.push(tag("voice",{id:1134,pcm:pack.cue(1168,f)}),tag("end-shake"));
  if(f===959){s.casterOnly=false;events.push(tag("resume",{cameraResume:true,blackFadeOut:true}));}
  if(f===970){s.frame=1;s.pose="idle";s.actionState=0;s.allowBeHit=true;events.push(tag("stand",{actor:1168,sourceFrame:970}));}
 }
}
const clock=createIchigoTransformClock({valid:isOriginalStockIchigoBankaiTransform,down:false,first:1001,advance});
export const isIchigoNeutralBankai=clock.is,pollIchigoNeutralBankai=clock.poll,stepIchigoNeutralBankai=clock.step;
