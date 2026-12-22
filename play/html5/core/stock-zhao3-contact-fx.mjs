import {isVerifiedOriginalZhao3ContactFx} from "./original-zhao3-contact-fx.mjs";
import {STOCK_HEAVY_SHAKE_Y} from "./stock-rukia-heavy-hit-fx.mjs";

const effects={
 XG_kan2:{kind:"hit",type:1,symbol:519,sound:27},XG_qdjx:{kind:"hit",type:3,symbol:651,sound:9},
 XG_fykan:{kind:"block",type:1,symbol:603,sound:2},XG_fyqx:{kind:"block",type:3,symbol:554,sound:26},
};
// Host calls advance once per outer wall, including hitstop, and begin only on genuine contact receipts.
export function createZhao3ContactFx(pack,{playSound,random=Math.random}={}){
  if(!isVerifiedOriginalZhao3ContactFx(pack)||typeof playSound!=="function")throw new TypeError("Verified Z3 contact media required");
  const views=[],spent=new WeakSet();let heavy=null;
  function begin(c){
    const e=c&&Object.hasOwn(effects,c.effectClass)&&effects[c.effectClass];
    if(!e||e.kind!==c.kind||e.type!==c.hitType||spent.has(c)||c.attacker!=="p2"||c.target!=="p1"||
       !Number.isFinite(c.hitCenter?.x)||!Number.isFinite(c.hitCenter?.y)||
       (e.kind==="block"&&Math.abs(c.effectFacing)!==1))return false;
    spent.add(c);
    views.push({symbol:e.symbol,age:0,x:c.hitCenter.x,y:c.hitCenter.y,
      rotation:e.kind==="hit"?Math.floor(random()*360):0,facing:e.kind==="hit"?1:c.effectFacing});
    if(e.type===3)heavy={initial:e.kind==="hit"?20:10,outer:0,pulses:0};
    playSound(e.sound);return true;
  }
  function advance(animation){
    if(heavy){heavy.outer++;if(animation)heavy.pulses++;if(heavy.pulses>STOCK_HEAVY_SHAKE_Y.length)heavy=null;}
    if(animation)for(let i=0;i<views.length;i++){
      const v=views[i];if(++v.age>pack.frames[v.symbol].length)views.splice(i,1);
    }
  }
  function draw(ctx){
    for(const v of views){
      const c=pack.frames[v.symbol][Math.max(0,v.age-1)];if(!c)continue;
      ctx.save();
      try{ctx.globalCompositeOperation="lighter";ctx.imageSmoothingEnabled=false;
        ctx.translate(v.x,v.y);if(v.rotation)ctx.rotate(v.rotation*Math.PI/180);if(v.facing<0)ctx.scale(-1,1);
        ctx.drawImage(pack.images[v.symbol],c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);
      }finally{ctx.restore();}
    }
  }
  const shine=()=>{const a=heavy?heavy.initial-heavy.outer*2:0;return a>5?a/100:0;};
  const shiftY=()=>heavy?STOCK_HEAVY_SHAKE_Y[heavy.pulses-1]??0:0;
  return Object.freeze({begin,advance,draw,shine,shiftY,shiftX:()=>0,read:()=>Object.freeze(views.map(v=>
    Object.freeze({...v,sourceFrame:Math.max(1,v.age),visible:!!pack.frames[v.symbol][Math.max(0,v.age-1)]})))});
}
