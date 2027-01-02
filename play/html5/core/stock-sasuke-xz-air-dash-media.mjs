// #602 / #500 have no source shadow call. Original ground #386 / airborne #365 and common #18.
import {isOriginalArcadeCandidateDash} from "./original-arcade-candidate-dash.mjs";
import {isOriginalAirDashClip} from "./stock-ground-dash-fx.mjs";
import {isSasukeXzAirDashReceipt,isGaaraAirDashReceipt,isNejiAirDashReceipt} from "./stock-ground-dash.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
export function createSasukeXzAirDashMedia(entry,opts){
 return createNonShadowDashMedia(entry,"sasuke_xz",entry?.xzAirDashFx,isSasukeXzAirDashReceipt,e=>e.type==="dash-launch"&&e.frame===23,opts);
}
export function createGaaraAirDashMedia(entry,opts){
 return createNonShadowDashMedia(entry,"gaara",entry?.gaaraAirDashClip,r=>isGaaraAirDashReceipt(entry.dash,r),e=>e.type==="dash-effect"&&e.frame===26&&e.airborne,opts);
}
export function createNejiAirDashMedia(entry,opts){
 return createNonShadowDashMedia(entry,"neji",entry?.nejiAirDashClip,r=>isNejiAirDashReceipt(entry.dash,r),e=>e.type==="dash-launch"&&e.frame===29&&e.airborne,opts);
}
function createNonShadowDashMedia(entry,id,media,accept,cue,{getSfxGain}={}){
 if(!isOriginalArcadeCandidateDash(entry?.dash,id)||entry.dash.offset!==null||!isOriginalAirDashClip(media))return null;
 const audio=createLocalRoundAudio({18:entry.dash.audio},[18],{getSfxGain}),seen=new WeakSet();
 let effects=[],launched=0,last=null,source=null;const read=e=>e.airborne?media.read(e.age):entry.dash.dust(e.age);
 return Object.freeze({unlock:audio.unlock,
  advance(animation){if(animation)effects=effects.filter(e=>{e.age++;return read(e);});},
  observe(r){if(!accept(r)||seen.has(r))return;seen.add(r);last=r;
   for(const e of r.events)if(cue(e)){source=e.airborne?365:386;effects.push({...e,age:0});audio.play(18);launched++;}
  },
  draw(ctx){for(const e of effects){const f=read(e),c=f?.cell;if(!c)continue;ctx.save();try{ctx.translate(e.x,e.y);ctx.scale(e.facing,1);ctx.drawImage(f.image,c.sx,c.sy,c.sw??c.width,c.sh??c.height,c.x,c.y,c.width??c.sw,c.height??c.sh);}finally{ctx.restore();}}},
  read:()=>({launched,source,frame:last?.frame,phase:last?.phase,events:last?.events??[],effects:effects.map(e=>read(e)?.frame),shadow:[]}),
  dispose(){audio.destroy();effects=[];last=null;}
 });
}
