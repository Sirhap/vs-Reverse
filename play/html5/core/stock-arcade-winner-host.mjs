// Presentation owner; the menu route supplies its authenticated receipt, old BGM
// stop, MORE callback and real back-title prompt. Nothing here opens external URLs.
import {createStockLoadingToBattle,advanceStockLoadingToBattleTransition} from "./stock-first-round-intro.mjs";
import {createArcadeWinnerFlow,isWinnerMenuSelect,isStockArcadeNarutoResultStage,isStockArcadeOppositeWinnerThirdStage,isStockArcadeOppositeWinnerFourthStage,isStockArcadeOppositeWinnerFifthStage,isStockArcadeOppositeWinnerSixthStage,isStockArcadeOppositeWinnerSeventhStage,isStockArcadeOppositeWinnerEighthStage} from "./stock-arcade-winner-flow.mjs";
import {createArcadeWinnerLoading} from "./stock-arcade-winner-loading.mjs";
import {isStockArcadeNarutoWinnerMedia} from "./stock-arcade-naruto-winner-media.mjs";
import {createStockInitialLoading} from "./stock-initial-loading-state.mjs";
import {isOriginalArcadeWinner} from "./original-arcade-winner.mjs";
import {isVerifiedOriginalLoadingCatalog} from "./original-loading-catalog.mjs";
import {isVerifiedStockSettlementTransition,findStockSettlementTransition} from "./original-settlement-transition.mjs";
const freeze=Object.freeze;
export function mountStockArcadeWinner({canvas,pack,transition,catalog,cues,receipt,mission,score,audioContext,
  getMusicGain=()=>.7,getSfxGain=()=>.7,stopPreviousBgm,onLoading,onStageReady,onMore,onExitRequest,random,missionRandom,readConfig}={}){
  const win=canvas?.ownerDocument?.defaultView;
  const opposite=isStockArcadeNarutoResultStage(mission);
  if(!win||!canvas.getContext||!(opposite?isStockArcadeNarutoWinnerMedia(pack):isOriginalArcadeWinner(pack))||!isVerifiedStockSettlementTransition(transition)||
     !isVerifiedOriginalLoadingCatalog(catalog)||!audioContext?.createBufferSource||!cues?.[223]||!cues?.[224]||
     ![onLoading,stopPreviousBgm,onMore,onExitRequest,getMusicGain,getSfxGain].every(fn=>typeof fn==="function"))return null;
  const flow=createArcadeWinnerFlow({mission,receipt,score,quotes:pack.quotes,random,missionRandom,readConfig});if(!flow)return null;
  const ctx=canvas.getContext("2d"),abort=new AbortController(),{signal}=abort,held=new Set(),voices=new Set();
  let closed=false,last=null,carry=0,raf=0,timer=0,hover=null,down=null,modal=false,lane=null,switched=false,claim=null,transfer=null,stageOpened=false;
  const read=()=>freeze({...flow.read(),modal,hover,down,loading:lane?.read()??null});
  function sound(buffer,loop=false){
    const node=audioContext.createBufferSource(),g=audioContext.createGain();node.buffer=buffer;node.loop=loop;
    g.gain.value=loop?getMusicGain():getSfxGain();node.connect(g).connect(audioContext.destination);voices.add(node);
    node.onended=()=>{voices.delete(node);node.disconnect();g.disconnect();};node.start();
  }
  function releasePresentation(){
    abort.abort();held.clear();win.clearTimeout(timer);
    for(const n of voices){try{n.stop();}catch{}}
  }
  function dispose(){
    if(closed)return;closed=true;win.cancelAnimationFrame(raf);releasePresentation();if(!stageOpened)claim?.resources?.dispose();lane?.dispose();flow.dispose();
  }
  function paint(s=flow.read()){
    if(switched||closed)return;
    ctx.clearRect(0,0,canvas.width,canvas.height);pack.paint(ctx,{...s,hover,down});
    if(s.overlay.attached){
      const row=findStockSettlementTransition(transition,"incoming",s.overlay.frame);
      if(row&&!row.blank)ctx.drawImage(transition.images.incoming,row.sx,row.sy,row.sw,row.sh,row.x,row.y,row.width,row.height);
    }
  }
  function next(){
    switched=true;releasePresentation();
    const mission=flow.read().next;
    lane=createArcadeWinnerLoading({mission,catalog,now:()=>win.performance.now(),onChange:s=>{
      if(!closed)onLoading(s);
    }});
    if(lane){onLoading(lane.read());return;}
    // A true Winner F26 has already drawn the next source stage.
    // If its loader cannot be built, show only the original initial loading
    // state (zero completed), never a fabricated ready flag.
    if(!isStockArcadeOppositeWinnerThirdStage(mission)&&!isStockArcadeOppositeWinnerFourthStage(mission)&&!isStockArcadeOppositeWinnerFifthStage(mission)&&!isStockArcadeOppositeWinnerSixthStage(mission)&&!isStockArcadeOppositeWinnerSeventhStage(mission)&&!isStockArcadeOppositeWinnerEighthStage(mission))throw Error("Missing signed arcade next-stage loader");
    const state=createStockInitialLoading({fighters:[mission.p1.fighter,mission.p2.fighter],assists:[mission.p1.assister,mission.p2.assister],
      mapId:mission.map,fighterModel:catalog.fighterModel,mapModel:catalog.mapModel},{now:win.performance.now(),mode:20,panelY:0,barScale:1});
    onLoading({mission,state,boundary:freeze({reason:"opposite-stage-resource-unavailable",id:mission.p2.fighter})});
  }
  function tick(time){
    if(closed)return;
    if(switched){
      if(!lane)return;
      lane.tick();const s=lane.read();if(closed||s.boundary||s.state.phase==="failed"||stageOpened)return;
      if(s.state.phase==="ready-boundary"){
        if(!onStageReady)return;
        if(!transfer){claim=lane.takeReady();if(!claim){onLoading({...s,unavailable:true});return;}
          transfer=createStockLoadingToBattle({...claim,mode:20}).state;last=time;carry=0;}
        else{if(last!==null&&!win.document.hidden)carry+=Math.max(0,time-last);last=time;while(carry>=1000/30&&transfer.phase==="incoming"){
          carry-=1000/30;transfer=advanceStockLoadingToBattleTransition(transfer,{stageCallback:true,stageFps:30}).state;}}
        onLoading({...s,overlay:transfer.overlay});
        if(transfer.buildRequest){stageOpened=onStageReady({...claim,transfer,buildRequest:transfer.buildRequest})===true;
          if(!stageOpened){claim.resources.dispose();onLoading({...s,unavailable:true});}return;}
      }
      raf=win.requestAnimationFrame(tick);return;
    }
    if(last!==null&&!win.document.hidden){
      carry+=Math.max(0,time-last);
      while(carry>=1000/30&&!closed&&!switched){
        carry-=1000/30;
        const s=flow.tick({menuSelect:!modal&&held.size>0});
        if(s.phase==="loading")next();else paint(s);
      }
    }
    last=time;if(!closed)raf=win.requestAnimationFrame(tick);
  }
  const ready=()=>!closed&&!switched&&!modal&&flow.read().phase==="choices";
  const hit=e=>{
    const r=canvas.getBoundingClientRect(),s=flow.read();if(!r.width||!r.height)return null;
    return pack.hitTest((e.clientX-r.left)*800/r.width,(e.clientY-r.top)*600/r.height,s.frame,s.age);
  };
  win.addEventListener("keydown",e=>{
    if(e.isTrusted&&!e.repeat&&!modal&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&isWinnerMenuSelect(e.code)&&!e.target?.closest?.("input,textarea,select,[contenteditable]")){
      held.add(e.code);e.preventDefault();
    }
  },{signal});
  win.addEventListener("keyup",e=>held.delete(e.code),{signal});
  win.addEventListener("blur",()=>{held.clear();hover=down=null;},{signal});
  win.document.addEventListener("visibilitychange",()=>{last=null;carry=0;held.clear();},{signal});
  canvas.addEventListener("pointermove",e=>{
    if(!e.isTrusted||!ready()||e.pointerType==="touch")return;const k=hit(e);
    if(k!==hover){hover=k;if(k)sound(cues[223]);paint();}
  },{signal});
  canvas.addEventListener("pointerdown",e=>{if(e.isTrusted&&ready()){down=hover=hit(e);paint();}},{signal});
  canvas.addEventListener("pointerleave",()=>{down=hover=null;paint();},{signal});
  canvas.addEventListener("pointercancel",()=>{down=hover=null;paint();},{signal});
  canvas.addEventListener("pointerup",()=>{down=null;paint();},{signal});
  canvas.addEventListener("click",e=>{
    if(!e.isTrusted||!ready())return;
    const k=hit(e);if(!k)return;
    if(k==="continue")flow.goNext();
    else if(k==="more")onMore();
    else if(k==="exit"){
      modal=true;held.clear();
      onExitRequest({title:"BACK TITLE?",message:"返回到主菜单？",cancel(){if(!closed){modal=false;held.clear();paint();}},confirm:dispose});
    }
    if(!closed)sound(cues[224]);paint();
  },{signal});
  stopPreviousBgm();sound(pack.sound("win"));paint();
  timer=win.setTimeout(()=>{if(!closed&&!switched&&flow.delayedMusic())sound(pack.sound("winloop"),true);},6500);
  raf=win.requestAnimationFrame(tick);
  return freeze({read,dispose});
}
