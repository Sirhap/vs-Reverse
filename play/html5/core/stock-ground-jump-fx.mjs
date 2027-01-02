import {isKenshinAirLanding} from "./stock-kenshin-air.mjs";
import {isItachiAirUClock} from "./stock-itachi-air-u.mjs";
import {isIkkakuAirFloorReceipt} from "./stock-ikkaku-air.mjs";
import {isIkkakuFloorReceipt} from "./stock-ikkaku-direction.mjs";
import {isNeixuAirFloorReceipt} from "./stock-ichigo-neixu-air.mjs";
import {isKenpachiAirFloorReceipt} from "./stock-kenpachi-air.mjs";
import {isKenpachiVariantFloorReceipt} from "./stock-kenpachi-u-variants.mjs";
import {isUlquiorraAirFloorReceipt} from "./stock-ulquiorra-air-bisha.mjs";
import {isUryuuJ3FloorReceipt} from "./stock-uryuu-first-j.mjs";
import {isChadAirFloorReceipt} from "./stock-chad-air.mjs";
import {isIchigoWanjieAirU} from "./stock-ichigo-wanjie-air-u.mjs";
import {groundJumpFxSource,isVerifiedOriginalStockGroundJumpFx,isVerifiedOriginalStockAirJumpFx} from "./original-stock-ground-jump-fx.mjs";
// The native cache starts at cel 1. Its first subsequent animation callback
// redraws that cel; the end callback removes rather than painting cel 9.
export function createStockGroundJumpFx(pack,audio,{seat=null,bankaiAirU=null,itachiAirU=null}={}){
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
        if(seat!==null&&seat!==i+1)continue;
        if(isItachiAirUClock(itachiAirU,a.itachiAirU)&&a.itachiAirU.landNow&&a.itachiAirU!==previous[a.slot]?.itachiAirU){
          effects.push({key:"land",age:0,seat:i+1,x:a.x,y:a.y,tick:state.outerTick});audio.play(groundJumpFxSource.land.sound);continue;
        }
        if(isIchigoWanjieAirU(a.bankaiAirU,bankaiAirU)&&a.bankaiAirU.landEffect&&previous.p1.bankaiAirU!==a.bankaiAirU){
          effects.push({key:"land",age:0,seat:i+1,x:a.renderX??a.x,y:a.renderY??a.y,tick:state.outerTick});audio.play(17);continue;
        }
        if(isIkkakuFloorReceipt(a.ikkakuDirection)&&a.ikkakuDirection!==previous[a.slot]?.ikkakuDirection||isIkkakuAirFloorReceipt(a.ikkakuAir)&&a.ikkakuAir!==previous[a.slot]?.ikkakuAir){effects.push({key:"land",age:0,seat:i+1,x:a.x,y:a.y,tick:state.outerTick});audio.play(groundJumpFxSource.land.sound);continue;}
        if(isNeixuAirFloorReceipt(a.neixuAir)&&a.neixuAir!==previous[a.slot]?.neixuAir){effects.push({key:"land",age:0,seat:i+1,x:a.x,y:a.y,tick:state.outerTick});audio.play(groundJumpFxSource.land.sound);continue;}
        if(isKenshinAirLanding(a.kenshinAir)&&a.kenshinAir!==previous[a.slot]?.kenshinAir||isKenpachiAirFloorReceipt(a.kenpachiAir)&&a.kenpachiAir!==previous[a.slot]?.kenpachiAir||isKenpachiVariantFloorReceipt(a.kenpachiVariant)&&a.kenpachiVariant!==previous[a.slot]?.kenpachiVariant){effects.push({key:"land",age:0,seat:i+1,x:a.x,y:a.y,tick:state.outerTick});audio.play(groundJumpFxSource.land.sound);continue;}
        if(isUlquiorraAirFloorReceipt(a.ulquiorraAirBisha)&&a.ulquiorraAirBisha!==previous[a.slot]?.ulquiorraAirBisha){effects.push({key:"land",age:0,seat:i+1,x:a.x,y:a.y,tick:state.outerTick});audio.play(groundJumpFxSource.land.sound);continue;}
        if(isChadAirFloorReceipt(a.chadAir)&&a.chadAir!==previous[a.slot]?.chadAir){effects.push({key:"land",age:0,seat:i+1,x:a.x,y:a.y,tick:state.outerTick});audio.play(groundJumpFxSource.land.sound);continue;}
        if(isUryuuJ3FloorReceipt(a.candidateJ)&&a.candidateJ!==previous[a.slot]?.candidateJ){effects.push({key:"land",age:0,seat:i+1,x:a.x,y:a.y,tick:state.outerTick});audio.play(groundJumpFxSource.land.sound);continue;}
        const row=a.move?.evidence;
        if(row?.tick!==state.tick)continue;
        if(row.event==="air-launch"&&isVerifiedOriginalStockAirJumpFx(pack)){
          effects.push({key:"air",age:0,seat:i+1,x:a.renderX??a.x,y:a.renderY??a.y,tick:state.outerTick});audio.play(7);continue;
        }
        if(!Object.hasOwn(groundJumpFxSource,row.event))continue;
        // This lane admits a single ordinary ground jump, not a re-jump/dash.
        if(row.event==="launch"&&a.inAir)continue;
        const s=groundJumpFxSource[row.event];
        effects.push({key:row.event,age:0,seat:i+1,x:a.renderX??a.x,y:a.renderY??a.y,tick:state.outerTick});
        audio.play(s.sound);
      }
    },
    landAt(a,tick){effects.push({key:"land",age:0,seat:1,x:a.x,y:a.y,tick});audio.play(groundJumpFxSource.land.sound);},
    draw(ctx){
      for(const e of effects){
        const frame=Math.max(1,e.age);
        if(e.key==="air"){
          const c=pack.air[frame-1];if(c){ctx.save();ctx.globalCompositeOperation="lighter";
            ctx.drawImage(pack.images.air,c.sx,c.sy,c.sw,c.sh,e.x+c.x,e.y+c.y,c.sw,c.sh);ctx.restore();}continue;
        }
        const s=groundJumpFxSource[e.key];
        if(frame>s.visible)continue;
        ctx.drawImage(pack.images[e.key],(frame-1)*s.w,0,s.w,s.h,e.x+s.x,e.y+s.y,s.w,s.h);
      }
    },
    read:()=>Object.freeze(effects.map(e=>Object.freeze({...e,sourceFrame:Math.max(1,e.age)}))),
    clear(){effects=[];},
  };
}
