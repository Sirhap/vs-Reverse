// A real fall() grants air attack/skill/super/dash/air movement again, not
// the air-hit or jump capacity. Distinguish stage fall from F317's restricted
// in-action grant and from a consumed Air U's eventual fall.
import {stepStockRukiaJump} from "./stock-rukia-jump.mjs";
import {isStockRukiaAirDashFall} from "./stock-rukia-dash.mjs";
import {isStockRukiaUpJFreeFall} from "./stock-rukia-up-j.mjs";
export function readStockRukiaFreeAirSource(prior){
 if(!prior)return null;
 if(isStockRukiaAirDashFall(prior))return "air-dash-fall";
 if(isStockRukiaUpJFreeFall(prior))return prior.from==="platform-edge"?"platform-fall":"up-j-fall";
 if(prior.jumpDelay>0||!["rise","midair","descent","drop"].includes(prior.phase))return null;
 try{if(stepStockRukiaJump(prior,{},{worldRan:false}).state!==prior)return null;}catch{return null;}
 return prior.phase==="drop"?"drop":"jump";
}
