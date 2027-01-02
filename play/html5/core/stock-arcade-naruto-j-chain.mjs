import {readStockGuardBody,ICHIGO_GUARD_PROFILE} from "./stock-guard.mjs";
import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
import {readIchigoSecondJFrame,readIchigoSecondJHitVO,stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {stockFighterHpLimit} from "./stock-fighter-life.mjs";
import {isStockArcadeNarutoFirstStage} from "./stock-arcade-mission.mjs";
import {isVerifiedOriginalMode40MuyecunPack} from "./original-mode40-muyecun-resources.mjs";
import {isOriginalNarutoJChain,isOriginalNarutoJ4} from "./original-naruto-j-chain.mjs";
import {advanceStockWalkPosition} from "./stock-walk.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {neutralActor} from "./local-duel-actors.mjs";
import {stepSteelStamina} from "./stock-naruto-zhao3-counter.mjs";
import {beginStockNarutoJ4Victim} from "./stock-naruto-zhao3-victim.mjs";
import {stockHitEffectFreezeFrames} from "./stock-hit-effect-freeze.mjs";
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
const cpuChainOwners=new WeakMap();
const sourceActions=f({2:f({label:"砍2",start:145,end:162,firstHit:151,lastHit:152}),3:f({label:"砍3",start:165,end:191,firstHit:171,lastHit:172}),4:f({label:"砍4",start:194,end:216,firstHit:202,lastHit:203})});
function ownedCpuChain(a){
 const own=cpuChainOwners.get(a?.arcadeNarutoChain),p=sourceActions[own?.action];
 return p&&own&&isOriginalNarutoJChain(own.pack)&&(own.action!==4||isOriginalNarutoJ4(own.j4Pack))&&a.id==="naruto"&&a.slot==="p2"&&a.actorSymbol===737&&a.alive===true&&
  a.active==="naruto-j-chain"&&a.actionLabel===p.label&&a.frame>=p.start&&a.frame<=p.end&&a.actionState===(own.action===3&&a.frame>=185||own.action===4&&a.frame>=212?40:10)&&a.frame===a.arcadeNarutoChain.frame?own:null;
}
export function ownsStockArcadeCpuNarutoChain(a,mission,map,pack,j4Pack){
 const own=ownedCpuChain(a);return !!own&&own.mission===mission&&own.map===map&&own.pack===pack&&(own.action!==4||own.j4Pack===j4Pack);
}
export function readStockArcadeCpuNarutoChainBody(a){
 const own=ownedCpuChain(a);return own&&a.cachedBodyFrame===a.frame?(own.action===4?own.j4Pack:own.pack).frame(a.frame)?.body??null:null;
}
export function stepStockArcadeCpuNarutoChain(a,b,input,c,{mission,map,pack,j4Pack}={}){
 if(!isStockArcadeNarutoFirstStage(mission)||mission.attackRate!==1||mission.hpRate!==1||
    !isVerifiedOriginalMode40MuyecunPack(map)||!isOriginalNarutoJChain(pack)||c.mode!==20||
    c.arcadeMission!==mission||c.stage!==map.stage||a.id!=="naruto"||a.slot!=="p2"||
    a.actorSymbol!==737||b.id!=="ichigo"||b.slot!=="p1"||!a.alive||!a.grounded||a.inAir||
    a.y!==map.stage.playerBottom||a.platformContact)return null;
 const continuing=a.active==="naruto-j-chain";
 if(continuing&&!ownsStockArcadeCpuNarutoChain(a,mission,map,pack,j4Pack))return null;
 const entry=narutoChainEntry(a,input,c.actionEnabled!==false);
 if(continuing&&entry&&!(entry===165&&ownedCpuChain(a)?.action===2||entry===194&&ownedCpuChain(a)?.action===3&&isOriginalNarutoJ4(j4Pack)))return null;
 if((!continuing||entry)&&((!continuing&&entry!==145)||a.cachedBodyFrame!==a.frame||!b.alive||!b.grounded||b.inAir||b.y!==a.y))return null;
 const camera={zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},speedPlus=c.speedPlus??.5;
 const moved=advanceStockWalkPosition(resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera,speedPlus}),{speedPlus});
 const v=stepNarutoJChain({...moved,attackEvent:null,swingFrame:null},{entry,animation:c.animation});
 if(v.active==="move")return stepSteelStamina(a,neutralActor({...v,arcadeNarutoChain:null},c.animation),c.animation);
 const action=v.actionLabel==="砍2"?2:v.actionLabel==="砍3"?3:4;
 if(!(action===4?j4Pack:pack)?.frame(v.frame))return null;
 const receipt=f({frame:v.frame});cpuChainOwners.set(receipt,{mission,map,pack,j4Pack,action});
 return stepSteelStamina(a,{...v,arcadeNarutoChain:receipt,cachedBodyFrame:c.animation?v.frame:a.cachedBodyFrame},c.animation);
}
function validChainPair(a,b,c){
 const own=ownedCpuChain(a);
 return own&&c.mode===20&&c.arcadeMission===own.mission&&c.stage===own.map.stage&&c.animation&&
    !c.suppressContacts&&!c.timeoutHpLocked&&a.cachedBodyFrame===a.frame&&
    a.y===own.map.stage.playerBottom&&b.y===a.y&&!a.inAir&&!b.inAir?own:null;
}
export function sampleStockArcadeCpuNarutoChain(a,b,c){
 const own=validChainPair(a,b,c),p=sourceActions[own?.action];
 if(!p||a.frame<p.firstHit||a.frame>p.lastHit)return null;
 const hit=(own.action===4?own.j4Pack:own.pack).frame(a.frame)?.hit;if(!hit)return null;
 if(own.action===4&&b.defending&&b.alive&&b.canBeHit&&b.cachedBodyFrame===b.frame&&b.guardProfile===ICHIGO_GUARD_PROFILE&&stockSecondJIntersection(stockSecondJWorldRect(hit.rect,a),stockSecondJWorldRect(readStockGuardBody(b.frame,b.guardProfile),b)))return f({boundary:"naruto-j4-guard"});
 const receipt=resolveNarutoGroundNormalContact({animationTick:true,opposingPair:true,counterContact:false,attacker:a,victim:b},
  {label:p.label,start:p.firstHit,end:p.lastHit,attack:hit.rect,hitVO:hit.vo});
 if(receipt&&own.action>=3&&(a.isTouchSide||b.isTouchSide))return f({boundary:"naruto-j"+own.action+"-wall"});
 if(!receipt)return null;
 if(own.action===4){
  const h=f({...receipt,sourceAction:"naruto-ground-j4",effectClass:"XG_qdjx",
    hurtVelocity:f({x:receipt.hurtVelocity.x,y:receipt.hitVO.hity-6}),
    effect:f({effectClass:"XG_qdjx",symbolId:651,soundClass:"snd_hit_heavy",soundId:9,freezeMs:400,defaultFreezeCounter:24})});
  j4Hits.set(h,{a,b,own});return h;
 }
 return f({...receipt,sourceAction:"naruto-ground-j"+own.action});
}

