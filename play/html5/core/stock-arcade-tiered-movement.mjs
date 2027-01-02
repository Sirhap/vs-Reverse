import {ownsArcadeIchigoAirDashResumeTrack} from "./stock-ground-dash.mjs";
// Multilevel Arcade maps use the same original fall/landing controller.
// Every admitted map still owns its own source geometry and candidate roster.
import {isVerifiedOriginalMode40PubuPack} from "./original-mode40-pubu-resources.mjs";
import {isVerifiedOriginalMode40WuyingcunPack} from "./original-mode40-wuyingcun-resources.mjs";
import {isVerifiedOriginalMode40WenquanPack} from "./original-mode40-wenquan-resources.mjs";
import {isVerifiedOriginalMode40YuzhibocunPack} from "./original-mode40-yuzhibocun-resources.mjs";
import {isVerifiedOriginalMode40MuyecunPack} from "./original-mode40-muyecun-resources.mjs";
import {createJumpPreviewState,stepJumpPreview} from "./jump-preview-state.mjs";
import {STOCK_JUMP_PROFILES} from "./stock-jump.mjs";
// Source collision ties the floor cache to the pre-velocity probe. Main
// stage bottom is its own surface and may retain a stale FloorVO pointer.
const roster=map=>isVerifiedOriginalMode40MuyecunPack(map)?["ichigo","sakura","sasuke"]:isVerifiedOriginalMode40WuyingcunPack(map)?["ichigo","pain","konan"]:isVerifiedOriginalMode40PubuPack(map)?["ichigo","sasuke_xz","karin","juggo"]:isVerifiedOriginalMode40YuzhibocunPack(map)?["ichigo","itachi"]:isVerifiedOriginalMode40WenquanPack(map)?["ichigo","naruto_xianren","jiraiya","orochimaru"]:null;
const arcadeJumpTracks=new WeakMap();
export const ownsArcadeTieredJumpTrack=(track,actor,map)=> (arcadeJumpTracks.get(track)===map||ownsArcadeIchigoAirDashResumeTrack(track,map))&&!!track?.jumpState&&track.jumpState.fighter===actor?.id&&track.jumpState.frame===actor.frame&&track.jumpState.actionState===actor.actionState;
export function readArcadeTieredSurface(a,map){
 if(!roster(map)||!a||a.inAir!==false)return null;
 if(a.isTouchBottom===true&&a.y===map.stage.playerBottom)return map.stage;
 const f=a.platformContact;
 if(!f||!map.stage.floors.includes(f)||a.y!==f.y)return null;
 return a.x>f.xFrom&&a.x<f.xTo||a.platformProbeFloor===f&&a.platformProbeX>f.xFrom&&a.platformProbeX<f.xTo?f:null;
}
export function advanceArcadeTieredMovement(actor,input,{map,targetX,world,animation,camera,enabled=true,speedPlus=.5}={}){
 if(!actor?.alive||!roster(map)?.includes(actor.id)||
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
 const jumpTrack=Object.freeze({jumpState,evidence,releaseRequired});arcadeJumpTracks.set(jumpTrack,map);
 return {...actor,...r.actor,active:r.actor.pose==="jump"?"jump":"move",child,actionState:evidence.action,
   actionLabel:r.actor.pose==="jump"?({windup:"起跳",rise:"跳",midair:"跳中",descent:"跳中",fall:"落",drop:"落",landing:"落地"}[evidence.phase]):"站立",
   grounded:!r.actor.inAir,platformProbeX:actor.x,platformProbeFloor:r.actor.platformContact,cachedBodyFrame:animation?r.actor.frame:actor.cachedBodyFrame,
   jumpTrack};
}
