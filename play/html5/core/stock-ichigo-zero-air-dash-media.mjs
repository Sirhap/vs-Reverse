// Original #270 dash actor with source black offsets, common airborne #365 and #18.
import {isOriginalArcadeCandidateDash} from "./original-arcade-candidate-dash.mjs";
import {isOriginalAirDashClip} from "./stock-ground-dash-fx.mjs";
import {isStockIchigoZeroDashReceipt} from "./stock-ichigo-zero-dash.mjs";
import {isZeroAirDashReceipt} from "./stock-ground-dash.mjs";
import {createStockGroundDashShadow} from "./stock-ground-dash-shadow.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
export function createZeroAirDashMedia(entry,{getSfxGain}={}){
 const dash=entry?.dash,clip=entry?.zeroAirDashClip;
 if(!isOriginalArcadeCandidateDash(dash,"ichigo_zero")||!isOriginalAirDashClip(clip))return null;
 const shadow=createStockGroundDashShadow({candidatePack:dash,acceptReceipt:r=>isZeroAirDashReceipt(r)||isStockIchigoZeroDashReceipt(r)}),audio=createLocalRoundAudio({18:dash.audio},[18],{getSfxGain}),seen=new WeakSet();
 let effects=[],launched=0,groundLaunches=0;const readEffect=e=>e.source===365?clip.read(e.age):dash.dust(e.age);
 return Object.freeze({unlock:audio.unlock,advance(animation,previous){shadow.advance(animation,previous);if(animation)effects=effects.filter(e=>{e.age++;return readEffect(e);});},
  observe(r){if(!(isZeroAirDashReceipt(r)||isStockIchigoZeroDashReceipt(r))||seen.has(r))return;seen.add(r);shadow.consume(r);
   for(const e of r.events)if(e.type==="dash-launch"&&e.frame===29){const air=isZeroAirDashReceipt(r)&&e.airborne;if(!air&&!isStockIchigoZeroDashReceipt(r))continue;effects.push({...e,age:0,source:air?365:386});audio.play(18);if(air)launched++;else groundLaunches++;}},
  drawShadows(ctx){for(const cel of shadow.read().paintOrder){ctx.save();try{ctx.globalAlpha*=cel.alpha;dash.draw(ctx,cel,true);}finally{ctx.restore();}}},
  draw(ctx){for(const e of effects){const f=readEffect(e),c=f?.cell;if(!c)continue;ctx.save();try{ctx.translate(e.x,e.y);ctx.scale(e.facing,1);ctx.drawImage(f.image,c.sx,c.sy,c.width,c.height,c.x,c.y,c.width,c.height);}finally{ctx.restore();}}},
  read(){return {launched,groundLaunches,effects:effects.map(e=>({source:e.source,frame:readEffect(e)?.frame??e.age})),shadow:shadow.read().paintOrder.map(e=>({f:e.frame,a:e.alpha,rgb:e.rgbOffset}))};},
  dispose(){audio.destroy();shadow.clear();effects=[];}});
}
