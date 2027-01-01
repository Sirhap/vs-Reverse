import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
import {readIchigoSecondJFrame,readIchigoSecondJHitVO,stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {stockFighterHpLimit} from "./stock-fighter-life.mjs";
import {isStockArcadeNarutoFirstStage} from "./stock-arcade-mission.mjs";
import {isVerifiedOriginalMode40MuyecunPack} from "./original-mode40-muyecun-resources.mjs";
import {isOriginalNarutoJChain} from "./original-naruto-j-chain.mjs";
import {advanceStockWalkPosition} from "./stock-walk.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {neutralActor} from "./local-duel-actors.mjs";
import {stepSteelStamina} from "./stock-naruto-zhao3-counter.mjs";
import {resolveNarutoGroundNormalContact} from "./stock-naruto-j.mjs";
// First-form #737 source chain; the gameplay host alone owns actor, stage and collision.
const f=Object.freeze,none=f({}),j2=f({attack:"砍3",zhao1:"招1",bisha:"必杀",bishaQi:100,skill2:"砍技2"}),j3=f({attack:"砍4",bishaSuper:"超必杀",bishaSuperQi:300,skill1:"砍技1",zhao2:"招2"}),j4=f({bishaUp:"上必杀",bishaUpQi:100,zhao3:"招3",dash:"瞬步"});
export function narutoChainEntry(a,input,enabled){
 if(!enabled||!a.alive||!a.grounded||a.inAir||a.actionState!==10||!input.attack||input.up||input.down||input.jump)return null;
 if(a.actionLabel==="砍1"&&a.active==="attack"&&a.actionGrants?.attack==="砍2"&&a.frame>=134&&a.frame<=139)return 145;
 if(a.actionLabel==="砍2"&&a.active==="naruto-j-chain"&&a.actionGrants?.attack==="砍3"&&a.frame>=154&&a.frame<=162)return 165;
 if(a.actionLabel==="砍3"&&a.active==="naruto-j-chain"&&a.actionGrants?.attack==="砍4"&&a.frame>=178&&a.frame<=184)return 194;
 return null;
}
export function hasOtherNarutoChainGrant(a,input,entry){
 const g=a.actionGrants??none;
 return !!(g.bishaSuper&&a.qi>=300&&input.super&&input.down||g.bisha&&a.qi>=100&&input.super&&!input.up&&!input.down||
 g.skill2&&input.up&&input.attack||g.skill1&&input.down&&input.attack||g.zhao2&&input.skill&&input.down||
 g.attack==="砍4"&&!entry&&input.attack&&!input.up&&!input.down&&!input.jump||g.bishaUp&&a.qi>=100&&input.super&&input.up||g.zhao3&&input.skill&&input.up||g.dash&&input.dash||!entry&&g.zhao1&&input.skill&&!input.up&&!input.down);
}
export function stepNarutoJChain(actor,{entry,animation=false}){
 let a=actor;
 if(entry){if(![145,165,194].includes(entry))throw Error("Invalid source chain entry");a={...a,active:"naruto-j-chain",pose:"naruto-j-chain",frame:entry,actionLabel:entry===145?"砍2":entry===165?"砍3":"砍4",actionState:10,actionGrants:none,vecX:0,vecY:0,dampingX:0,dampingY:0};}
 if(!animation)return {...a,chainCue:null};
 const frame=a.frame+1;
 if([163,192,217].includes(frame))return {...a,active:"move",pose:"idle",frame:1,actionState:0,actionLabel:"站立",actionGrants:none,vecX:0,vecY:0,dampingX:0,dampingY:0,chainCue:null};
 const events={148:{vecX:4*a.facing,dampingX:0},154:{actionGrants:j2},155:{vecX:0,vecY:0,dampingX:0,dampingY:0},169:{vecX:10.4*a.facing,dampingX:.8},178:{actionGrants:j3},185:{actionGrants:none,actionState:40},196:{vecX:8*a.facing,dampingX:0},204:{vecX:0,vecY:0,dampingX:0,dampingY:0,actionGrants:j4},212:{actionGrants:none,actionState:40}};
 return {...a,...events[frame],frame,chainCue:frame===149||frame===167||frame===200?frame:null};
}

// The CPU consumer is confined to the original Naruto first-stage mission,
// signed map, and already admitted P2 action. A copied frame is not a receipt.
const cpuJ2Owners=new WeakMap();
function ownedCpuJ2(a){
 const own=cpuJ2Owners.get(a?.arcadeNarutoJ2);
 return own&&isOriginalNarutoJChain(own.pack)&&a.id==="naruto"&&a.slot==="p2"&&a.actorSymbol===737&&a.alive===true&&
  a.active==="naruto-j-chain"&&a.actionLabel==="砍2"&&a.actionState===10&&a.frame===a.arcadeNarutoJ2.frame?own:null;
}
export function ownsStockArcadeCpuNarutoJ2(a,mission,map,pack){
 const own=ownedCpuJ2(a);return !!own&&own.mission===mission&&own.map===map&&own.pack===pack;
}
export function readStockArcadeCpuNarutoJ2Body(a){
 const own=ownedCpuJ2(a);return own&&a.cachedBodyFrame===a.frame?own.pack.frame(a.frame)?.body??null:null;
}
export function stepStockArcadeCpuNarutoJ2(a,b,input,c,{mission,map,pack}={}){
 if(!isStockArcadeNarutoFirstStage(mission)||mission.attackRate!==1||mission.hpRate!==1||
    !isVerifiedOriginalMode40MuyecunPack(map)||!isOriginalNarutoJChain(pack)||c.mode!==20||
    c.arcadeMission!==mission||c.stage!==map.stage||a.id!=="naruto"||a.slot!=="p2"||
    a.actorSymbol!==737||b.id!=="ichigo"||b.slot!=="p1"||!a.alive||!a.grounded||a.inAir||
    a.y!==map.stage.playerBottom||a.platformContact)return null;
 const continuing=a.active==="naruto-j-chain";
 if(continuing&&!ownsStockArcadeCpuNarutoJ2(a,mission,map,pack))return null;
 const entry=!continuing&&narutoChainEntry(a,input,c.actionEnabled!==false);
 if(!continuing&&(entry!==145||a.cachedBodyFrame!==a.frame||!b.alive||!b.grounded||b.inAir||b.y!==a.y))return null;
 const camera={zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},speedPlus=c.speedPlus??.5;
 const moved=advanceStockWalkPosition(resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera,speedPlus}),{speedPlus});
 const v=stepNarutoJChain({...moved,attackEvent:null,swingFrame:null},{entry,animation:c.animation});
 if(v.active==="move")return stepSteelStamina(a,neutralActor({...v,arcadeNarutoJ2:null},c.animation),c.animation);
 if(!pack.frame(v.frame))return null;
 const receipt=f({frame:v.frame});cpuJ2Owners.set(receipt,{mission,map,pack});
 return stepSteelStamina(a,{...v,arcadeNarutoJ2:receipt,cachedBodyFrame:c.animation?v.frame:a.cachedBodyFrame},c.animation);
}
function validJ2Pair(a,b,c){
 const own=ownedCpuJ2(a);
 return own&&c.mode===20&&c.arcadeMission===own.mission&&c.stage===own.map.stage&&c.animation&&
    !c.suppressContacts&&!c.timeoutHpLocked&&a.cachedBodyFrame===a.frame&&
    a.y===own.map.stage.playerBottom&&b.y===a.y&&!a.inAir&&!b.inAir?own:null;
}
export function sampleStockArcadeCpuNarutoJ2(a,b,c){
 const own=validJ2Pair(a,b,c);
 if(!own||a.frame<151||a.frame>152)return null;
 const hit=own.pack.frame(a.frame)?.hit;if(!hit)return null;
 const receipt=resolveNarutoGroundNormalContact({animationTick:true,opposingPair:true,counterContact:false,attacker:a,victim:b},
  {label:"砍2",start:151,end:152,attack:hit.rect,hitVO:hit.vo});
 return receipt&&f({...receipt,sourceAction:"naruto-ground-j2"});
}

