// Original F252 #386 dust/#18 dash plus blue shadow(0,150,255).
// Shared pose-shadow lifecycle samples prior signed actor frames and fades.
import {createStockPoseShadow} from "./stock-pose-shadow.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {isArcadeUryuuSkill1} from "./stock-arcade-bleach-naruto-strike.mjs";
export function createArcadeUryuuSkill1Media({entry,mission,play}){
 const canvases=new Map(),track=createStockHitEffectTrack(e=>entry.dash.dust(e.age)),active=a=>isArcadeUryuuSkill1(a,mission)&&a.uryuuDownJ.shadow;
 const shadow=createStockPoseShadow(active,()=>0,(ctx,p)=>{
  if(!entry.uryuuDownJ.row(p.frame)?.paint.length)return;
  let canvas=canvases.get(p.frame);
  if(!canvas){
   canvas=ctx.canvas.ownerDocument.createElement("canvas");canvas.width=canvas.height=512;
   const paint=canvas.getContext("2d",{willReadFrequently:true});entry.uryuuDownJ.draw(paint,p.frame,256,300,1);
   const pixels=paint.getImageData(0,0,512,512),data=pixels.data;
   for(let i=0;i<data.length;i+=4)if(data[i+3]){data[i+1]=Math.min(255,data[i+1]+150);data[i+2]=255;}
   paint.putImageData(pixels,0,0);canvases.set(p.frame,canvas);
  }
  ctx.translate(p.x,p.y);ctx.scale(p.facing,1);ctx.drawImage(canvas,-256,-300);
 });
 let last=null;
 return Object.freeze({
  advance(animation,prior){shadow.advance(animation,prior);track.advance(animation);},
  observe(prior,current){shadow.observe(prior,current);
   const down=current?.uryuuDownJ;
   if(isArcadeUryuuSkill1(current,mission)&&down.event==="dash-shadow"&&down!==last){
    last=down;track.mark({source:386,x:down.x,y:down.y,facing:down.facing,age:0});track.cue(18);play(entry.dash.audio);
   }
  },
  drawShadows:shadow.draw,drawDust:track.draw,
  read:()=>({shadow:shadow.read(),dust:track.witness()}),
  clear(){shadow.clear();track.reset();canvases.clear();last=null;},
 });
}
