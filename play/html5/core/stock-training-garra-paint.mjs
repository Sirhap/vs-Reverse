import {isVerifiedOriginalGarraAssist,findOriginalGarraAssistCell} from "./original-garra-assist.mjs";
import {isVerifiedOriginalGarraEffects,readOriginalGarraEffectFrame} from "./original-garra-effects.mjs";
import {isVerifiedOriginalKonEffects,readOriginalKonEffectFrame} from "./original-kon-effects.mjs";

export function createStockTrainingGarraPainter(packs){
  if(!isVerifiedOriginalGarraAssist(packs?.actor)||!isVerifiedOriginalGarraEffects(packs?.effects)||
     !isVerifiedOriginalKonEffects(packs?.common))return null;
  function draw(ctx,evidence){
    if(!evidence)return;
    for(const [kind,sprite] of [["actor",evidence],["attacker",evidence.child]]){
      if(!sprite?.visible)continue;
      const c=findOriginalGarraAssistCell(packs.actor,kind,sprite.frame);
      if(!c)throw new Error("Missing verified Garra original frame");
      ctx.save();
      try{
        ctx.translate(sprite.x,sprite.y);ctx.scale(sprite.direct,1);
        ctx.drawImage(packs.actor.images[kind],c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);
      }finally{ctx.restore();}
    }
    for(const e of evidence.visualEffects){
      const row=e.kind==="flash"?readOriginalKonEffectFrame(packs.common,"flash",e.age):
        readOriginalGarraEffectFrame(packs.effects,e.kind==="portal"?"naruto-portal":"hit-type5",e.age);
      const c=row?.cell;if(!c)continue;
      ctx.save();
      try{
        ctx.translate(e.x,e.y);if(e.rotation)ctx.rotate(e.rotation*Math.PI/180);
        ctx.imageSmoothingEnabled=false;
        ctx.globalCompositeOperation=row.blendMode==="add"?"lighter":"source-over";
        ctx.drawImage(row.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);
      }finally{ctx.restore();}
    }
  }
  function drawShines(ctx,evidence){
    for(const s of evidence?.shines??[]){
      ctx.save();
      try{
        ctx.globalCompositeOperation=s.blend;ctx.globalAlpha=s.alpha/100;
        ctx.fillStyle=s.color;ctx.fillRect(0,0,800,600);
      }finally{ctx.restore();}
    }
  }
  return Object.freeze({draw,drawShines});
}
