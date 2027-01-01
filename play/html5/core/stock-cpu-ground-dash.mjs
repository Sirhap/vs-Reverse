// Signed first-form CPU ground dash. The ordinary decision controller owns
// admission, the existing dash reducer owns movement and original F35/F44/F49.
import {loadOriginalStockGroundDashArt,isVerifiedOriginalStockGroundDashArt,findOriginalStockGroundDashCell} from "./stock-ground-dash-art.mjs";
import {loadOriginalStockGroundDashFx,isVerifiedStockGroundDashFx,createStockGroundDashFx} from "./stock-ground-dash-fx.mjs";
import {createStockGroundDashShadow} from "./stock-ground-dash-shadow.mjs";
import {createStockGroundDashShadowPainter} from "./stock-ground-dash-shadow-paint.mjs";
import {stepStockGroundDash,stepStockArcadeNarutoGroundDash} from "./stock-ground-dash.mjs";
import {isStockArcadeNarutoFirstStage} from "./stock-arcade-mission.mjs";
import {isVerifiedOriginalMode40MuyecunPack} from "./original-mode40-muyecun-resources.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {markStockStaminaRecovery} from "./stock-naruto-zhao3-counter.mjs";

const ownedArcadeCpuDash=new WeakMap();
export const ownsStockArcadeCpuGroundDash=(runtime,resources)=>ownedArcadeCpuDash.has(runtime)&&ownedArcadeCpuDash.get(runtime)===resources;
export async function loadStockCpuGroundDash(){
  const [art,effects]=await Promise.all([loadOriginalStockGroundDashArt(),loadOriginalStockGroundDashFx()]);
  if(!isVerifiedOriginalStockGroundDashArt(art)||!isVerifiedStockGroundDashFx(effects)){
    art?.dispose();effects?.dispose();return null;
  }
  return Object.freeze({create:options=>create(art,effects,options),dispose(){art.dispose();effects.dispose();}});
}
function create(art,effects,{getSfxGain,resources=null,receipts=null}={}){
  const arcade=resources?.mode===20&&ownsStockBattleLoadingReceipts(resources,receipts)&&
    isStockArcadeNarutoFirstStage(resources.mission)&&resources.mission.aiLevel>=2&&isVerifiedOriginalMode40MuyecunPack(resources.map);
  if(resources&&!arcade)return null;
  const accepted=new WeakSet(),events=new WeakSet();
  const audio=createLocalRoundAudio(effects.audio,[18],{getSfxGain});
  const fx=createStockGroundDashFx(effects,{playSound:id=>audio.play(id),acceptLaunch:e=>events.has(e)});
  const shadow=createStockGroundDashShadow({acceptReceipt:r=>accepted.has(r)});
  const painter=createStockGroundDashShadowPainter(art);
  let receipt=null,launches=0;
  function consume(r){
    receipt=r;accepted.add(r);
    for(const e of r.events)if(e.type==="dash-launch"){events.add(e);fx.begin(e);launches++;}
    shadow.consume(r);
  }
  const runtime=Object.freeze({
    unlock:audio.unlock,
    beforeWorld(world,prior){
      receipt=null;fx.advance(world.animation);shadow.advance(world.animation,prior);
    },
    step(actor,opponent,input,ctx){
      if((arcade?ctx.mode!==20:ctx.mode!==22)||actor.slot!=="p2"||actor.id!=="naruto")return null;
      if(actor.dashUsed&&!input.dash)actor={...actor,dashUsed:false};
      if(actor.active!=="dash"&&(!input.dash||!actor.grounded||actor.move?.jumpState))return null;
      const a={...actor,energyMax:100,energyCooldown:actor.energyCooldown??0,energyOverLoad:actor.energyOverLoad??false};
      const advanced=arcade?stepStockArcadeNarutoGroundDash(a,opponent,input,ctx,{mission:resources.mission,map:resources.map}):
        stepStockGroundDash(a,opponent,input,ctx,{seat:2,cross:true});
      if(!advanced)return null;
      consume(advanced.dash);
      return markStockStaminaRecovery(advanced.actor);
    },
    afterWorld(before,after){
      if(before.active==="dash"&&after.active==="hurt"&&receipt){
        const e=Object.freeze({type:"dash-hurt",frame:receipt.frame,seat:2});
        consume(Object.freeze({...receipt,phase:"hurt",events:Object.freeze([e])}));
      }
    },
    drawActor(world,a){
      if(a?.id!=="naruto"||a.timeline!=="dash")return false;
      const c=findOriginalStockGroundDashCell(art,a.id,a.visualFrame);
      if(!c)throw Error("Unadmitted CPU dash frame");
      world.save();try{
        world.translate(a.renderX??a.x,a.renderY??a.y);world.scale(a.facing,1);
        world.drawImage(art.images.naruto,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);
      }finally{world.restore();}
      return true;
    },
    drawShadows:world=>painter.draw(world,shadow.read()),
    draw:world=>fx.draw(world),
    read:()=>Object.freeze({receipt,launches,fx:fx.read(),shadow:shadow.read()}),
    clear(){receipt=null;fx.clear();shadow.clear();},
    destroy(){ownedArcadeCpuDash.delete(runtime);audio.destroy();fx.clear();shadow.clear();},
  });
  if(arcade)ownedArcadeCpuDash.set(runtime,resources);
  return runtime;
}
