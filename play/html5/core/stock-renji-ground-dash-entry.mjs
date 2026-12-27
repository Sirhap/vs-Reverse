// #696 setMoveAction and three distinct re-grants. Do not admit J1/J3,
 // down-J/down-U, copied source states, frame-only poses or another form.
import {hasRenjiSuperBishaGrant} from "./stock-renji-first-j.mjs";
import {hasRenjiDirectionUpperBishaGrant} from "./stock-renji-direction-j.mjs";
import {hasRenjiGroundUDashGrant} from "./stock-renji-ground-u.mjs";
export function readRenjiGroundDashEntry(a){
 if(a?.id!=="renji"||a.slot!=="p2"||a.actorSymbol!=null&&a.actorSymbol!==696||!a.alive||!a.grounded||a.move?.jumpState||a.vecY!==0)return null;
 if(a.active==="move"&&a.pose==="walk"&&a.frame>=10&&a.frame<27&&a.vecX===8*a.facing)return "walk";
 const s=a.active==="candidate-j"?a.candidateJ:a.active==="renji-direction-j"?a.renjiDirectionJ:a.active==="renji-ground-u"?a.renjiGroundU:null;
 if(!s||s.frame!==a.frame||s.actionLabel!==a.actionLabel||s.facing!==a.facing||s.vecX!==a.vecX)return null;
 // At F156 both setBishaSUPER and setDash execute; F267 grants both
 // setBishaUP and setDash. Reuse their signed frame clocks, not a fake flag.
 if(s===a.candidateJ&&hasRenjiSuperBishaGrant(s))return "j2";
 if(s===a.renjiDirectionJ&&s.dashGrant&&hasRenjiDirectionUpperBishaGrant(s))return "up-j";
 return s===a.renjiGroundU&&hasRenjiGroundUDashGrant(s)?"up-u":null;
}
