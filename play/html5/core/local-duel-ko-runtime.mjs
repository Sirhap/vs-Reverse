import {beginStockNormalKoShow, releaseStockNormalKoDelay, advanceStockNormalKoUi} from "./stock-normal-ko-show.mjs";
import {advanceStockGroundJDeath} from "./stock-normal-j-ko.mjs";
import {resolveXianshiStage,DEFAULT_STAGE_SPEED_PLUS} from "./xianshi-stage.mjs";

/** Narrow presentation owner. Reads only admitted lethal contact and original
 * actor/cue output; normal local play never touches this controller. */
export function createLocalKoRuntime({ fx, cardArt, audio, schedule = (callback,ms) => setTimeout(callback,ms) }) {
  let ui=null, death=null, impactTick=null, resumed=0, shine=0, effects=[], frames=null;
  let cue=null, floorShake=0, shiftY=0, generation=0;
  const emitFx=(key,at)=>effects.push({key,x:at.x,y:at.y,age:0});
  const playEvent=(e,state)=>{
    if(e.type==="sound")audio.play(e.soundId);
    else if(e.type==="original-effect")emitFx("ko-impact",e);
    else if(e.type==="shine")shine=Math.round(e.alpha*100);
    else if(e.type==="camera-focus-loser")cue={type:"camera-focus-winner",seat:e.seat};
    else if(e.type==="schedule-ko-card"){
      const scheduled=generation;
      schedule(()=>{
        if(scheduled!==generation||ui?.phase!=="delay")return;
        const next=releaseStockNormalKoDelay(ui);
        ui=next.state;
        next.events.forEach(event=>playEvent(event,state));
      },e.delayMs);
    }
  };
  return {
    unlock:audio.unlock,
    begin(state){
      if(ui||!state.ko||state.phase!=="ko-result")return;
      death=state.ko; impactTick=state.outerTick;
      const seat=death.result.loser;
      const loser=seat===1?state.p1:state.p2;
      const initial=beginStockNormalKoShow({seat,x:loser.x,y:loser.y});
      ui=initial.state;
      initial.events.forEach(e=>playEvent(e,state));
    },
    cues(){
      const v=cue;cue=null;return v;
    },
    advance(state,world){
      if(!ui) return {state,cardCompleted:false,worldRan:false};
      if(shine>0)shine=Math.max(0,shine-2); // Medium source shine cadence.
      if(world.animation) {
        if(floorShake>0){shiftY=floorShake===3?2:floorShake===2?-1:0;floorShake--;}
        effects=effects.filter(e=>++e.age<=fx.layouts[e.key].frameCells.length);
      }
      const next=advanceStockNormalKoUi(ui,{animation:world.animation});
      ui=next.state;
      const cardCompleted=next.events.some(e=>e.type==="ko-card-complete");
      if(ui.wallsLocked||!death)return {state,cardCompleted,worldRan:false};

      const seat=death.result.loser, slot=seat===1?"p1":"p2";
      const old=state[slot];
      const fixed=resolveXianshiStage({...old,isFighter:true});
      const x=fixed.x+fixed.vecX*DEFAULT_STAGE_SPEED_PLUS;
      const y=fixed.y;
      const damp=death.phase==="beaten"?.1:2;
      let vecX=Math.sign(fixed.vecX)*Math.max(0,Math.abs(fixed.vecX)-damp);
      const ownAnimation=(++resumed)%2===0;
      const nextDeath=advanceStockGroundJDeath(death,{animationTick:ownAnimation,grounded:!fixed.inAir});
      death=nextDeath.state;
      if(nextDeath.events.some(e=>e.type==="floor-impact")){
        emitFx("ko-floor-low",{x,y});audio.play(22);floorShake=3;
      }
      for(const e of nextDeath.events)if(e.type==="death-voice"){ Math.random(); audio.play(e.soundId); }
      if(death.phase==="dead")vecX=0;
      const actor={...fixed,x,y,renderX:x,renderY:y,vecX,frame:death.frame,actionState:death.actionState,
        alive:false,pose:"ko-hurt",phase:death.phase,hitGap:Math.max(0,4-death.age)};
      return {state:{...state,[slot]:actor},cardCompleted,worldRan:true};
    },
    shiftY:()=>shiftY,
    drawWorld(ctx){
      for(const e of effects){
        const d=fx.layouts[e.key], step=Math.max(0,e.age-1);
        const cell=d.cells[d.frameCells[step]];
        ctx.drawImage(fx.images[e.key],cell.sx,cell.sy,cell.width,cell.height,
          e.x+cell.x,e.y+cell.y,cell.width,cell.height);
      }
    },
    drawShine(ctx){
      if(shine<=5)return;
      ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=shine/100;
        ctx.fillStyle="white";ctx.fillRect(0,0,800,600);}finally{ctx.restore();}
    },
    drawCard(ctx){
      frames=null;
      if(!ui||ui.phase!=="card"||ui.blank)return null;
      const row=cardArt.card[ui.frame-145];
      if(!row||row.blank)throw new Error("Missing genuine KO card source row");
      const atlas=cardArt.images.card;
      ctx.drawImage(atlas,row.sx,row.sy,row.sw,row.sh,row.x,row.y,row.width,row.height);
      frames=Object.freeze({frame:ui.frame,atlasWidth:atlas.width,atlasHeight:atlas.height,
        sx:row.sx,sy:row.sy,sw:row.sw,sh:row.sh});
      return frames;
    },
    witness(){
      return ui?Object.freeze({phase:death?.phase??ui.phase,uiPhase:ui.phase,seat:death.result.loser,
        sourceFrame:ui.frame,actorFrame:death.frame,cause:"ko",impactTick,locked:ui.wallsLocked}):null;
    },
    readPaint(){return frames;},
    reset(){generation++;ui=null;death=null;impactTick=null;resumed=0;shine=0;effects=[];frames=null;cue=null;floorShake=0;shiftY=0;},
  };
}
