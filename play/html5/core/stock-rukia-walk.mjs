import {isStockRukiaPushForOwner} from "./stock-rukia-body-pair.mjs";
// Canonical BVN 3.3 Rukia gigai only: source fighter.xml startFrame=1,
// outer F2 => #499. This bounded lane is level ground, primary horizontal
// velocity, no push/secondary velocity, attacks, assists or transformations.
export const STOCK_RUKIA_WALK = Object.freeze({
  fighter:"rukia", sprite:499, outerFrame:2, speed:6, speedPlus:.5, heavy:1, jumpPower:15,
  idleFrame:1, idleChild:15, idleChildren:16, first:10, last:24, loop:25,
  footsteps:Object.freeze([14,22]), outerX:-.55, outerY:-23.7,
  bounds:Object.freeze({x:-227/20,y:-890/20,w:1319*21528/65536/20,h:810*72356/65536/20}),
});
const s=STOCK_RUKIA_WALK;
const states=new WeakSet(),receipts=new WeakSet();
function own(value){const result=Object.freeze(value);states.add(result);return result;}
const face=x=>x===1||x===-1;

export function createStockRukiaWalk({x,y,facing,idleChildFrame=1}={}){
  if(!Number.isFinite(x)||!Number.isFinite(y)||!face(facing)||!Number.isInteger(idleChildFrame)||
     idleChildFrame<1||idleChildFrame>s.idleChildren)throw new TypeError("Invalid original Rukia walk spawn");
  return own({id:s.fighter,x,y,facing,vecX:0,pose:"idle",frame:s.idleFrame,idleChildFrame,idleFacingTicks:0,tick:0});
}

export function isStockRukiaWalkReceipt(receipt){return receipts.has(receipt);}

export function readStockRukiaWalkBody(state){
  if(!states.has(state))throw new TypeError("Expected owned Rukia walk state");
  const {x,y,w,h}=s.bounds;
  return Object.freeze({x:state.x+(state.facing===1?x:-x-w),y:state.y+y,w,h});
}

/** The host may supply the stage's pre-spend, clamped world X. */
export function stepStockRukiaWalk(state,{
  left=false,right=false,animate=false,actionEnabled=true,worldRan=true,targetX,constrainedX,
}={}){
  if(!states.has(state))throw new TypeError("Expected owned Rukia walk state");
  if(constrainedX!==undefined&&!Number.isFinite(constrainedX))throw new TypeError("Invalid constrained world X");
  if(!worldRan)return Object.freeze({state,receipt:null});
  const x=(constrainedX??state.x)+state.vecX*s.speedPlus;
  const direction=actionEnabled?Number(Boolean(right))-Number(Boolean(left)):0;
  let {pose,frame,facing,idleFacingTicks,idleChildFrame}=state;
  let footstepFrame=null,looped=false;
  if(direction){
    if(pose!=="walk"){pose="walk";frame=s.first;idleChildFrame=null;}
    facing=direction;
  }else if(pose==="walk"){
    pose="idle";frame=s.idleFrame;idleChildFrame=1;idleFacingTicks=0;
  }
  if(animate){
    if(pose==="walk"){
      looped=frame+1===s.loop;
      frame=looped?s.first:frame+1;
      if(s.footsteps.includes(frame))footstepFrame=frame;
    }else{
      idleChildFrame=idleChildFrame%s.idleChildren+1;
      if(++idleFacingTicks>5){
        if(Number.isFinite(targetX))facing=x<targetX?1:-1;
        idleFacingTicks=0;
      }
    }
  }
  const next=own({id:s.fighter,x,y:state.y,facing,vecX:direction*s.speed,pose,frame,idleChildFrame,
    idleFacingTicks,tick:state.tick+1});
  const receipt=Object.freeze({type:"stock-rukia-walk",tick:next.tick,spend:state.vecX*s.speedPlus,
    sourceFrame:frame,idleChildFrame,footstepFrame,looped,facing,vecX:next.vecX,x});
  receipts.add(receipt);
  return Object.freeze({state:next,receipt});
}

export function applyStockRukiaWalkPush(a,push){
  return states.has(a)&&isStockRukiaPushForOwner(push,a)?own({...a,x:push.xA}):null;
}
