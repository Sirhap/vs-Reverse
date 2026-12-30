import {isOriginalNarutoYwDash} from "./original-stock-naruto-yw.mjs";
import {isOriginalNarutoFourTailDash} from "./original-naruto-four-tail-dash.mjs";
import {isOriginalNarutoFourTailSJ} from "./original-naruto-four-tail-sj.mjs";
import {isVerifiedOriginalFirstJFx} from "./original-first-j-fx.mjs";
import {isVerifiedOriginalNarutoJ1Fx} from "./original-naruto-j1-fx.mjs";
import {isOriginalUryuuArrowCombat} from "./original-uryuu-arrow-combat.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {isOriginalNarutoDownJCombat,isOriginalNarutoDownJ} from "./original-naruto-down-j.mjs";
import {isVerifiedStockGroundDashFx,stockGroundDashSourceFrame,stockAirDashSourceFrame} from "./stock-ground-dash-fx.mjs";
// Original ShadowEffectView uses the preceding displayed actor every third
// effect-animation callback, starts at alpha .8, and fades on the same beat.
export function createNarutoDownJFx(pack,dash,play,fourSJ=false){
 const fourDash=isOriginalNarutoFourTailDash(pack),oneDash=isOriginalNarutoYwDash(pack);
 if(!(oneDash||fourDash|| (fourSJ?isOriginalNarutoFourTailSJ(pack):isOriginalNarutoDownJ(pack)))||!isVerifiedStockGroundDashFx(dash)||typeof play!=="function")return null;
 const isOn=a=>oneDash?a.active==="naruto-yw-dash"&&a.formDashState?.shadow:fourDash?a.active==="naruto-sw-dash"&&a.fourDashState?.shadow:fourSJ?a.active==="naruto-sw-sj"&&a.sjShadow:a.active==="naruto-down-j"&&a.downJShadow;
 const frameOf=e=>e.airborne?stockAirDashSourceFrame(e.age):stockGroundDashSourceFrame(e.age);
 let shadow=[],dust=[],active=false,retained=false,counter=0;
 return Object.freeze({
  advance(animation,actor){if(!animation)return;dust=dust.filter(e=>{e.age++;return frameOf(e)!==null;});
   if(!retained)return;if(!active&&!shadow.length){retained=false;return;}
   if(active&&counter++>1){counter=0;if(isOn(actor)&&(oneDash?actor.frame>=38&&actor.frame<50:pack.frame(actor.frame))&&(!fourSJ||pack.frame(actor.frame).visible))shadow.push({frame:actor.frame,x:actor.renderX??actor.x,y:actor.renderY??actor.y,facing:actor.facing,alpha:.8,...(oneDash?{child:actor.formDashState.child}:fourDash?{child:actor.fourDashState.child}:{})});}
   for(let i=0;i<shadow.length;i++){shadow[i].alpha-=.1;if(shadow[i].alpha<=0)shadow.splice(i,1);}
  },
  observe(actor,prior){const on=isOn(actor);if(on&&!active){if(!retained)counter=0;active=retained=true;}else if(!on)active=false;
   if(oneDash?actor.active==="naruto-yw-dash"&&actor.formDashState?.launch&&prior.frame!==38:fourDash?actor.active==="naruto-sw-dash"&&actor.fourDashState?.launch&&prior.frame!==33:fourSJ?actor.active==="naruto-sw-sj"&&actor.frame===312&&prior.frame!==312:actor.active==="naruto-down-j"&&actor.downJLaunch&&!prior.downJLaunch){
    dust.push({age:0,x:actor.renderX??actor.x,y:actor.renderY??actor.y,facing:actor.facing,airborne:oneDash&&actor.formDashState.airborne===true});play(dash.audio[18]);
   }
  },
  dustAt(actor){dust.push({age:0,x:actor.x,y:actor.y,facing:actor.facing});play(dash.audio[18]);},
  drawShadows(ctx){for(const e of [...shadow].reverse()){ctx.save();try{ctx.globalAlpha=e.alpha;ctx.globalCompositeOperation="source-over";ctx.imageSmoothingEnabled=false;if(oneDash)pack.draw(ctx,e.frame,e.x,e.y,e.facing,e.child,true);else if(fourDash)pack.draw(ctx,e.frame,e.x,e.y,e.facing,e.child,{shadow:true});else pack.draw(ctx,e.frame,e.x,e.y,e.facing,{shadow:true});}finally{ctx.restore();}}},
  drawDust(ctx){for(const e of dust){const c=(e.airborne?dash.airFrames:dash.frames)[frameOf(e)-1];ctx.save();try{ctx.globalCompositeOperation="source-over";ctx.imageSmoothingEnabled=false;ctx.translate(e.x,e.y);ctx.scale(e.facing,1);ctx.drawImage(e.airborne?dash.airImage:dash.image,c.sx,c.sy,c.width,c.height,c.x,c.y,c.width,c.height);}finally{ctx.restore();}}},
  read:()=>Object.freeze({active,shadow:shadow.map(x=>({...x})),dust:dust.map(e=>({...e,frame:frameOf(e),source:e.airborne?365:386}))}),
  clear(){shadow=[];dust=[];active=retained=false;counter=0;}
 });
}

// SteelHitEffect uses the corresponding original light-impact clip, but
// always snd_hit11, random rotation, white .2 flash and no stage shake.
export function createNarutoDownJSteelFx(combat,effect1,effect2,arrowCombat,play,random=Math.random){
 if(!isOriginalNarutoDownJCombat(combat)||!isVerifiedOriginalFirstJFx(effect1)||!isVerifiedOriginalNarutoJ1Fx(effect2)||arrowCombat&&!isOriginalUryuuArrowCombat(arrowCombat)||typeof play!=="function"||typeof random!=="function")return null;
 const track=createStockHitEffectTrack(e=>{
  const pack=e.source===519?{image:effect1.atlas,frames:effect1.frames}:e.source===662?{image:effect2.atlas,frames:effect2.frames}:arrowCombat?.magic;
  const cell=pack?.frames?.[Math.max(0,e.age-1)];return cell?{image:pack.image,cell}:null;
 },{spliceOnExpiry:true});
 return Object.freeze({...track,contact(row){
  const symbol=({1:519,2:662,4:690})[row?.hitType];
  if(row?.kind!=="steel"||!symbol||symbol===690&&!arrowCombat||![row.hitCenter?.x,row.hitCenter?.y].every(Number.isFinite))return false;
  track.mark({source:symbol,...row.hitCenter,age:0,rotation:Math.trunc(random()*360),add:true});track.flash(.2);track.cue(31);play(combat.steelAudio);return true;
 }});
}