// The same real signed chain body can be struck during startup/recovery. Only the
// ordinary signed Ichigo J1/J2 and living nonlethal response are admitted.
export function sampleStockArcadeCpuNarutoChainCounter(a,b,c){
 const own=validChainPair(b,a,c);
 if(!own||a.id!=="ichigo"||a.slot!=="p1"||a.actorSymbol!==642||a.active!=="attack"||
    a.actionState!==10||a.cachedBodyFrame!==a.frame||a.powerRate!==1||
    ![a,b].every(x=>x.alive===true&&x.grounded===true)||b.canBeHit!==true||b.hitGap!==0||
    b.defending!==false||b.steel!==false||b.hurtOverride!==false||b.allowLoseHP!==true||
    b.defenseRate!==1||b.flatDefense!==0||b.hpMax!==stockFighterHpLimit(b)||!(b.hp>0&&b.hp<=b.hpMax))return null;
 const j1=a.actionLabel==="砍1"&&[131,132].includes(a.frame),j2=a.actionLabel==="砍2"&&[148,149].includes(a.frame);
 if(!j1&&!j2)return null;
 const attack=j1?readStockFirstJFrame("ichigo",a.frame)?.attack:readIchigoSecondJFrame(a.frame)?.attack;
 const vo=j1?readStockFirstJHitVO("ichigo"):readIchigoSecondJHitVO();
 const rect=stockSecondJIntersection(stockSecondJWorldRect(attack,a),stockSecondJWorldRect((own.action===4?own.j4Pack:own.pack).frame(b.frame)?.body,b));
 if(!rect)return null;
 const hpAfter=Math.max(0,b.hp-vo.power);
 return f({hitVO:vo,hitRect:rect,hitCenter:f({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),
   rawDamage:vo.power,hpBefore:b.hp,hpAfter,hpLost:b.hp-hpAfter,hurtVelocity:f({x:vo.hitx*a.facing,y:vo.hity}),
   sourceAction:"ichigo-j-on-naruto-j"+own.action});
}

// Only an actual signed sample can mint the ordinary heavy victim and
// recovery token. This is not a result issuer and cannot admit a fatal hit.
const j4Hits=new WeakMap(),j4Victims=new WeakMap();
export function applyStockArcadeCpuNarutoJ4(result,hit,a,b,context){
 const authority=j4Hits.get(hit);if(!authority||authority.a!==a||authority.b!==b||!validChainPair(a,b,context)||hit.hpAfter<=0)return null;
 if(result.p1.hp!==hit.hpBefore||result.p1.x!==b.x||result.p1.frame!==b.frame||result.p2.x!==a.x||result.p2.frame!==a.frame)return null;
 const contact=f({...hit,id:"k4",kind:"hit",hitType:3,attacker:"p2",target:"p1",sourceFrame:a.frame});
 const victim=beginStockNarutoJ4Victim(result.p1,contact);if(!victim)return null;
 j4Hits.delete(hit);const token=f({});j4Victims.set(token,{mission:authority.own.mission,map:authority.own.map});
 return {p1:{...victim,arcadeNarutoJ4Victim:token,qi:context.trackQi?Math.min(300,(victim.qi??0)+4):victim.qi},
  p2:context.trackQi?{...result.p2,qi:Math.min(300,(result.p2.qi??0)+8.5)}:result.p2,freeze:stockHitEffectFreezeFrames(3),contacts:[contact]};
}
export function ownsStockArcadeCpuNarutoJ4Victim(a,mission,map){
 const owner=j4Victims.get(a?.arcadeNarutoJ4Victim);
 return !!owner&&owner.mission===mission&&owner.map===map&&a.id==="ichigo"&&a.slot==="p1"&&a.alive===true;
}
export function isStockArcadeCpuNarutoJ4Recovery(a,mission,map){
 const j=a?.move?.jumpState;
 return ownsStockArcadeCpuNarutoJ4Victim(a,mission,map)&&a.active==="move"&&a.actionState===0&&j?.fighter==="ichigo"&&
  j.frame===a.frame&&["fall","landing"].includes(j.phase)&&a.pose==="jump";
}
export function retireStockArcadeCpuNarutoJ4Victim(a){
 return a?.arcadeNarutoJ4Victim&&a.active==="move"&&a.frame===1&&!a.inAir?{...a,arcadeNarutoJ4Victim:null}:a;
}
