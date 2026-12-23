// #926 behind the stage actors; #842 is a separate additive world effect (never mirrored).
import {startStockBishaCutIn,advanceStockBishaCutIn,createStockBishaCutInPainter} from "./original-stock-bisha-cut-in.mjs";
import {isVerifiedOriginalKonEffects,readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
const freeze=Object.freeze;
export function createStockRukiaBishaPlayback(media,cutIn,common){
  const painter=createStockBishaCutInPainter(cutIn,media);
  if(!painter||!isVerifiedOriginalKonEffects(common))return null;
  let face=null,flash=null;
  return freeze({audio:freeze(Object.fromEntries([8,284,285,82].map(id=>["bs"+id,media.sound(id)]))),
    active:()=>!!face,read:()=>face?freeze({...face,flash:flash?.age??null}):null,
    advance(anim){if(face)face=advanceStockBishaCutIn(face);if(flash&&anim&&++flash.age>=16)flash=null;},
    consume(e,s,camera,play){
      const air=e.chain==="air-bisha";
      if((air?e.type==="air-bisha-start"&&e.frame===637:e.type==="bisha-start"&&e.frame===547)&&e.sound===8){
        face=startStockBishaCutIn(s.p1.x,s.p2.x,camera.zoom);flash={age:0,x:s.p1.x,y:s.p1.y-50};play("bs8");return;
      }
      if(air?e.type==="air-bisha-end"&&e.frame===678:e.type==="bisha-end"&&e.frame===592){face=null;return;}
      if(e.type==="swing"&&(air?[[637,284],[675,285],[680,82]]:[[554,284],[592,285],[593,82]]).some(([f,id])=>e.frame===f&&e.sound===id)){play("bs"+e.sound);return;}
      throw Error("Unexpected bisha cue");
    },
    drawBack(ctx){return painter.draw(ctx,face);},
    drawFlash(ctx){if(!flash)return;const row=readOriginalKonEffectFrame(common,"flash",flash.age),c=row?.cell;if(!c)return;
      ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.imageSmoothingEnabled=false;
        ctx.drawImage(row.image,c.sx,c.sy,c.sw,c.sh,flash.x+c.x,flash.y+c.y,c.sw,c.sh);
      }finally{ctx.restore();}
    }
  });
}
