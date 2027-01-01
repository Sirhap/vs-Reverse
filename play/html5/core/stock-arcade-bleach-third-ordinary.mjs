// Original Bankai #1168 / outer F3, the only currently opened Soul Society
// opponent. Original frame151 grants J2 & bisha without endAct; frame157
// enters idle. FighterMain starts with energyMax 100; original heavy=3.
import {isStockArcadeOppositeWinnerThirdStage} from "./stock-arcade-winner-flow.mjs";
import {enterIchigoWanjieFirstJ,stepIchigoWanjieFirstJ} from "./stock-ichigo-wanjie-first-j.mjs";
const f=Object.freeze;
export const STOCK_ARCADE_BANKAI_ORDINARY=f({
 symbol:1168,hurt:826,heavy:3,energy:100,
 enter:enterIchigoWanjieFirstJ,step:stepIchigoWanjieFirstJ,
 neutral:f([17,145,151,157,157,f([]),f(["bisha"])]),
 dash:f([35,36,45,50])
});
export function isStockArcadeBankaiThirdStage(mission){
 return isStockArcadeOppositeWinnerThirdStage(mission)&&mission.mode===20&&mission.phase==="ready"&&
   mission.p1.fighter==="naruto"&&mission.p1.assister==="kon"&&mission.p2.fighter==="ichigo_wanjie"&&mission.p2.assister==="uryuu"&&
   mission.map==="liuhunjie"&&mission.attackRate===1&&mission.hpRate===1;
}
