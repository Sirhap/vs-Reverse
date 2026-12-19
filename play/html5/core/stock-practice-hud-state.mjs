// Original FighterHpBar.as / QiBar.as arithmetic for the private practice HUD.
// Caller supplies the authoritative snapshot *before* the fighter/world
// callback on every outer tick, including combat hitstop, but not manual pause.
const owners=new WeakSet();
const FPS_GAME=60,threshold=.01;
const clampLevel=n=>Math.max(0,Math.min(1,n));
const initialSeat=Object.freeze({
  hp:1000,hpMax:1000,qi:0,
  hpRate:1,hpLive:1,hpTrailing:1,hpTrailingMoving:false,hpTrailingDelay:0,justHurtFly:false,
  qiRate:0,qiProcess:0,qiStack:0,qiCaptionFrame:1,qiSegments:Object.freeze([0,0,0]),qiFull:false,
});

function own(value){
  const state=Object.freeze(value);owners.add(state);return state;
}
export function createStockPracticeHudState(){
  return own({tick:0,p1:initialSeat,p2:initialSeat});
}
export const isStockPracticeHudState=value=>owners.has(value);

function advanceSeat(prev,{hp,hpMax=1000,qi,actionState=0}={}){
  if(!Number.isFinite(hpMax)||hpMax<=0||!Number.isFinite(hp)||hp<0||hp>hpMax||
     !Number.isFinite(qi)||qi<0||!Number.isInteger(actionState))throw new TypeError("Expected live practice HP, Qi and action state");
  const hpRate=hp/hpMax;
  let {hpTrailing,hpTrailingMoving,hpTrailingDelay,justHurtFly}=prev;
  if(hpTrailingMoving&&hpRate!==prev.hpRate){
    hpTrailing=prev.hpRate;hpTrailingMoving=false;
  }
  const dp=hpRate-prev.hpLive;
  const hpLive=Math.abs(dp)<threshold?hpRate:prev.hpLive+dp*(dp<0?.4:.04);
  if(actionState===21){
    hpTrailingDelay=100;
  }else if(actionState===22||actionState===23){
    if(hpTrailingDelay>0){
      if(!justHurtFly){
        hpTrailingDelay=1.5*FPS_GAME;justHurtFly=true;
      }else hpTrailingDelay--;
    }
  }else{
    hpTrailingDelay=0;justHurtFly=false;
  }
  if(hpTrailingDelay<=0){
    const dt=hpRate-hpTrailing;
    if(Math.abs(dt)<threshold){
      hpTrailing=hpRate;hpTrailingMoving=false;
    }else{
      hpTrailing+=dt*(dt<0?.1:.02);hpTrailingMoving=true;
    }
  }

  const qiRate=Math.min(3,qi/100),dq=qiRate-prev.qiProcess;
  const qiProcess=Math.abs(dq)<threshold?qiRate:prev.qiProcess+dq*.4;
  const qiStack=Math.trunc(qiProcess);
  return Object.freeze({hp,hpMax,qi,hpRate,hpLive,hpTrailing,hpTrailingMoving,hpTrailingDelay,justHurtFly,
    qiRate,qiProcess,qiStack,qiCaptionFrame:qiStack+1,
    qiSegments:Object.freeze([clampLevel(qiProcess),clampLevel(qiProcess-1),clampLevel(qiProcess-2)]),
    qiFull:qiProcess>=3});
}

/** One outer HUD callback only. Hitstop does not pause GameState.render. */
export function stepStockPracticeHudState(prior,seats,{paused=false}={}){
  if(!owners.has(prior))throw new TypeError("Expected owned original practice HUD state");
  if(paused)return prior;
  return own({tick:prior.tick+1,p1:advanceSeat(prior.p1,seats?.p1),p2:advanceSeat(prior.p2,seats?.p2)});
}
