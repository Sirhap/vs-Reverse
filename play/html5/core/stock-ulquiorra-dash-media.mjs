import {isOriginalAirDashClip} from "./stock-ground-dash-fx.mjs";
import {createStockGroundDashShadow} from "./stock-ground-dash-shadow.mjs";
import {isStockUlquiorraDashReceipt} from "./stock-ulquiorra-dash.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {isOriginalArcadeCandidateDash} from "./original-arcade-candidate-dash.mjs";
import {isUryuuDashReceipt} from "./stock-uryuu-dash.mjs";
export const createUlquiorraDashMedia=(pack,opts)=>createDashMedia("ulquiorra",pack,isStockUlquiorraDashReceipt,opts);
export const createUryuuDashMedia=(pack,opts)=>createDashMedia("uryuu",pack,isUryuuDashReceipt,opts);
function createDashMedia(id,pack,acceptReceipt,{getSfxGain,airClip}={}){
 if(!isOriginalArcadeCandidateDash(pack,id)||airClip&&!isOriginalAirDashClip(airClip))return null;
 const audio=createLocalRoundAudio({18:pack.audio},[18],{getSfxGain}),shadow=createStockGroundDashShadow({candidatePack:pack,acceptReceipt});
 const clip=(d,age)=>d.airborne?airClip?.read(age):pack.dust(age);
 let prior=null,dust=[],last=null,launches=0;
 return Object.freeze({unlock:audio.unlock,dispose:()=>{audio.destroy();shadow.clear();dust=[];},
 advance(animation,a){shadow.advance(animation,prior);if(animation)dust=dust.filter(d=>clip(d,++d.age));const r=a[id+"DashReceipt"];if(r&&r!==last&&acceptReceipt(r)){shadow.consume(r);for(const e of r.events)if(e.type==="dash-launch"){launches++;audio.play(18);dust.push({x:e.x,y:e.y,facing:e.facing,age:0,airborne:e.airborne===true});}}last=r;prior=a;},
 draw(ctx){const read=shadow.read();for(const a of read.paintOrder){ctx.save();try{ctx.globalAlpha*=a.alpha;pack.draw(ctx,a,true);}finally{ctx.restore();}}
  for(const d of dust){const r=clip(d,d.age);if(!r)continue;const c=r.cell;ctx.save();try{ctx.translate(d.x,d.y);ctx.scale(d.facing,1);ctx.drawImage(r.image,c.sx,c.sy,c.width,c.height,c.x,c.y,c.width,c.height);}finally{ctx.restore();}}
 },read:()=>({launches,dust:dust.map(d=>d.age),airDust:dust.filter(d=>d.airborne).map(d=>d.age),shadow:shadow.read()})});
}
