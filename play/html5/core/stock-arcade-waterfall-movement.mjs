// Pubu's separate original platforms require the normal fall/landing controller,
// not the same-platform restriction of the preceding forest and rooftop lanes.
import {isVerifiedOriginalMode40PubuPack} from "./original-mode40-pubu-resources.mjs";
import {createJumpPreviewState,stepJumpPreview} from "./jump-preview-state.mjs";
import {STOCK_JUMP_PROFILES} from "./stock-jump.mjs";
export function advanceArcadeWaterfallMovement(actor,input,{map,targetX,world,animation,camera,enabled=true,speedPlus=.5}={}){
 if(!isVerifiedOriginalMode40PubuPack(map)||!actor?.alive||!["ichigo","sasuke_xz","karin","juggo"].includes(actor.id)||
    !STOCK_JUMP_PROFILES[actor.id]||!Number.isSafeInteger(world)||actor.strike||actor.hurt||actor.vec2X||
    !["idle","walk","jump"].includes(actor.pose)||![0,14].includes(actor.actionState))return null;
 const track=actor.jumpTrack;
 // Source body push and camera constraints can translate a jumping actor after
 // the actor callback; next callback starts at the accepted live world position.
 const state=track?{...track,actor,jumpState:track.jumpState?{...track.jumpState,x:actor.x,y:actor.y}:null}:createJumpPreviewState(actor);
 const r=stepJumpPreview(state,input,{world,animation,targetX,camera,enabled,jumpEnabled:true,airJumpEnabled:true,
    stage:map.stage,speedPlus,actorSpeedPlus:speedPlus});
 if(!track?.jumpState&&!r.jumpState)return null; // keep the existing ordinary walk lane
 const {jumpState,evidence,releaseRequired}=r;
 const child=r.actor.pose==="jump"?evidence.childFrame:r.actor.pose==="idle"?3:0;
 return {...actor,...r.actor,active:r.actor.pose==="jump"?"jump":"move",child,actionState:evidence.action,
   actionLabel:r.actor.pose==="jump"?({windup:"起跳",rise:"跳",midair:"跳中",descent:"跳中",fall:"落",drop:"落",landing:"落地"}[evidence.phase]):"站立",
   grounded:!r.actor.inAir,platformProbeX:actor.x,platformProbeFloor:r.actor.platformContact,cachedBodyFrame:animation?r.actor.frame:actor.cachedBodyFrame,
   jumpTrack:{jumpState,evidence,releaseRequired}};
}
