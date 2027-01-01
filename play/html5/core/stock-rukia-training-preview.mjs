import {createRepresentativeMoveListPanel} from "./stock-representative-move-list.mjs";
import {isOriginalRukiaTrainingResource} from "./original-rukia-training-resources.mjs";
import {installStockTrainingDashControls} from "./stock-training-dash-controls.mjs";
import {createStockFighterOpticalAreas} from "./stock-fighter-optical-areas.mjs";
// Source-backed Mode40 handoff for Rukia (Gigai) against the Naruto training target.
// Reuses the two-seat actor timelines, rather than starting the private preview URL.
import * as transferApi from "./stock-training-battle-transfer.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {startRukiaNarutoPracticePreview} from "./stock-rukia-naruto-practice-preview.mjs";
import {createStockPracticeHudPainter} from "./stock-practice-hud-paint.mjs";
import {createStockPracticeHudState,stepStockPracticeHudState} from "./stock-practice-hud-state.mjs";
import {createStockTrainingFightMusic} from "./stock-training-fight-audio.mjs";
import {findOriginalWalkCell} from "./original-walk-pack.mjs";
import {findOriginalLocal2pCell} from "./original-local-2p-pack.mjs";
import {findOriginalJumpCell} from "./original-jump-pack.mjs";
import {isVerifiedOriginalFirstJFx} from "./original-first-j-fx.mjs";
import {findOriginalFirstJCell} from "./original-first-j-pack.mjs";
import {isVerifiedOriginalNarutoJ1Fx} from "./original-naruto-j1-fx.mjs";
import {createBattleCamera} from "./game-camera.mjs";
import {paintStagePlanes} from "./stage-paint.mjs";
import {publishStockEvidenceGeneration} from "./stock-evidence-generations.mjs";

