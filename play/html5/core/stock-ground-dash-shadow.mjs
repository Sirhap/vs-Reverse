// Source ShadowEffectView for one admitted first-form grounded dash.
// The host provides the original independent EffectCtrl animation pulse.
import {isOriginalArcadeCandidateDash} from "./original-arcade-candidate-dash.mjs";
const seal=Object.freeze;
const ownedRead=new WeakSet();
const defaults=seal({
  ichigo:seal({seat:1,launch:35,idle:49,rgbOffset:seal([-200,-200,-200])}),
  naruto:seal({seat:2,launch:35,idle:49,rgbOffset:seal([255,0,0])}),
});
const empty=seal([]);
const initialAlpha=.8,alphaLoss=.1,addGap=1;
export const isStockGroundDashShadowReadState=value=>ownedRead.has(value);

export function createStockGroundDashShadow({acceptReceipt,candidatePack,candidateSeat=2}={}){
  if(typeof acceptReceipt!=="function")throw new TypeError("Owned ground dash receipt admission required");
  if(candidatePack!==undefined&&!isOriginalArcadeCandidateDash(candidatePack))throw TypeError("Verified candidate dash pack required");
  if(candidatePack&&!(candidateSeat===2||candidateSeat===1&&["ichigo_wanjie","sasuke"].includes(candidatePack.id)))throw new TypeError("Verified candidate shadow seat required");
  const specs=candidatePack?{[candidatePack.id]:{seat:candidateSeat,launch:candidatePack.launch,idle:candidatePack.idle,shadowStop:candidatePack.shadowStop,rgbOffset:candidatePack.offset}}:defaults;
  let owner=null,active=false,retained=false,entered=false,finished=false;
  let fxTick=0,addCounter=0,nextId=1,cels=[],events=[];
  const consumed=new WeakSet();
  const report=(type,props={})=>events.push(seal({type,fxTick,...props}));
  function snapshot(actor){
    if(actor?.id!==owner.fighterId||
       (actor.slot!==undefined&&actor.slot!==`p${owner.seat}`)||
       actor.active!=="dash"||actor.pose!=="dash"||
       !Number.isInteger(actor.frame)||actor.frame<specs[owner.fighterId].launch||actor.frame>=specs[owner.fighterId].idle||
       (actor.facing!==1&&actor.facing!==-1))return null;
    const x=Number.isFinite(actor.renderX)?actor.renderX:actor.x;
    const y=Number.isFinite(actor.renderY)?actor.renderY:actor.y;
    if(!Number.isFinite(x)||!Number.isFinite(y))return null;
    return seal({id:nextId++,seat:owner.seat,fighterId:owner.fighterId,frame:actor.frame,
      x,y,facing:actor.facing,alpha:initialAlpha,rgbOffset:owner.rgbOffset,capturedAtFx:fxTick});
  }
  return seal({
    // Do not call during manual pause. Call with the previous actor BEFORE
    // applying a new actor/world pose or admitting this wall's source events.
    advance(animation,previousActor){
      events=[];
      if(animation!==true)return;
      fxTick++;
      if(!retained)return;
      if(!active&&cels.length===0){
        retained=false;
        report("shadow-view-remove",{seat:owner.seat,fighterId:owner.fighterId});
        return;
      }
      if(active&&addCounter++>addGap){
        const row=snapshot(previousActor);
        addCounter=0;
        if(row){
          cels.push(row);
          report("shadow-capture",{id:row.id,seat:row.seat,fighterId:row.fighterId,frame:row.frame});
        }
      }
      // AVM2 source increments its loop index even after a splice. Preserve
      // that skipped successor and the literal double subtraction.
      for(let i=0;i<cels.length;i++){
        const row=cels[i],alpha=row.alpha-alphaLoss;
        if(alpha<=0){
          const skippedSuccessor=cels[i+1]?.id??null;
          cels.splice(i,1);
          report("shadow-bitmap-remove",{id:row.id,skippedSuccessor});
        }else cels[i]=seal({...row,alpha});
      }
    },
    consume(receipt){
      if(!receipt||typeof receipt!=="object"||consumed.has(receipt)||acceptReceipt(receipt)!==true||
         !Array.isArray(receipt.events)||!Object.hasOwn(specs,receipt.fighter))return false;
      const p=specs[receipt.fighter];
      if(receipt.seat!==p.seat)return false;
      const launch=receipt.frame===p.launch&&receipt.phase==="motion"&&
        receipt.events.some(e=>e?.type==="dash-launch"&&e.frame===p.launch&&e.seat===p.seat);
      const idle=receipt.frame===p.idle&&receipt.phase==="idle"&&
        receipt.events.some(e=>e?.type==="dash-idle"&&e.frame===p.idle&&e.seat===p.seat);
      const authoredStop=p.shadowStop!==undefined&&receipt.frame===p.shadowStop&&receipt.events.some(e=>e?.type==="dash-stop"&&e.frame===p.shadowStop&&e.seat===p.seat);
      if(launch&&(!entered||finished)){
        consumed.add(receipt);
        owner=seal({seat:p.seat,fighterId:receipt.fighter,rgbOffset:p.rgbOffset});
        // EffectCtrl restarts the retained view without resetting _addBpFrame.
        if(!retained)addCounter=0;
        entered=active=retained=true;finished=false;
        report("shadow-start",{seat:owner.seat,fighterId:owner.fighterId,frame:p.launch,rgbOffset:owner.rgbOffset});
        return true;
      }
      // FighterMcCtrler.doHurt ends emission immediately, without clearing the retained bitmaps.
      const hurt=receipt.phase==="hurt"&&receipt.events.some(e=>e.type==="dash-hurt"&&e.frame===receipt.frame&&e.seat===p.seat);
      const cancel=receipt.phase==="cancel"&&receipt.events.some(e=>e.type==="dash-cancel"&&e.frame===receipt.frame&&e.seat===p.seat);
      if((idle||hurt||cancel||authoredStop)&&entered&&!finished&&owner.seat===p.seat&&owner.fighterId===receipt.fighter){
        consumed.add(receipt);
        active=false;finished=true;
        report("shadow-stop",{seat:owner.seat,fighterId:owner.fighterId,frame:receipt.frame});
        return true;
      }
      return false;
    },
    read(){
      const value=seal({scope:"stock-ground-dash-shadow",owner,active,retained,fxTick,addCounter,
        oldestFirst:seal([...cels]),paintOrder:seal([...cels].reverse()),events:seal([...events])});
      ownedRead.add(value);
      return value;
    },
    clear(){
      owner=null;active=retained=entered=finished=false;
      fxTick=0;addCounter=0;nextId=1;cels=[];events=[];
      // Previously consumed source receipts remain stale after reset.
    },
  });
}
