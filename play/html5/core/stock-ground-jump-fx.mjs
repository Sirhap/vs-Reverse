import {groundJumpFxSource,isVerifiedOriginalStockGroundJumpFx} from "./original-stock-ground-jump-fx.mjs";
// The native cache starts at cel 1. Its first subsequent animation callback
// redraws that cel; the end callback removes rather than painting cel 9.
export function createStockGroundJumpFx(pack,audio){
  if(!isVerifiedOriginalStockGroundJumpFx(pack))throw new TypeError("Verified stock jump FX required");
  let effects=[];
  return {
    unlock:audio.unlock,
    advanceEffectClock(animation){
      if(animation)effects=effects.map(e=>({...e,age:e.age+1})).filter(e=>e.age<9);
    },
    observe(state,previous){
      if(state.tick<=previous.tick)return;
      for(const [i,a] of [state.p1,state.p2].entries()){
        const row=a.move?.evidence;
        if(row?.tick!==state.tick||!Object.hasOwn(groundJumpFxSource,row.event))continue;
        // This lane admits a single ordinary ground jump, not a re-jump/dash.
        if(row.event==="launch"&&a.inAir)continue;
        const s=groundJumpFxSource[row.event];
        effects.push({key:row.event,age:0,seat:i+1,x:a.renderX??a.x,y:a.renderY??a.y,tick:state.outerTick});
        audio.play(s.sound);
      }
    },
    draw(ctx){
      for(const e of effects){
        const s=groundJumpFxSource[e.key],frame=Math.max(1,e.age);
        if(frame>s.visible)continue;
        ctx.drawImage(pack.images[e.key],(frame-1)*s.w,0,s.w,s.h,e.x+s.x,e.y+s.y,s.w,s.h);
      }
    },
    read:()=>Object.freeze(effects.map(e=>Object.freeze({...e,sourceFrame:Math.max(1,e.age)}))),
    clear(){effects=[];},
  };
}
