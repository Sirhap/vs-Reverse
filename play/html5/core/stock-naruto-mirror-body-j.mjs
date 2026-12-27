// Original #737 vs #737: both copies use the signed first-form matrices, but
// each has its own warmed display cache, direction and vulnerability timer.
import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
import {readNarutoSecondJTargetBody,stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {stockFighterHpLimit} from "./stock-fighter-life.mjs";
export function resolveStockNarutoMirrorBodyJ(a,b){
 if(!a||!b||a.slot===b.slot||!["p1","p2"].includes(a.slot)||!["p1","p2"].includes(b.slot)||
    [a,b].some(x=>x.fighterId!=="naruto"||x.actorSymbol!==737||x.alive!==true||x.grounded!==true||x.inAir===true||!Number.isInteger(x.frame)||x.cachedBodyFrame!==x.frame)||
    a.active!=="attack"||a.actionState!==10||a.actionLabel!=="砍1"||a.powerRate!==1||
    b.canBeHit!==true||b.hitGap!==0||b.allowLoseHP!==true||b.defending!==false||b.steel!==false||b.hurtOverride!==false||
    b.defenseRate!==1||b.flatDefense!==0||b.hpMax!==stockFighterHpLimit(b)||!Number.isFinite(b.hp)||b.hp<=0||b.hp>b.hpMax)return null;
 const hit=readStockFirstJFrame("naruto",a.frame)?.attack;
 // SHA 73028b…bb79ad F10–23 bdmn #9 (26443,0,0,72356,-245,-416) exactly equals F1.
 const local=b.active==="move"&&b.pose==="walk"&&b.actionState===0&&b.actionLabel==="走"&&b.frame>=10&&b.frame<=23?
    readStockFirstJFrame("naruto",1).body:b.active==="hurt"&&b.actionState===21&&b.actionLabel==="被打"&&b.frame>=1034&&b.frame<=1040?readNarutoSecondJTargetBody(b.frame):null;
 const hitRect=stockSecondJIntersection(stockSecondJWorldRect(hit,a),stockSecondJWorldRect(local,b));
 if(!hitRect)return null;
 const hitVO=readStockFirstJHitVO("naruto"),hpAfter=Math.max(0,b.hp-hitVO.power);
 return Object.freeze({hitVO,hitRect,hitCenter:Object.freeze({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),
   rawDamage:hitVO.power,hpBefore:b.hp,hpAfter,hpLost:b.hp-hpAfter,hurtVelocity:Object.freeze({x:hitVO.hitx*a.facing,y:0}),victimFrame:b.frame});
}
