import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
import {isVerifiedOriginalZhao3ContactFx} from "./original-zhao3-contact-fx.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";

const effects={
 XG_kan2:{kind:"hit",type:1,symbol:519,sound:27},XG_qdjx:{kind:"hit",type:3,symbol:651,sound:9},
 XG_fykan:{kind:"block",type:1,symbol:603,sound:2},XG_fyqx:{kind:"block",type:3,symbol:554,sound:26},
};
// Host calls advance once per outer wall, including hitstop, and begin only on genuine contact receipts.
export function createZhao3ContactFx(pack,{playSound,random=Math.random,quality=loadStockQuality()}={}){
  if(!isVerifiedOriginalZhao3ContactFx(pack)||typeof playSound!=="function")throw new TypeError("Verified Z3 contact media required");
  const views=[],spent=new WeakSet(),stage=createStockHitEffectTrack(()=>null,{quality}),profile=stockQualityProfile(quality);
  let white=0;
  function begin(c){
    const e=c&&Object.hasOwn(effects,c.effectClass)&&effects[c.effectClass];
    const broken=c?.kind==="break",br=c?.breakFx;
    if(broken&&(br?.symbolId!==679||br.soundId!==6||(br.facing!==1&&br.facing!==-1)))return false;
    if(!e||e.kind!==(broken?"block":c.kind)||e.type!==c.hitType||spent.has(c)||c.attacker!=="p2"||c.target!=="p1"||
       !Number.isFinite(c.hitCenter?.x)||!Number.isFinite(c.hitCenter?.y)||
       (e.kind==="block"&&c.effectFacing!==1&&c.effectFacing!==-1))return false;
    spent.add(c);
    views.push({symbol:e.symbol,age:0,x:c.hitCenter.x,y:c.hitCenter.y,
      rotation:e.kind==="hit"?Math.floor(random()*360):0,facing:e.kind==="hit"?1:c.effectFacing});
    if(e.type===3){white=e.kind==="hit"?20:10;stage.startShake(6,400);}
    playSound(e.sound);
    if(broken){
      views.push({symbol:679,age:0,x:c.hitCenter.x,y:c.hitCenter.y,rotation:0,facing:br.facing});
      playSound(6);stage.startShakeX(6,400);
    }
    return true;
  }
  function advance(animation){
    stage.advance(animation);white=Math.max(0,white-stockShineLoss(profile,animation));
    if(animation)for(let i=0;i<views.length;i++){
      const v=views[i];if(++v.age>pack.frames[v.symbol].length)views.splice(i,1);
    }
  }
  function draw(ctx){
    for(const v of views){
      const c=pack.frames[v.symbol][Math.max(0,v.age-1)];if(!c)continue;
      ctx.save();
      try{ctx.globalCompositeOperation="lighter";ctx.imageSmoothingEnabled=profile.smooth;
        ctx.translate(v.x,v.y);if(v.rotation)ctx.rotate(v.rotation*Math.PI/180);if(v.facing<0)ctx.scale(-1,1);
        ctx.drawImage(pack.images[v.symbol],c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);
      }finally{ctx.restore();}
    }
  }
  const shine=()=>white>5?white/100:0;
  return Object.freeze({begin,advance,draw,shine,shiftY:stage.shiftY,shiftX:stage.shiftX,read:()=>Object.freeze(views.map(v=>
    Object.freeze({...v,sourceFrame:Math.max(1,v.age),visible:!!pack.frames[v.symbol][Math.max(0,v.age-1)]})))});
}
