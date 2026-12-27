// Native #548 ground F33 dust, shadow(28,99,207), original cue #18 only.
import {isOriginalMode22SasukePlayerEntry} from "./original-arcade-candidate-entry.mjs";
import {isMode22SasukeGroundDashReceipt} from "./stock-ground-dash.mjs";
import {createStockGroundDashShadow} from "./stock-ground-dash-shadow.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
export function createMode22SasukeDashMedia(entry,{getSfxGain}={}){
 if(!isOriginalMode22SasukePlayerEntry(entry))return null;
 const dash=entry.dash,shadow=createStockGroundDashShadow({candidatePack:dash,candidateSeat:1,acceptReceipt:r=>isMode22SasukeGroundDashReceipt(r,entry)});
 const sound=createLocalRoundAudio({18:dash.audio},[18],{getSfxGain});
 let last=null,effects=[],launches=0;
 function clear(){last=null;shadow.clear();effects=[];}
 return Object.freeze({unlock:()=>sound.unlock(),advance(animation,prior){
  shadow.advance(animation,prior);if(animation)effects=effects.filter(e=>dash.dust(++e.age));
 },consume(r){
  if(!isMode22SasukeGroundDashReceipt(r,entry)||last===r)return;
  last=r;shadow.consume(r);
  for(const e of r.events)if(e.type==="dash-launch"){effects.push({...e,age:0});sound.play(18);launches++;}
 },drawShadows(ctx){for(const r of shadow.read().paintOrder){ctx.save();try{ctx.globalAlpha*=r.alpha;dash.draw(ctx,r,true);}finally{ctx.restore();}}},
 drawDust(ctx){for(const e of effects){const r=dash.dust(e.age),c=r?.cell;if(!c)continue;ctx.save();try{ctx.translate(e.x,e.y);ctx.scale(e.facing,1);ctx.drawImage(r.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);}finally{ctx.restore();}}},
 witness:()=>({launches,receipt:last,dust:effects.map(e=>dash.dust(e.age)?.frame),shadow:shadow.read()}),clear,
 dispose(){sound.destroy();clear();}});
}
