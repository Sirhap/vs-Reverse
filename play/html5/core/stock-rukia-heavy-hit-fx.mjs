import {isStockRukiaJ3GuardContact} from "./stock-rukia-j1-guard.mjs";
import {isVerifiedOriginalStockHeavyHit} from "./original-stock-heavy-hit.mjs";
import {isStockRukiaJ3Contact} from "./stock-rukia-j3.mjs";

export const STOCK_HEAVY_SHAKE_Y=Object.freeze([6,-5,5,-4,4,-3,3,-2,2,-1,0]);
export function stockHeavyShineAlpha(outerAge){
  const alpha=20-2*outerAge;
  return alpha>5?alpha/100:0;
}
// Medium-quality source lane (60 world / 30 effect frames), one admitted
// ordinary living target hit. No stacked shake, lag skipping or prior voice.
export function createStockRukiaHeavyHitFx(pack,play,random=Math.random){
  if(!isVerifiedOriginalStockHeavyHit(pack)||typeof play!=="function")throw new TypeError("Verified heavy media required");
  let marker=null,paintAge=0,outerAge=0,shakeAge=0,y=0,voicePlayed=false;
  function advance(animation){
    if(!marker)return;
    outerAge++;
    if(animation){
      y=STOCK_HEAVY_SHAKE_Y[shakeAge++]??0;
      paintAge++;
    }
  }
  function begin(contact){
    if(marker||!(isStockRukiaJ3Contact(contact)||isStockRukiaJ3GuardContact(contact)&&contact.kind==="hit"))return false;
    voicePlayed=random()<=.5;
    if(voicePlayed)play(1);
    const rotation=Math.trunc(random()*360);
    marker={center:contact.hitCenter,rotation};
    play(9);
    return true;
  }
  function draw(ctx){
    if(!marker||paintAge>15)return;
    const cell=pack.frames[Math.max(0,paintAge-1)];
    ctx.save();
    try{
      ctx.globalCompositeOperation="lighter";ctx.imageSmoothingEnabled=false;
      ctx.translate(marker.center.x,marker.center.y);ctx.rotate(marker.rotation*Math.PI/180);
      ctx.drawImage(pack.image,cell.sx,cell.sy,cell.width,cell.height,cell.x,cell.y,cell.width,cell.height);
    }finally{ctx.restore();}
  }
  return Object.freeze({advance,begin,draw,read(){
    if(!marker)return null;
    const visible=paintAge<=15;
    return Object.freeze({source:651,frame:visible?Math.max(1,paintAge):null,visible,
      shine:stockHeavyShineAlpha(outerAge),shakeY:y,rotation:marker.rotation,voicePlayed,outerAge});
  }});
}
