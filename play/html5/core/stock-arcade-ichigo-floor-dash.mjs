// Presentation of the signed Mode20 ordinary Ichigo L reducer. The arena
// owns input and world timing; use the existing original FX/shadow clocks.
import {isVerifiedOriginalStockGroundDashArt,findOriginalStockGroundDashCell} from "./stock-ground-dash-art.mjs";
import {isVerifiedStockGroundDashFx,createStockGroundDashFx} from "./stock-ground-dash-fx.mjs";
import {createStockGroundDashShadow} from "./stock-ground-dash-shadow.mjs";
import {createStockGroundDashShadowPainter} from "./stock-ground-dash-shadow-paint.mjs";
import {ownsArcadeIchigoDashReceipt,ownsArcadeIchigoFloorDash,stepArcadeIchigoFloorDash,ownsArcadeIchigoAirDash,stepArcadeIchigoAirDash} from "./stock-ground-dash.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {isStockArcadeCandidateFirstStage} from "./stock-arcade-mission.mjs";

export function createArcadeIchigoFloorDash({resources,receipts,play}={}){
 const art=resources?.p1?.arcadeDashArt,effects=resources?.p1?.arcadeDashFx;
 if(resources?.mode!==20||!isStockArcadeCandidateFirstStage(resources.mission)||!ownsStockBattleLoadingReceipts(resources,receipts)||
    !isVerifiedOriginalStockGroundDashArt(art)||!isVerifiedStockGroundDashFx(effects)||typeof play!=="function")return null;
 const launches=new WeakSet(),history=[],shadow=createStockGroundDashShadow({acceptReceipt:r=>ownsArcadeIchigoDashReceipt(r,resources)});
 const fx=createStockGroundDashFx(effects,{acceptLaunch:e=>launches.has(e),playSound:id=>play(effects.audio[id])});
 const painter=createStockGroundDashShadowPainter(art);
 let receipt=null;
 function consume(advanced){
   if(!advanced||!advanced.dash)return advanced;
   receipt=advanced.dash;shadow.consume(receipt);
   for(const e of receipt.events){history.push(e);if(history.length>32)history.shift();if(e.type==="dash-launch"){launches.add(e);fx.begin(e);}}
   return advanced;
 }
 return Object.freeze({
   step(a,input,ctx){return consume(stepArcadeIchigoFloorDash(a,input,ctx,{resources,receipts}));},
   stepAir(a,input,ctx){return consume(stepArcadeIchigoAirDash(a,input,ctx,{resources,receipts}));},
   advance(animation,prior){fx.advance(animation);shadow.advance(animation,prior);},
   drawActor(ctx,a,x,y){
     if(!ownsArcadeIchigoFloorDash(a,resources)&&!ownsArcadeIchigoAirDash(a,resources))return false;
     const c=findOriginalStockGroundDashCell(art,"ichigo",a.frame);if(!c)return false;
     ctx.save();try{ctx.translate(x,y);ctx.scale(a.facing,1);ctx.drawImage(art.images.ichigo,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);}
     finally{ctx.restore();}return true;
   },
   drawShadows:ctx=>painter.draw(ctx,shadow.read()),draw:ctx=>fx.draw(ctx),
   read:()=>Object.freeze({receipt,events:[...history],fx:fx.read(),shadow:shadow.read()}),
   clear(){receipt=null;history.length=0;fx.clear();shadow.clear();},
 });
}
