// Original #737 S+J. The checker is evaluated after old motion on every
// source world step, against the opponent's preceding rendered body.
import {isOriginalNarutoDownJ} from "./original-naruto-down-j.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
const f=Object.freeze;
export function canEnterNarutoDownJ(a,input,enabled){
 return !!(enabled&&a.alive&&a.grounded&&!a.inAir&&input.down&&input.attack&&!input.up&&!input.jump&&!input.left&&!input.right&&!input.super&&!input.assist&&
   (a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose)||a.active==="naruto-j-chain"&&a.actionLabel==="砍3"&&a.actionGrants?.skill1==="砍技1"&&a.frame>=178&&a.frame<=184));
}
export function readNarutoDownJTrigger(pack,a,targetBody){
 if(!isOriginalNarutoDownJ(pack)||a.active!=="naruto-down-j"||!a.downJChecker||!targetBody)return null;
 const row=pack.frame(a.frame),rect=row?.checker?stockSecondJWorldRect(row.checker,a):null;
 return stockSecondJIntersection(rect,targetBody);
}
export function advanceNarutoDownJ(pack,a,{enter=false,animation=false,targetBody}={}){
 if(!isOriginalNarutoDownJ(pack))throw Error("Signed Naruto S+J source required");
 let v={...a,downJCue:null,downJLaunch:false,downJTrigger:false,downJSteelTint:false};
 if(enter)v={...v,active:"naruto-down-j",pose:"naruto-down-j",frame:221,actionState:11,actionLabel:"砍技1",actionGrants:f({}),vecX:0,vecY:0,dampingX:0,dampingY:0,downJSteel:false,downJChecker:false,downJShadow:false};
 else if(readNarutoDownJTrigger(pack,v,targetBody)){
  // doAction clears old velocity and grants, ends the shadow, and executes
  // the F252 callback immediately, on this world step (not a damage hit).
  v={...v,frame:252,actionLabel:"砍技12",vecX:0,vecY:0,dampingX:1.6,dampingY:0,downJChecker:false,downJShadow:false,downJTrigger:true};
 }
 if(!animation)return v;
 const frame=v.frame+1;
 if(frame===274)return {...v,active:"move",pose:"idle",frame:1,actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,dampingY:0,downJChecker:false,downJSteel:false,downJShadow:false};
 const values={222:{qi:Math.min(300,v.qi+10)},234:{vecX:9.6*v.facing,dampingX:0,downJChecker:true,downJSteel:true,downJShadow:true,downJLaunch:true},
  252:{actionLabel:"砍技12",dampingX:1.6,downJChecker:false,downJShadow:false},253:{downJSteel:false},260:{actionState:40,downJChecker:false}};
 return {...v,...values[frame],frame,downJCue:[228,231,244,250].includes(frame)?frame:null};
}

// FighterMcCtrler.doSteelHurt; the signed caller has sampled the opposing
// actual hit marker. This slice admits only living, grounded, non-overload
// normal steel against the three supported ordinary first-stage hits.
export function applyNarutoGroundSteel(a,vo,rect,facing,frame,extra={}){
 const air=a.actorSymbol===1302&&a.active==="naruto-yw-air-i"&&a.steel&&a.frame>=610&&a.frame<630;
 const upper=a.actorSymbol===1302&&a.active==="naruto-yw-wi"&&a.steel&&a.frame>=610&&a.frame<630;
 const oneI=a.actorSymbol===1302&&a.active==="naruto-yw-i"&&a.steel&&a.frame>=523&&a.frame<528;
 const oneJ=a.actorSymbol===1302&&a.active==="naruto-yw-down-j"&&a.steel&&a.frame>=229&&a.frame<235;
 const one=a.actorSymbol===1302&&a.active==="naruto-yw-down-u"&&a.steel&&a.frame>=371&&a.frame<380;
 const four=a.actorSymbol===1858&&a.active==="naruto-sw-down-u"&&a.steel&&a.frame>=404&&a.frame<=410;
 const down=a.active==="naruto-down-j"&&a.downJSteel,up=a.active==="naruto-zhao3"&&a.steel&&a.zhao3State?.phase==="zhao3"&&a.frame>=491&&a.frame<=495;
 if(!down&&!up&&!four&&!one&&!oneJ&&!oneI&&!upper&&!air||!a.alive||a.inAir&&!air||a.isTouchSide||!a.canBeHit||a.hitGap!==0||
   a.energyOverLoad||vo.hurtType!==0||vo.hity!==0||![1,2,4].includes(vo.hitType)||vo.isBreakDef||![1,-1].includes(facing)||a.hp<=vo.power*.65)return f({boundary:upper?"naruto-one-tail-wi-steel-unsupported":oneI?"naruto-one-tail-i-steel-unsupported":oneJ?"naruto-one-tail-down-j-steel-unsupported":one?"naruto-one-tail-down-u-steel-unsupported":four?"naruto-four-tail-down-u-steel-unsupported":up?"naruto-up-u-steel-unsupported":"naruto-down-j-steel-unsupported"});
 return payNormalGroundSteel(a,vo,rect,facing,frame,extra,down?{downJSteelTint:true}:{steelContactFlash:true});
}
// Source FighterMcCtrler.doSteelHurt; the caller owns fighter/move/geometry and nonfatal admission.
export function payNormalGroundSteel(a,vo,rect,facing,frame,extra={},tint={}){
 const cost=vo.power*.4,hp=a.hp-vo.power*.65,energy=Math.max(0,a.energy-cost),qi=Math.min(300,a.qi+vo.power*.08),vec2X=vo.hitx*facing,damping2X=Math.abs(vo.hitx*.1)*3;
 const hit=f({kind:"steel",attacker:"p2",target:"p1",frame,hitVO:vo,hitType:vo.hitType,hpBefore:a.hp,hpAfter:hp,energyBefore:a.energy,energyAfter:energy,qiBefore:a.qi,qiAfter:qi,actionFrame:a.frame,
  primaryX:a.vecX,vec2X,damping2X,hitGap:4,hitRect:rect,hitCenter:f({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),...extra});
 return f({actor:{...a,hp,energy,energyCooldown:24,energyOverLoad:a.energy<cost,qi,vec2X,vec2Y:0,damping2X,damping2Y:0,hitGap:4,canBeHit:false,isAllowBeHit:false,...tint},hit});
}