// The same real J2 body can be struck during startup/recovery. Only the
// ordinary signed Ichigo J1/J2 and living nonlethal response are admitted.
export function sampleStockArcadeCpuNarutoJ2Counter(a,b,c){
 const own=validJ2Pair(b,a,c);
 if(!own||a.id!=="ichigo"||a.slot!=="p1"||a.actorSymbol!==642||a.active!=="attack"||
    a.actionState!==10||a.cachedBodyFrame!==a.frame||a.powerRate!==1||
    ![a,b].every(x=>x.alive===true&&x.grounded===true)||b.canBeHit!==true||b.hitGap!==0||
    b.defending!==false||b.steel!==false||b.hurtOverride!==false||b.allowLoseHP!==true||
    b.defenseRate!==1||b.flatDefense!==0||b.hpMax!==stockFighterHpLimit(b)||!(b.hp>0&&b.hp<=b.hpMax))return null;
 const j1=a.actionLabel==="砍1"&&[131,132].includes(a.frame),j2=a.actionLabel==="砍2"&&[148,149].includes(a.frame);
 if(!j1&&!j2)return null;
 const attack=j1?readStockFirstJFrame("ichigo",a.frame)?.attack:readIchigoSecondJFrame(a.frame)?.attack;
 const vo=j1?readStockFirstJHitVO("ichigo"):readIchigoSecondJHitVO();
 const rect=stockSecondJIntersection(stockSecondJWorldRect(attack,a),stockSecondJWorldRect(own.pack.frame(b.frame)?.body,b));
 if(!rect)return null;
 const hpAfter=Math.max(0,b.hp-vo.power);
 return f({hitVO:vo,hitRect:rect,hitCenter:f({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),
   rawDamage:vo.power,hpBefore:b.hp,hpAfter,hpLost:b.hp-hpAfter,hurtVelocity:f({x:vo.hitx*a.facing,y:vo.hity}),
   sourceAction:"ichigo-j-on-naruto-j2"});
}
