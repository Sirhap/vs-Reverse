// Actor voice symbol #2 and effect-library #2 are separate SWF namespaces.
import {createZhao3ContactFx} from "./stock-zhao3-contact-fx.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
export function createLocalNarutoZhao3Fx(pack,audio){
  const skill=createZhao3ContactFx(pack,{playSound:audio.play});
  const steel=createStockHitEffectTrack(e=>{
    const cell=pack.frames[519][Math.max(0,e.age-1)];
    return cell?{image:pack.images[519],cell}:null;
  });
  return {advance(animation,contacts){
    steel.advance(animation);skill.advance(animation);
    for(const c of contacts){
      if(c.sourceAction==="naruto-zhao3"||c.sourceAction==="naruto-ground-j4"&&c.hitVO?.id==="k4"&&c.hitVO?.hitType===3&&c.hitVO?.power===50||c.sourceAction==="naruto-cpu-up-j"&&c.hitVO?.hitType===3&&c.hitVO.power===40&&
         (c.cloneSymbol===236&&c.hitVO.id==="kj24"||c.cloneSymbol===249&&c.hitVO.id==="kj25"))skill.begin(c);
      else if(c.sourceAction==="ichigo-j-vs-zhao3"&&c.kind==="steel"){
        steel.mark({source:519,age:0,x:c.hitCenter.x,y:c.hitCenter.y,rotation:Math.floor(Math.random()*360),add:true,facing:1});
        steel.flash(.2);audio.play(31);
      }
    }
  },draw(ctx){steel.draw(ctx);skill.draw(ctx);},shiftX:skill.shiftX,shiftY:skill.shiftY,
  shine(ctx){
    steel.shine(ctx,0);const alpha=skill.shine();
    if(alpha>0){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=alpha;ctx.fillStyle="#fff";ctx.fillRect(0,0,800,600);}finally{ctx.restore();}}
  },witness(){return {hits:skill.read(),steel:steel.witness()};}};
}
