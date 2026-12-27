import {isSasukeAirDashReceipt} from "./stock-ground-dash.mjs";
import {isOriginalArcadeCandidateDash} from "./original-arcade-candidate-dash.mjs";
import {isOriginalAirDashClip} from "./stock-ground-dash-fx.mjs";
import {createStockGroundDashShadow} from "./stock-ground-dash-shadow.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
// Author's F33 shadow(28,99,207) + shared effect by air/ground state.
// #18 is already present on the signed actor; never play ground dust #386 here.
export function createSasukeAirDashMedia(entry,getSfxGain){
 const {dash,airDashFx}=entry;
 if(!isOriginalArcadeCandidateDash(dash,"sasuke")||!isOriginalAirDashClip(airDashFx))return null;
 const sound=createLocalRoundAudio({18:dash.audio},[18],{getSfxGain}),shadow=createStockGroundDashShadow({candidatePack:dash,acceptReceipt:isSasukeAirDashReceipt});
 let last=null,effects=[],launches=0;
 return Object.freeze({unlock:()=>sound.unlock(),advance(animation,before){
  shadow.advance(animation,before);if(animation)effects=effects.filter(e=>(e.airborne?airDashFx.read(++e.age):dash.dust(++e.age)));
 },consume(r){if(!isSasukeAirDashReceipt(r)||last===r)return;last=r;shadow.consume(r);
  for(const e of r.events)if(e.type==="dash-launch"){effects.push({...e,age:0});sound.play(18);launches++;}
 },drawShadows(ctx){for(const r of shadow.read().paintOrder){ctx.save();try{ctx.globalAlpha*=r.alpha;dash.draw(ctx,r,true);}finally{ctx.restore();}}},
 draw(ctx){for(const e of effects){const r=e.airborne?airDashFx.read(e.age):dash.dust(e.age),c=r?.cell;if(!c)continue;ctx.save();try{ctx.translate(e.x,e.y);ctx.scale(e.facing,1);ctx.drawImage(r.image,c.sx,c.sy,c.width,c.height,c.x,c.y,c.width,c.height);}finally{ctx.restore();}}},
 witness:()=>({launches,dust:effects.filter(e=>e.airborne).map(e=>airDashFx.read(e.age)?.frame),groundDust:effects.filter(e=>!e.airborne).map(e=>dash.dust(e.age)?.frame),shadows:shadow.read().paintOrder.map(r=>r.frame)}),
 dispose(){sound.destroy();shadow.clear();effects=[];}});
}
