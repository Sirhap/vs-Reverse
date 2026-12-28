import {enterIchigoWanjieDash,stepIchigoWanjieDash,interruptIchigoWanjieDash} from "./stock-ichigo-wanjie-dash.mjs";
import {neutralActor} from "./local-duel-actors.mjs";
// Only the authenticated #1168 on the default main floor owns this path.
export function advanceBankaiDash(p,a,input,c){
 if(!p.dash)return null;
 const old=a.bankaiDash,opts={stage:c.stage,camera:c.camera,speedPlus:c.speedPlus??.5,animation:c.animation,enabled:c.actionEnabled!==false,transformPack:p.cut,thirdPack:p.j3,airDashClip:p.airDashClip,tick:c.tick,position:a};
 if(!old&&(!a.inAir&&a.y!==c.stage.playerBottom||!input?.dash))return null;
 const result=old?stepIchigoWanjieDash(p.dash,old,opts):enterIchigoWanjieDash(p.dash,a,input,opts);if(!result)return null;
 const s=result.actor;
 if(s.active==="move"&&old?.airDash)return {...a,...s,bankaiDash:null,bankaiDashReceipt:result.receipt};
 if(s.active==="move")return neutralActor({...a,...s,bankaiDash:null,bankaiDashReceipt:result.receipt},c.animation);
 return {...a,...s,active:"bankai-dash",bankaiJ3:null,bankaiDash:s,bankaiDashReceipt:result.receipt,attackEvent:old?null:35};
}
export function finishBankaiDash(p,old,actor,kind){
 if(!old.bankaiDash)return actor;
 const receipt=interruptIchigoWanjieDash(p.dash,old.bankaiDash,kind);if(!receipt)return actor;
 return {...actor,bankaiDash:null,bankaiDashReceipt:receipt,airDash:false,isCross:false,isDashing:false,isApplyG:true,canBeHit:kind==="hurt"?actor.canBeHit!==false:true,isAllowBeHit:kind==="hurt"?actor.isAllowBeHit!==false:true,bishaGranted:false,bishaUpGranted:false,bishaSuperGranted:false};
}
