import {isVerifiedOriginalKonActor,findOriginalKonActorCell} from "./original-kon-actor.mjs";
import {isVerifiedOriginalKonEffects,readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {isVerifiedOriginalKonOwnerBuffEffects,readOriginalKonOwnerBuffEffectFrame} from "./original-kon-owner-buff-effects.mjs";

// Displays only the engine-owned source snapshots. It does not drive Kon,
// resources, clocks, contacts or the fighter assistance gauge.
export function createStockTrainingKonPainter(packs){
  if(!isVerifiedOriginalKonActor(packs?.actor)||!isVerifiedOriginalKonEffects(packs?.effects)||
     !isVerifiedOriginalKonOwnerBuffEffects(packs?.buff))return null;
  function draw(ctx,{actor,buff,visualEffects=[],powerEffects=[]}={}){
    if(actor?.visible){
      const c=findOriginalKonActorCell(packs.actor,actor.frame);
      if(!c)throw new Error("Missing verified original Kon animation cel");
      ctx.save();
      try{
        ctx.translate(actor.x,actor.y);ctx.scale(actor.direct,1);
        ctx.drawImage(packs.actor.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);
      }finally{ctx.restore();}
    }
    for(const e of visualEffects){
      const row=readOriginalKonEffectFrame(packs.effects,e.kind,e.age),c=row?.cell;
      if(!c)continue;
      ctx.save();
      try{
        ctx.imageSmoothingEnabled=false;
        ctx.globalCompositeOperation=row.blendMode==="add"?"lighter":"source-over";
        ctx.drawImage(row.image,c.sx,c.sy,c.sw,c.sh,e.x+c.x,e.y+c.y,c.sw,c.sh);
      }finally{ctx.restore();}
    }
    for(const e of powerEffects){
      const row=readOriginalKonOwnerBuffEffectFrame(packs.buff,e.kind,e.age,{buffFinished:buff?.finished===true}),c=row?.cell;
      if(!c)continue;
      ctx.save();
      try{
        ctx.translate(e.x,e.y);ctx.scale(e.direct,1);ctx.imageSmoothingEnabled=row.smoothing;
        ctx.globalCompositeOperation="lighter";
        ctx.drawImage(row.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);
      }finally{ctx.restore();}
    }
  }
  return Object.freeze({draw});
}
