// GameCtrl resumes the whole field on F190, not only Naruto. This helper
// only advances what was present at Type5 KO. No new input, cast or contact.
import {makeLocalStockStep} from "./local-duel-actors.mjs";
import {advanceStockGroundProjectile,isStockGroundProjectile,isStockIchigoGroundUAction} from "./stock-ichigo-ground-u.mjs";
import {ownsStockGetsugaChipKo} from "./stock-getsuga-chip-ko.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";

const empty=Object.freeze([]);
const noInput=Object.freeze({});
const stepActor=makeLocalStockStep({capabilities:{p1:empty,p2:empty}});

export function advanceStockGetsugaChipKoWorld(battle,{
  animationTick=false,world=true,speedPlus=.5,camera=battle.camera,
}={}){
  const {p1,p2,ko,tick,phase,ichigoGroundShots=empty}=battle;
  if(!world||phase!=="ko-result"||!ownsStockGetsugaChipKo(ko))return {p1,ichigoGroundShots};
  // The admitted caster is on grounded neutral U (zero velocity) or back
  // in idle, so this advances the genuine cel/child clock without a new action.
  const caster=isStockIchigoGroundUAction(p1)||p1.active==="move"&&p1.pose==="idle"&&
    p1.grounded===true&&p1.vecX===0&&p1.vecY===0;
  const winner=caster?stepActor(p1,p2,noInput,{mode:22,tick,camera,animation:animationTick,actionEnabled:false}):p1;
  const options={stage:XIANSHI_STAGE,speedPlus,animation:animationTick};
  const shots=ichigoGroundShots.flatMap(shot=>{
    if(!isStockGroundProjectile(shot))return [];
    const current=advanceStockGroundProjectile(shot,options);
    return current?[current]:[];
  });
  return {p1:winner,ichigoGroundShots:Object.freeze(shots)};
}
