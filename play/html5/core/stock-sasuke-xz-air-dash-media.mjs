// #602 has no source shadow call. Only airborne #365 and common #18.
import {isOriginalArcadeCandidateDash} from "./original-arcade-candidate-dash.mjs";
import {isOriginalAirDashClip} from "./stock-ground-dash-fx.mjs";
import {isSasukeXzAirDashReceipt} from "./stock-ground-dash.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
export function createSasukeXzAirDashMedia(entry,{getSfxGain}={}){
 if(!isOriginalArcadeCandidateDash(entry?.dash,"sasuke_xz")||entry.dash.offset!==null||!isOriginalAirDashClip(entry.xzAirDashFx))return null;
 const media=entry.xzAirDashFx,audio=createLocalRoundAudio({18:entry.dash.audio},[18],{getSfxGain}),seen=new WeakSet();
 let effects=[],launched=0,last=null;
 return Object.freeze({unlock:audio.unlock,
  advance(animation){if(animation)effects=effects.filter(e=>{e.age++;return media.read(e.age);});},
  observe(r){if(!isSasukeXzAirDashReceipt(r)||seen.has(r))return;seen.add(r);last=r;
   for(const e of r.events)if(e.type==="dash-launch"&&e.airborne&&e.frame===23){effects.push({...e,age:0});audio.play(18);launched++;}
  },
  draw(ctx){for(const e of effects){const f=media.read(e.age),c=f?.cell;if(!c)continue;ctx.save();try{ctx.translate(e.x,e.y);ctx.scale(e.facing,1);ctx.drawImage(f.image,c.sx,c.sy,c.sw??c.width,c.sh??c.height,c.x,c.y,c.width??c.sw,c.height??c.sh);}finally{ctx.restore();}}},
  read:()=>({launched,source:365,frame:last?.frame,phase:last?.phase,events:last?.events??[],effects:effects.map(e=>media.read(e.age)?.frame),shadow:[]}),
  dispose(){audio.destroy();effects=[];last=null;}
 });
}
