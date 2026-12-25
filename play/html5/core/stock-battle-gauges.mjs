// Stable F25/F15 mode21 gauge layers. Feed the authoritative 60-Hz FightUI
// render samples once, in order. Draw Qi below top HUD, energy below face/timer.
import {isVerifiedOriginalBattleHud} from "./original-battle-hud.mjs";
import {isVerifiedOriginalBattleGaugeCompanion} from "./original-battle-gauge-companion.mjs";

const ASSISTS=new Set(["kon","garra","yoruichi"]);
const mix=(current,target)=>Math.abs(current-target)<.01?target:current+(target-current)*.4;
const createSeat=()=>({energy:1,qi:0,fzqi:0,flash:false,overload:false,count:0,next:2,energyFrame:1,readyStarted:null});
const at=(ctx,p,fn,sx=p.scaleX??1,sy=1)=>{
  ctx.save();try{ctx.translate(p.x,p.y);ctx.scale(sx,sy);fn();}finally{ctx.restore();}
};
const point=(x,y)=>({x,y});

export function createStockBattleGauges(base,companion,{assists,comicTypes}={}){
  if(!isVerifiedOriginalBattleHud(base)||!isVerifiedOriginalBattleGaugeCompanion(companion)||
    !Array.isArray(assists)||assists.length!==2||!assists.every(id=>ASSISTS.has(id))||
    !Array.isArray(comicTypes)||comicTypes.length!==2||!comicTypes.every(id=>id===0||id===1)||
    typeof OffscreenCanvas!=="function")return null;
  const available=()=>isVerifiedOriginalBattleHud(base)&&isVerifiedOriginalBattleGaugeCompanion(companion);
  const aid=[...assists], comic=[...comicTypes], state=[createSeat(),createSeat()];
  const assets=new Map([...base.manifest.assets,...companion.manifest.assets].map(a=>[a.id,a]));
  const image=id=>base.images[id]??companion.images[id];
  const paint=(ctx,id,p=point(0,0),sx=1,sy=1)=>{
    const a=assets.get(id),im=image(id);
    if(!a||!im)throw new Error("Missing original gauge layer: "+id);
    at(ctx,p,()=>ctx.drawImage(im,a.origin.x,a.origin.y),sx,sy);
  };
  const portraits=aid.map(id=>{
    // #72 depth1 background is not beneath the depth2 mask's clipDepth.
    // Register #69's portrait at (0,0) and clip only that 50×50 face.
    const c=new OffscreenCanvas(58,51),ctx=c.getContext("2d");
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(image("assist-face-"+id),0,0,50,50);
    ctx.globalCompositeOperation="destination-in";
    paint(ctx,"assist-face-mask");
    return c;
  });
  const {energy,qi}=base.manifest.layout,{ready,energyCaptionChildOffsets}=companion.manifest.layout;
  let last=-1, lastAnimation=0;
  return Object.freeze({
    update({tick,animation,seats}={}){
      if(!available()||!Number.isInteger(tick)||tick<0||tick<=last||(last>=0&&tick!==last+1)||
        !Number.isInteger(animation)||animation<0||animation<lastAnimation||(last>=0&&animation>lastAnimation+1)||
        !Array.isArray(seats)||seats.length!==2||!seats.every(s=>
          s&&[s.energy,s.energyMax,s.qi,s.fzqi].every(Number.isFinite)&&s.energy>=0&&
          // Original renderEnergy adds up to two without clamping after the check.
          s.energyMax>0&&s.energy<s.energyMax+2&&s.qi>=0&&s.fzqi>=0&&s.fzqi<=100&&
          typeof s.energyOverLoad==="boolean"))return false;
      last=tick;lastAnimation=animation;
      for(const [i,s] of seats.entries()){
        const g=state[i], rate=s.energy/s.energyMax;
        g.energy=mix(g.energy,rate);
        g.qi=mix(g.qi,Math.min(s.qi/100,3));
        g.fzqi=s.fzqi/100;
        if(g.fzqi<1)g.readyStarted=null;
        else if(g.readyStarted===null)g.readyStarted=animation;
        if(s.energyOverLoad){
          if(!g.overload){g.overload=true;g.flash=false;g.energyFrame=2;}
        } else if(rate<.3){
          if(!g.flash){g.flash=true;g.count=0;g.next=2;}
        } else if(g.flash||g.overload){
          g.flash=g.overload=false;
          g.energyFrame=1;
        }
        if(g.flash&&++g.count>2){g.count=0;g.energyFrame=g.next;g.next=3-g.next;}
      }
      return true;
    },
    drawEnergy(ctx){
      if(last<0||!available())return false;
      for(const [i,anchor] of energy.anchors.entries())at(ctx,anchor,()=>{
        const c=comic[i],g=state[i];
        at(ctx,energy.captionOffset,()=>paint(ctx,`energy-${c===0?"bleach":"naruto"}-${g.energyFrame}`,
          energyCaptionChildOffsets[c]),i===0?1:-1);
        at(ctx,energy.barOffset,()=>{
          paint(ctx,"energy-track");
          if(g.energy>0)paint(ctx,`energy-fill-${g.energyFrame}`,energy.fillOffset,g.energy);
          paint(ctx,"energy-border");
        });
      });
      return true;
    },
    drawQi(ctx){
      if(last<0||!available())return false;
      for(const [i,anchor] of qi.anchors.entries())at(ctx,anchor,()=>{
        const g=state[i];
        at(ctx,qi.barOffset,()=>{
          paint(ctx,"qi-track");
          for(let j=0;j<3;j++){
            const amount=Math.min(g.qi-j,1);
            if(amount>0)paint(ctx,`qi-segment-${j+1}`,qi.fillOffset,amount);
          }
          // #44 runs independently; F8–14 are truly blank.
          if(g.qi>=3)paint(ctx,`qi-full-overlay-${1+(lastAnimation%14)}`,qi.fillOffset);
          paint(ctx,`qi-label-${1+Math.floor(g.qi)}`,qi.captionOffset,i===0?1:-1);
          paint(ctx,"qi-border",qi.barBorderOffset);
        });
        at(ctx,qi.assistGaugeOffset,()=>{
          paint(ctx,"assist-track",qi.assistGaugeBackOffset);
          if(g.fzqi>0)at(ctx,point(qi.assistGaugeFillInitialOffset.x,45),()=>{
            ctx.beginPath(); ctx.rect(0,0,64,45*g.fzqi);ctx.clip();
            paint(ctx,"assist-fill");
          },1,-1);
          paint(ctx,"assist-border");
        });
        at(ctx,qi.assistFaceOffset,()=>{
          paint(ctx,"assist-face-back");
          ctx.drawImage(portraits[i],0,0);
          paint(ctx,"assist-face-edge");
        });
        if(g.readyStarted!==null&&1+(lastAnimation-g.readyStarted)%ready.childFrames<=ready.visibleThrough)
          paint(ctx,"assist-ready",ready.offset,i===0?1:-1);
      });
      return true;
    },
  });
}
