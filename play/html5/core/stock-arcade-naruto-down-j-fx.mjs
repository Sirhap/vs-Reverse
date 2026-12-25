import {isOriginalNarutoDownJ} from "./original-naruto-down-j.mjs";
import {isVerifiedStockGroundDashFx,stockGroundDashSourceFrame} from "./stock-ground-dash-fx.mjs";
// Original ShadowEffectView uses the preceding displayed actor every third
// effect-animation callback, starts at alpha .8, and fades on the same beat.
export function createNarutoDownJFx(pack,dash,play){
 if(!isOriginalNarutoDownJ(pack)||!isVerifiedStockGroundDashFx(dash)||typeof play!=="function")return null;
 let shadow=[],dust=[],active=false,retained=false,counter=0;
 return Object.freeze({
  advance(animation,actor){if(!animation)return;dust=dust.filter(e=>stockGroundDashSourceFrame(++e.age)!==null);
   if(!retained)return;if(!active&&!shadow.length){retained=false;return;}
   if(active&&counter++>1){counter=0;if(actor.active==="naruto-down-j"&&actor.downJShadow&&pack.frame(actor.frame))shadow.push({frame:actor.frame,x:actor.renderX??actor.x,y:actor.renderY??actor.y,facing:actor.facing,alpha:.8});}
   for(let i=0;i<shadow.length;i++){shadow[i].alpha-=.1;if(shadow[i].alpha<=0)shadow.splice(i,1);}
  },
  observe(actor,prior){const on=actor.active==="naruto-down-j"&&actor.downJShadow;if(on&&!active){if(!retained)counter=0;active=retained=true;}else if(!on)active=false;
   if(actor.active==="naruto-down-j"&&actor.downJLaunch&&!prior.downJLaunch){
    dust.push({age:0,x:actor.renderX??actor.x,y:actor.renderY??actor.y,facing:actor.facing});play(dash.audio[18]);
   }
  },
  drawShadows(ctx){for(const e of [...shadow].reverse()){ctx.save();try{ctx.globalAlpha=e.alpha;ctx.globalCompositeOperation="source-over";ctx.imageSmoothingEnabled=false;pack.draw(ctx,e.frame,e.x,e.y,e.facing,{shadow:true});}finally{ctx.restore();}}},
  drawDust(ctx){for(const e of dust){const c=dash.frames[stockGroundDashSourceFrame(e.age)-1];ctx.save();try{ctx.globalCompositeOperation="source-over";ctx.imageSmoothingEnabled=false;ctx.translate(e.x,e.y);ctx.scale(e.facing,1);ctx.drawImage(dash.image,c.sx,c.sy,c.width,c.height,c.x,c.y,c.width,c.height);}finally{ctx.restore();}}},
  read:()=>Object.freeze({active,shadow:shadow.map(x=>({...x})),dust:dust.map(e=>({...e,frame:stockGroundDashSourceFrame(e.age)}))}),
  clear(){shadow=[];dust=[];active=retained=false;counter=0;}
 });
}