const usable=new Set(["KeyA","KeyD","KeyJ","KeyK","KeyW","KeyS","KeyU","KeyI","KeyL","Numpad1","ArrowDown"]);
const seat=(hp,qi,actionState)=>({hp,hpMax:1000,qi,actionState:actionState??0});
const tintCache=new WeakMap();
function tintCell(image,cell,kind){
 let map=tintCache.get(image);if(!map){map=new Map();tintCache.set(image,map);}
 const key=[kind,cell.sx,cell.sy,cell.sw,cell.sh].join("/");
 let bmp=map.get(key);
 if(!bmp){
  bmp=new OffscreenCanvas(cell.sw,cell.sh);const c=bmp.getContext("2d");c.drawImage(image,cell.sx,cell.sy,cell.sw,cell.sh,0,0,cell.sw,cell.sh);
  const rgba=c.getImageData(0,0,bmp.width,bmp.height);for(let i=0;i<rgba.data.length;i+=4){if(kind==="fire"){rgba.data[i]=rgba.data[i+1]=rgba.data[i+2]=0;}else if(kind==="steel"||kind==="super-steel"){rgba.data[i]+=150;rgba.data[i+1]+=150;if(kind==="steel")rgba.data[i+2]+=150;}else rgba.data[i+2]=255;}c.putImageData(rgba,0,0);map.set(key,bmp);
 }
 return bmp;
}
function drawCell(ctx,actor,image,cell,tint=false){
  ctx.save();
  try{
    ctx.translate(actor.x,actor.y);ctx.scale(actor.facing,1);
    if(tint){const bmp=tintCell(image,cell,tint);ctx.drawImage(bmp,0,0,bmp.width,bmp.height,cell.x,cell.y,cell.width,cell.height);}
    else ctx.drawImage(image,cell.sx,cell.sy,cell.sw,cell.sh,cell.x,cell.y,cell.width,cell.height);
  }finally{ctx.restore();}
}
export function createRukiaTrainingRoute({controls,hudPack,narutoFx,kanFx,pause,getMusicGain,getSfxGain,assistHud=null}){
  const music=createStockTrainingFightMusic({getMusicGain,sharedAudio:pause?.confirm?.audio});
  let active=null,disposed=false;
  function open({canvas,ctx,resources,loadingReceipts,transfer,buildRequest,paintTransition,onBuilt}){
    if(disposed||active||!pause?.confirm||!isVerifiedOriginalFirstJFx(kanFx)||!isVerifiedOriginalNarutoJ1Fx(narutoFx)||
       !transferApi.isStockTrainingBattleBuildRequest(buildRequest)||buildRequest.resources!==resources||
       !["rukia,naruto","rukia_shijie,naruto"].includes(buildRequest.fighters.join(","))||buildRequest.assists.join(",")!=="kon,garra"||buildRequest.mapId!=="xianshi"||
       !ownsStockBattleLoadingReceipts(resources,loadingReceipts)||transfer.overlay.frame!==26)return false;
    const selected=buildRequest.fighters[0],direct=selected==="rukia_shijie";
    if(!isOriginalRukiaTrainingResource(resources.p1.rukia,selected))return false;
    const {burstPack,gigaiAirJ,gigaiAirU,walk,guard,attack,secondJ,finisher,groundU,downJ,upJ,upU,downU,dash,airDash,throwsMedia,wankai,shikai,shikaiWalk,shikaiJump,shikaiHurt,shikaiJ1,stepSounds,bisha,airBisha,superArt,superAudio,superEffects,heavyFloor,heavyAudio,steelAudio,cutIn,jump,hurt,cue,jumpFx,portrait}=resources.p1.rukia;
    const fzPainter=assistHud?.painter;
    // P1 Kon is admitted here; the separate P2 assist is not advertised
    // until its real defender route has been verified.
    const ownerGauge=fzPainter?{drawSeat(ctx,i){if(i===0)fzPainter.drawSeat(ctx,i);},read:()=>fzPainter.read()?.slice(0,1)}:null;
    const hudPainter=createStockPracticeHudPainter(hudPack,portrait,ownerGauge);
    if(!hudPainter)return false;
    let cover=transferApi.completeStockTrainingBattleBuild(transfer,buildRequest).state;
    if(!cover.actionEnabled)return false;
    const {stage,images}=resources.map;
    const layers=resources.map.layers.map(l=>({...l,image:images[l.assetId]}));
    const camera=createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,
      mapBottom:stage.bottom,playerBottom:stage.playerBottom});
    const initial=seat(1000,buildRequest.initialQi,0);
    let hudState=stepStockPracticeHudState(createStockPracticeHudState(),{p1:initial,p2:initial});
    fzPainter?.update({p1:{fzqi:100},p2:{fzqi:100}});
    let hud=null,menu=null,controller=null,menuPaint=null,confirmPaint=null,returned=false,mapMusic=null;
    const toggle=document.querySelector("[data-training-pause-toggle]");
    const superButton=document.createElement("button");superButton.type="button";superButton.dataset.key="KeyI";
    superButton.textContent="必杀";superButton.setAttribute("aria-label","一号地面或空中必杀 I，↓ 加 I 为超必杀");
    controls.querySelector('[data-key="KeyU"]').after(superButton);
    const oldLabel=canvas.getAttribute("aria-label"),buttons=[...controls.querySelectorAll("[data-key]")].map(el=>[el,el.hidden]);
    const dashControls=installStockTrainingDashControls(controls,"p1");
    const downButton=controls.querySelector('[data-key="KeyS"]');
    const downLabel=downButton.getAttribute("aria-label"),downText=downButton.textContent;
    const burstButton=controls.querySelector('[data-key="KeyO"]'),burstLabel=burstButton?.getAttribute("aria-label"),burstText=burstButton?.textContent;
    const training={
      paused:()=>menu?.state.visible===true,
      bind({resetInput,setPaused}){
        controller=pause.create({canvas,toggleButton:toggle,isReady:()=>!disposed&&!document.hidden&&cover.actionEnabled,
          resetCombatInput:resetInput,onPaused(open){
            setPaused(open);controls.toggleAttribute("data-training-paused",open);
            if(toggle){toggle.textContent=open?"继续":"暂停";toggle.setAttribute("aria-label",open?"继续练习":"暂停练习");}
          },unlockAudio(e){pause.confirm.unlockTitleMusic(e);},playCue:pause.confirm.playCue,
          onReturnTitle(){returned=true;music.dispose();pause.confirm.startTitleMusic();}});
      },
      beforeWorld(s,animation){
        cover=transferApi.advanceStockTrainingBattleTransfer(cover,{battleOuter:true}).state;
        menu=controller.tick({animation,nowMs:performance.now(),active:s.freeze===0});
        if(returned){pause.confirm.returnToTitle();return false;}
        if(menu.receipt.blockWorld)return false;
        hudState=stepStockPracticeHudState(hudState,{p1:seat(s.p1Hp,s.p1Qi,s.p1.actionState),p2:seat(s.p2Hp,300,s.p2.actionState)});
        fzPainter?.update({p1:{fzqi:s.p1Fz??100},p2:{fzqi:100}},{animation});
        return true;
      },
    };
    const moveReference=createRepresentativeMoveListPanel(canvas);
    const opticalAreas=createStockFighterOpticalAreas();
    function draw(camera,a,b,cell,image,drawFx,heavy,victimCell,drawBehind,cinematic,assistHidden=false){
      ctx.clearRect(0,0,canvas.width,canvas.height);
      ctx.save();
      try{ctx.translate(heavy?.shakeX??0,heavy?.shakeY??0);
      cinematic?.drawBack(ctx);
      if(assistHidden){ctx.fillStyle="#000";ctx.fillRect(0,0,canvas.width,canvas.height);}
      paintStagePlanes(ctx,{mapVisible:!cinematic&&!assistHidden,layers,camera,mapBottom:stage.bottom,actorAreas:opticalAreas([a,b]),drawActors(world){
        drawBehind?.(world);
        if(cell.visible!==false)drawCell(world,a,image,cell,heavy?.steelTint);
        if(heavy?.p1Overlay){const overlay=heavy.p1Overlay;world.save();try{world.globalCompositeOperation=overlay.operation;drawCell(world,a,overlay.image,overlay.cell);}finally{world.restore();}}
        if(victimCell)drawCell(world,b,victimCell.image,victimCell.cell,heavy?.fireTint?"fire":heavy?.iceTint?"ice":false);
        else if(b.frame===69||(b.frame>=74&&b.frame<=78)){
          const enemy=findOriginalJumpCell(resources.p2.jump,"naruto",b.frame,b.childFrame??0);
          if(!enemy)throw new Error("Missing signed Naruto fall/land frame "+b.frame);
          drawCell(world,b,resources.p2.jump.images.naruto,enemy,heavy?.fireTint?"fire":heavy?.iceTint?"ice":false);
        }
        else{
          const pack=resources.p2;
          const [source,find,pose]=b.pose==="attack"?[pack.reciprocal,findOriginalLocal2pCell,"attack"]:
            b.pose==="hurt"?[pack.basic,findOriginalFirstJCell,"hurt"]:[pack.walk,findOriginalWalkCell,"stand"];
          const enemy=find(source,"naruto",pose,pose==="stand"?1:b.frame);
          if(!enemy)throw new Error("Missing verified Naruto frame: "+b.frame);
          drawCell(world,b,source.images.naruto,enemy,heavy?.fireTint?"fire":heavy?.iceTint?"ice":false);
        }
        drawFx(world);
      }});
      }finally{ctx.restore();}
      hud=hudPainter(ctx,hudState);
      if(heavy?.skillShine){ctx.save();ctx.globalCompositeOperation="darken";ctx.globalAlpha=heavy.skillShine;
        ctx.fillStyle=heavy.skillColor??"#2ab3fb";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.restore();}
      for(const flash of heavy?.catchShines??[]){ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=flash.alpha;
        ctx.fillStyle=flash.color;ctx.fillRect(0,0,canvas.width,canvas.height);ctx.restore();}
      if(heavy?.shine){ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=heavy.shine;
        ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.restore();}
      if(cover.overlay.attached)paintTransition(cover.overlay);
      menuPaint=menu?.state.visible?pause.paint(ctx,{pack:pause.pack,moveListPack:pause.moveListPack,state:menu.state,touch:pause.touch}):null;
      confirmPaint=menu?.state.titleConfirmVisible?pause.confirm.paint(ctx,{pausePack:pause.pack,titleConfirmPack:pause.confirm.pack,state:menu.state,touch:pause.touch}):null;
      controller?.setPaintedRows((confirmPaint??menuPaint)?.rows??[]);
      moveReference.update(menuPaint?.view==="move-list"?(a.actorSymbol===952?"rukia_shijie":selected):null);
    }
    function teardown(){
      moveReference.dispose();dashControls.dispose();controller?.dispose();
      music.dispose();resources.dispose();controls.hidden=true;superButton.remove();
      for(const [button,hidden] of buttons)button.hidden=hidden;
      downButton.setAttribute("aria-label",downLabel);downButton.textContent=downText;
      if(burstButton){burstButton.setAttribute("aria-label",burstLabel);burstButton.textContent=burstText;}
      controls.removeAttribute("data-training-paused");canvas.removeAttribute("data-practice-pause");
      if(toggle)toggle.hidden=true;if(oldLabel)canvas.setAttribute("aria-label",oldLabel);
    }
    const session=startRukiaNarutoPracticePreview({canvas,controls,camera,initialPortrait:direct?portrait:undefined,burstPack,konResources:resources,sharedAudio:pause.confirm.audio,stand:walk,gigaiAirJ,gigaiAirU,guard,guardMedia:resources.p2.guard,attack,secondJ,finisher,groundU,downJ,upJ,upU,downU,dash,airDash,throwsMedia,wankai,shikai,shikaiWalk,shikaiJump,shikaiHurt,shikaiJ1,stepSounds,bisha,airBisha,superArt,superAudio,superEffects,heavyFloor,heavyAudio,steelAudio,cutIn,commonEffects:resources.garra.common,jump,rukiaHurt:hurt,cue,
      effect:narutoFx,kanFx,jumpFx,dispose:teardown,draw,training,getSfxGain});
    active=session;
    for(const [button] of buttons)button.hidden=!usable.has(button.dataset.key)&&!(burstPack&&button.dataset.key==="KeyO");
    if(burstPack&&burstButton){burstButton.textContent="援助";burstButton.setAttribute("aria-label","一号召唤援助或受击爆气 O");}
    downButton.setAttribute("aria-label","一号向下防御，可配合普攻或技能");downButton.textContent="↓防";
    if(toggle){toggle.hidden=false;canvas.dataset.practicePause="training";}
    canvas.setAttribute("aria-label",direct?"露琪亚始解与鸣人：练习":"露琪亚义骸与鸣人：练习");
    onBuilt();mapMusic=music.startMap(resources.bgm[2])?"city":null;
    const generation=publishStockEvidenceGeneration(window,"bvnStockTrainingFightEvidence",()=>Object.freeze({
      generation,scope:direct?"signed-mode40-rukia-shijie-naruto":"signed-mode40-rukia-naruto",mode:40,combatAdmission:!returned,returnedToTitle:returned,
      phase:returned?"returned":cover.phase,transfer:{sourceFrame:26,actionEnabled:true},actors:buildRequest.fighters,
      mapMusic,hud,rows:session.read().rows,pause:{open:menu?.state.visible??false,focus:menu?.state.focus??null,paint:menuPaint,
        titleConfirm:{open:menu?.state.titleConfirmVisible??false,focus:menu?.state.titleConfirmFocus??null,tweenProgress:menu?.state.titleConfirmTweenProgress??null,paint:confirmPaint}},
    }));
    return true;
  }
  // hudPack, narutoFx, kanFx and pause are borrowed from the default preparation owner.
  return Object.freeze({open,unlock:music.unlock,dispose(){if(disposed)return;disposed=true;active?.dispose();music.dispose();}});
}
