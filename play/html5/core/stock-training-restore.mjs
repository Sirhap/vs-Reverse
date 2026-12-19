// BVN 3.3 Mode 40, TrainingCtrler.as: initlize/render only. This owner does
// not advance fighters, timer, hitstop, assists, or stamina on its own.
export const STOCK_TRAINING_RECOVERY_FLAGS=Object.freeze({
  RECOVER_HP:true,RECOVER_QI:true,RECOVER_FZ_QI:true,
});
export const STOCK_TRAINING_RESTORE=Object.freeze({
  fps:60,hurtHpDelay:60,deficitDelay:120,qiMax:300,fzqiMax:100,
});
const rule=STOCK_TRAINING_RESTORE;
const seats=Object.freeze(["p1","p2"]);
const keys=Object.freeze(["hp","qi","fzqi"]);
const flagByKey=Object.freeze({hp:"RECOVER_HP",qi:"RECOVER_QI",fzqi:"RECOVER_FZ_QI"});
const ownedStates=new WeakSet(),ownedReceipts=new WeakSet();
const freeze=Object.freeze;
function own(set,object){
  const value=freeze(object);
  set.add(value);
  return value;
}
export const isStockTrainingRestoreState=value=>ownedStates.has(value);
export const isStockTrainingRestoreReceipt=value=>ownedReceipts.has(value);

function copySeats(input){
  const result={};
  for(const seat of seats){
    const {hp,hpMax,actionState,qi,fzqi}=input?.[seat]??{};
    if(![hp,hpMax,qi,fzqi].every(Number.isFinite)||hpMax<=0||!Number.isInteger(actionState))
      throw new TypeError("Expected authoritative Mode40 fighter stats for "+seat);
    // No clamping here: e.g. original animation can add .2 to FZ after its
    // fighter-level clamp, and TrainingCtrler compares to the exact cap.
    result[seat]={hp,hpMax,actionState,qi,fzqi};
  }
  return result;
}
function finish(counts,stats,patches,{wall,world,worldRan,kind}){
  const state=own(ownedStates,{wall,world,p1:freeze(counts.p1),p2:freeze(counts.p2)});
  const receipt=own(ownedReceipts,{
    kind,wall,world,worldRan,
    seats:freeze({p1:freeze(stats.p1),p2:freeze(stats.p2)}),
    patches:freeze(patches),
  });
  return freeze({state,receipt});
}
function assign(stats,patches,seat,key,after,reason){
  const before=stats[seat][key];
  stats[seat][key]=after;
  patches.push(freeze({seat,key,before,after,delta:after-before,reason}));
}

/** Called once during Mode40 build before FighterMain and FightUI initialize. */
export function createStockTrainingRestoreState(authoritative){
  const stats=copySeats(authoritative),patches=[];
  for(const seat of seats)assign(stats,patches,seat,"qi",rule.qiMax,"training-initialize");
  // AS3 _trainAddDelay starts empty. Missing and zero are equivalent for
  // branching, but until the first admitted callback preserve missing keys.
  return finish({p1:{},p2:{}},stats,patches,{wall:0,world:0,worldRan:false,kind:"initialize"});
}

/**
 * Sample end-of-outer-callback fighter stats after contact. Supply worldRan
 * from the admitted world path, not a post-contact freeze flag: the impact
 * callback and the thaw callback count, while held hitstop/manual pause do not.
 * HUD samples pre-world stats elsewhere; this reducer owns only tail writes.
 */
export function stepStockTrainingRestore(prior,authoritative,{
  worldRan=false,flags=STOCK_TRAINING_RECOVERY_FLAGS,
}={}){
  if(!ownedStates.has(prior))throw new TypeError("Expected owned Mode40 recovery state");
  const stats=copySeats(authoritative),patches=[],counts={p1:{...prior.p1},p2:{...prior.p2}};
  const ran=worldRan===true;
  if(ran)for(const seat of seats){
    const fighter=stats[seat],c=counts[seat],caps={hp:fighter.hpMax,qi:rule.qiMax,fzqi:rule.fzqiMax};
    for(const key of keys){
      if(key==="hp"&&(fighter.actionState===21||fighter.actionState===22)){
        c.hp=rule.hurtHpDelay;
      }else if(c[key]>0){
        c[key]--;
        if(c[key]===0&&(flags?.[flagByKey[key]]??STOCK_TRAINING_RECOVERY_FLAGS[flagByKey[key]])===true)
          assign(stats,patches,seat,key,caps[key],"training-restore");
      }else{
        c[key]=fighter[key]===caps[key]?0:rule.deficitDelay;
      }
    }
  }
  return finish(counts,stats,patches,{wall:prior.wall+1,world:prior.world+Number(ran),worldRan:ran,kind:"step"});
}
