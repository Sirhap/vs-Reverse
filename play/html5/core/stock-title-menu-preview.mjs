import {loadStockCredits,paintStockCredits} from "./stock-credits.mjs";
import {loadStockPlayerKeys,saveStockPlayerKeys} from "./stock-player-key-config.mjs";
import {createStockKeySettingsPreview} from "./stock-key-settings-preview.mjs";
import {publishStockEvidenceGeneration} from "./stock-evidence-generations.mjs";
import {createStockTitleMenu,readStockTitleMenu,stepStockTitleMenu,STOCK_TITLE_MENU} from "./stock-title-menu.mjs";
import {isVerifiedOriginalStockTitleMenu} from "./original-stock-title-menu.mjs";

import {createStockFirstLaunch,readStockFirstLaunch,stepStockFirstLaunch,STOCK_FIRST_LAUNCH} from "./stock-first-launch.mjs";

import {loadStockQuality,saveStockQuality} from "./stock-effect-quality.mjs";
import {loadStockFighterLife,saveStockFighterLife} from "./stock-fighter-life.mjs";
import {createStockSettings,updateStockSettings} from "./stock-settings-state.mjs";
import {paintStockSettings,stockSettingsScroll} from "./stock-settings-paint.mjs";

import {loadStockCpuLevel,saveStockCpuLevel} from "./stock-cpu-level-pref.mjs";
import {loadStockFightTime,saveStockFightTime} from "./stock-fight-time-pref.mjs";
import {loadStockVolumePrefs,saveStockVolumePrefs} from "./stock-volume-prefs.mjs";

const tapConfirm=new Set(["KeyJ","KeyK","KeyL","KeyU","KeyI","KeyO"]);
const selectorModes=Object.freeze({"team-cpu":12,cpu:22,people:21,training:40,arcade:20});
const bound=(x,min,max)=>Math.max(min,Math.min(max,x));
const back=t=>{if(t>=1)return 1;if(t<=0)return 0;const x=t-1;return 1+x*x*(2.70158*x+1.70158);};
const out=t=>1-(1-bound(t,0,1))**2;

function renderedFrame(v){
  if(v.menuAt!==null){
    const n=Math.floor((v.lastAt-v.menuAt)*30/1000);
    return n<10?["opener",n]:["menu-hold",(n-10)%120];
  }
  const n=Math.floor((v.lastAt-v.builtAt)*30/1000);
  return n<48?["enter",n]:["title-hold",(n-48)%120];
}

export function startStockTitleMenuPreview({canvas,ctx,pack,audio,unlockNext,unlockMode,onMenuNavigation,openCpu,onOpenFailure,touch=false,cold=null,firstRun=true,settingsPack=null,volumePrefs=null,allowArcade=false,allowLocal2P=false,allowTraining=false,allowCpu=true,allowTeam=false,reentrant=false,initialImage=null,initialMusicStarted=false,carriedFinalMusic=null}){
  if(!isVerifiedOriginalStockTitleMenu(pack))throw new TypeError("Original title media required");
  const allowCredits=reentrant&&!!settingsPack;
  let state=createStockTitleMenu({now:performance.now(),touch,allowArcade,allowCredits,allowSettings:!!settingsPack,allowLocal2P,allowTraining,allowCpu,allowTeam}),raf=null,finished=false,events=[],rows=[],pointer=null;
  let drawn=null,readyFrame=null,requested=null,image=null,paintRequestedAt=-1,hoverAt=state.builtAt;
  const lifecycle=new AbortController(),{signal}=lifecycle;
  const held=new Set();
  let boot=cold ? createStockFirstLaunch({now:state.builtAt,firstRun}) : null;
  let logoDrawn=null,button=null, settings=null, settingsRows=[], settingsEvents=[], focusAt, settingsAt, scroll;
  // MenuBtnGroup.build stores (470,100) before the touch-only +50; moveScroll
  // always tweens back toward that saved anchor, not the initial touch offset.
  let menuScroll={from:touch?150:100,to:touch?150:100,at:state.builtAt};
  const menuY=now=>menuScroll.from+(menuScroll.to-menuScroll.from)*out((now-menuScroll.at)/200);
  let phaseSerial=0, opStarted=initialMusicStarted===true, returningMusic=carriedFinalMusic;
  let creditsPack=null,creditPending=null,credits=null,creditButton=null;
  const storage=()=>globalThis.localStorage;
  let keyPack=null,keyRequest=null,keyView=null,keyLoading=false,players=loadStockPlayerKeys(storage),keysDirty=false;
  let config=createStockSettings({values:{...(volumePrefs?.read()??loadStockVolumePrefs(storage)),quality:loadStockQuality(storage),fighterHP:loadStockFighterLife(storage),AI_level:loadStockCpuLevel(storage),fightTime:loadStockFightTime(storage)}}).values;
  audio.setMusicGain?.(config.bgmVolume);audio.setSfxGain?.(config.soundVolume);
  function startOp(){
    if(opStarted)return;
    returningMusic?.finishAtTitle();returningMusic=null;
    opStarted=true;
    if(settingsPack)audio.switchMusic("op");else audio.start();
  }
  function unlock(event) {
    const ready=audio.unlock(event);
    if(returningMusic){
      void ready.then(ok=>{if(ok&&!finished&&(!boot||readStockFirstLaunch(boot).phase==="title"))startOp();});
    }else startOp();
    unlockNext?.();
  }
  function disposeAudio(options){
    returningMusic?.dispose();returningMusic=null;
    if(audio.destroy)audio.destroy(options);else audio.dispose();
  }
  function loadCredits(){
    if(creditsPack)return Promise.resolve(creditsPack);
    if(creditPending)return creditPending;
    const owner=new AbortController(),abort=()=>owner.abort();
    signal.addEventListener("abort",abort,{once:true});const timer=setTimeout(abort,5000);
    creditPending=loadStockCredits(owner.signal).then(p=>{if(finished||owner.signal.aborted){p?.dispose();return null;}return creditsPack=p;})
      .finally(()=>{clearTimeout(timer);signal.removeEventListener("abort",abort);creditPending=null;});
    return creditPending;
  }
  function newTitle(now){
    menuScroll={from:touch?150:100,to:touch?150:100,at:now};
    phaseSerial++;image=null;readyFrame=null;drawn=null;requested=null;paintRequestedAt=-1;rows=[];pointer=null;
    state=createStockTitleMenu({now,touch,allowArcade,allowCredits,allowSettings:!!settingsPack,allowLocal2P,allowTraining,allowCpu,allowTeam});hoverAt=now;
    ctx.fillStyle="#000";ctx.fillRect(0,0,800,600);audio.switchMusic("op");
  }
  function leaveCredits(now){credits=null;creditButton=null;newTitle(now);audio.play(224);}
  async function enterCredits(){
    const media=await loadCredits();if(finished||state.phase!=="credits")return;
    if(!media){
      state=stepStockTitleMenu(state,{now:performance.now(),command:{type:"credits-unavailable"}}).state;
      const status=document.querySelector("#asset-status");if(status){status.textContent="制作组画面未能加载，请重试。";status.hidden=false;}
      return;
    }
    const status=document.querySelector("#asset-status");if(status?.textContent==="制作组画面未能加载，请重试。"){status.textContent="";status.hidden=true;}
    const now=performance.now();credits={at:now,focusAt:now};pointer=null;rows=[];audio.switchMusic("back");audio.play(223);
  }
  const inCreditButton=e=>{const r=creditButton,p=coords(e);return r&&p.x>=r.x&&p.x<r.x+r.width&&p.y>=r.y&&p.y<r.y+r.height;};
  function takeSettings(now){
    settings=createStockSettings({values:config,keySettings:reentrant});
    if(reentrant)void preloadKeys();
    settingsAt=focusAt=now;settingsEvents=[];settingsRows=[];rows=[];pointer=null;
    scroll={from:0,to:0,at:now};
    for(const event of settings.events){settingsEvents.push(event);if(event.soundId)audio.play(event.soundId);}
    audio.switchMusic("back");
  }
  function preloadKeys(){
    if(keyPack)return Promise.resolve(keyPack);
    if(keyRequest)return keyRequest;
    // Original key art is optional: a stalled transfer must never strand OPTION.
    const owner=new AbortController(),abort=()=>owner.abort();
    signal.addEventListener("abort",abort,{once:true});
    const timer=setTimeout(abort,5000);
    keyRequest=import("./original-stock-keyset.mjs").then(m=>m.loadOriginalStockKeyset({signal:owner.signal}))
      .then(b=>{if(finished||owner.signal.aborted)b?.dispose();else keyPack=b;return keyPack;})
      .catch(()=>null).finally(()=>{clearTimeout(timer);signal.removeEventListener("abort",abort);keyRequest=null;});
    return keyRequest;
  }
  async function openKeys(seat){
    if(keyView||keyLoading)return;
    keyLoading=true;
    try{
      const media=await preloadKeys();
      if(!finished&&settings&&media)keyView=createStockKeySettingsPreview({pack:media,outer:settingsPack,players,seat,now:performance.now(),touch,
        play:id=>audio.play(id),apply:next=>{players=next;keysDirty=true;}});
    }finally{keyLoading=false;}
  }
  function settingsStep(now,options) {
    const next=updateStockSettings(settings,options);
    settings=next;
    for(const event of next.events){
      settingsEvents.push(event);
      if(event.type==="settings-keys")void openKeys(event.seat);
      if(event.type==="settings-focus"){
        scroll={from:stockSettingsScroll(scroll,now),to:18*event.index,at:now};focusAt=now;
      }else if(event.type==="settings-value"){
        if(event.key==="soundVolume")audio.setSfxGain(event.value);
        if(event.key==="bgmVolume")audio.setMusicGain(event.value);
      }else if(event.type==="settings-apply"){
        if(keysDirty){saveStockPlayerKeys(storage,players);keysDirty=false;}
        config=next.values;saveStockQuality(storage,config.quality);saveStockFighterLife(storage,config.fighterHP);saveStockCpuLevel(storage,config.AI_level);saveStockFightTime(storage,config.fightTime);
        if(volumePrefs)volumePrefs.apply(event.values);else saveStockVolumePrefs(storage,event.values);
        settings=null;newTitle(now);
      }
      if(event.soundId)audio.play(event.soundId);
    }
  }
  function settingsHit(e){
    const {x,y}=coords(e);
    for(const row of settingsRows){
      for(const kind of ["prevArrow","nextArrow","row"]){
        const r=row.targets[kind];
        if(r&&x>=r.x&&x<r.x+r.width&&y>=r.y&&y<r.y+r.height)return {index:row.index,target:kind};
      }
    }
    return null;
  }
  const settingsKeys={KeyW:"up",KeyS:"down",KeyA:"left",KeyD:"right"};
  const screen=()=>boot?.phase==="logo"||boot?.phase==="notice"?boot.phase:state.phase;
  const coords=e=>{
    const r=canvas.getBoundingClientRect();
    return {x:(e.clientX-r.left)*800/r.width,y:(e.clientY-r.top)*600/r.height};
  };
  const isButton=e=>{
    if(!button)return false;
    const {x,y}=coords(e);
    return x>=button.x&&x<button.x+button.width&&y>=button.y&&y<button.y+button.height;
  };
  function tickBoot(now,command=null){
    if(!boot)return;
    const r=stepStockFirstLaunch(boot,{now:Math.max(now,boot.lastAt),command});boot=r.state;
    for(const event of r.events){
      events.push(event);
      if(event.type==="title-built"){
        state=createStockTitleMenu({now:event.at,touch,allowArcade,allowCredits,allowSettings:!!settingsPack,allowLocal2P,allowTraining,allowCpu,allowTeam});
        if(returningMusic)void audio.unlock().then(ok=>{if(ok&&!finished)startOp();});
      }
      if(event.soundId)audio.play(event.soundId);
      if(event.type==="notice-closed")button=null;
    }
  }
  function paintNotice(now){
    const {panelY:y,shownAt}=readStockFirstLaunch(boot);
    ctx.save();
    try {
      ctx.fillStyle="rgba(0,0,0,.3)";ctx.fillRect(0,0,800,600);
      ctx.fillStyle="rgba(0,0,0,.8)";ctx.fillRect(0,y,800,400);
      ctx.drawImage(cold.heading,328,y+18);
      ctx.font='20px SimHei, "黑体", "Noto Sans CJK SC", sans-serif';
      ctx.textAlign="center";ctx.textBaseline="top";ctx.fillStyle="#fff";
      STOCK_FIRST_LAUNCH.notice.forEach((line,i)=>ctx.fillText(line,400,y+142+i*30));
      const scale=touch?1.1:1, x=430-cold.groupWidth*scale/2, top=y+320;
      ctx.translate(x,top);ctx.scale(scale,scale);
      ctx.drawImage(cold.ok,0,0);
      const arrow=cold.arrow?.[Math.floor((now-shownAt)*30/1000)%14];
      if(arrow)ctx.drawImage(arrow.image,arrow.x-10,arrow.y+15);
      ctx.fillStyle="#fded65";
      ctx.fillRect(0,44,60*(.1+.9*out((now-shownAt)/300)),1);
      ctx.font='20px KaiTi, "楷体", "Noto Sans CJK SC", sans-serif';ctx.textAlign="right";
      const caption="知道了",captionY=48;
      ctx.fillText(caption,60,captionY);
      // The OK bitmap and its translated caption are one confirmation target.
      const left=Math.min(0,60-ctx.measureText(caption).width);
      button=Object.freeze({x:x+left*scale,y:top,width:(60-left)*scale,height:(captionY+20)*scale});
    }finally{ctx.restore();}
  }
  const obtain=()=>{
    const [stage,i]=renderedFrame(readStockTitleMenu(state));
    const key=stage+"-"+i+".png";
    if(key===requested)return;
    requested=key;
    const requestedAt=state.lastAt, serial=phaseSerial;
    const keep=new Set([key,drawn?.key].filter(Boolean));
    const periods={"enter":49,"opener":11,"title-hold":120,"menu-hold":120};
    for(let n=1;n<=5;n++){
      const nextAt=i+n;
      const isCycle=stage.endsWith("hold");
      if(nextAt>=periods[stage]&&!isCycle)break;
      const ix=nextAt%periods[stage];keep.add(stage+"-"+ix+".png");void pack.request(stage,ix);
    }
    void pack.request(stage,i).then(b=>{
      // A signed frame decoded one world late can still be painted while its
      // own phase is live. Never let a stale earlier phase overwrite it.
      if(!finished&&serial===phaseSerial&&b&&stage===renderedFrame(readStockTitleMenu(state))[0]&&requestedAt>=paintRequestedAt){
        paintRequestedAt=requestedAt;image=b;readyFrame={key,stage,index:i};pack.keep(keep);
      }
    });
  };
  function commit(s,commands,gesture=null){
    const res=stepStockTitleMenu(state,{now:s,command:commands});state=res.state;
    for(const event of res.events){
      events.push(event);
      if(event.type==="menu-focus"||event.type==="menu-section"||event.type==="menu-confirm")onMenuNavigation?.();
      if(event.type==="menu-focus"){
        hoverAt=s;
        if(allowCredits){const mainIndex=state.section==="team"?0:state.section==="single"?1:event.index;
          menuScroll={from:menuY(s),to:100+(490/7-80)*mainIndex,at:s};}
      }
      if(event.soundId)audio.play(event.soundId);
      if(event.type==="menu-confirm"&&event.id==="credits")void loadCredits();
      if(event.type==="open-credits")void enterCredits();
      if(event.type==="open-settings")takeSettings(s);
      if(gesture?.isTrusted&&event.type==="menu-confirm"&&selectorModes[event.id])
        unlockMode?.(selectorModes[event.id]);
      if(event.type==="open-character-select"||event.type==="open-arcade-tutorial"){
        let error=null;
        try{
          openCpu({requestedMode:event.mode,onBuiltBeforeAudio(){
            if(finished)return;
            canvas.dataset.offlinePanelScene="game";
            finished=true;cancelAnimationFrame(raf);lifecycle.abort();
            if(event.mode!==20)disposeAudio({preserveCues:true});
            pack.dispose();cold?.dispose();settingsPack?.dispose();keyPack?.dispose();creditsPack?.dispose();
          }});
        }catch(e){
          if(finished)throw e;
          error=e;
        }
        if(!finished){
          state=stepStockTitleMenu(state,{now:s,command:{type:"selector-open-failed"}}).state;
          onOpenFailure?.({requestedMode:event.mode,error});
        }
      }
    }
  }
  function render(now){
    if(finished)return;
    tickBoot(now);
    if(boot?.phase==="logo"){
      logoDrawn=readStockFirstLaunch(boot).logoFrame;
      ctx.drawImage(cold.logo[logoDrawn-2],0,0);
      raf=requestAnimationFrame(render);
      return;
    }
    commit(Math.max(now,state.lastAt),null);
    if(finished)return;
    if(state.phase==="credits"){
      if(credits)creditButton=paintStockCredits(ctx,{pack:creditsPack,arrows:settingsPack.arrow,now,...credits,touch});
      raf=requestAnimationFrame(render);return;
    }
    if(settings){
      if(keyView?.ended(now))keyView=null;
      const off=keyView?.offsets(now);
      settingsRows=paintStockSettings(ctx,{pack:settingsPack,state:settings,touch,now,builtAt:settingsAt,focusAt,scroll,
        buttonsY:off?.outerY??0,man:keyPack?c=>keyPack.paintMan(c,off?.man??Math.min(15,1+Math.floor(Math.max(0,now-settingsAt)*.03))):null});
      keyView?.paint(ctx,now);
      raf=requestAnimationFrame(render);return;
    }
    obtain();
    if(image){ctx.drawImage(image,0,0);drawn=readyFrame;}
    const v=readStockTitleMenu(state);
    ctx.save();
    try{
      ctx.font='18px SimHei, "黑体", sans-serif';ctx.textBaseline="bottom";ctx.textAlign="right";ctx.fillStyle="black";
      ctx.fillText("V3.3-REV",785,590);
      rows=[];
      if(boot?.phase==="notice"){paintNotice(now);return;}
      if(v.menuAt===null)return;
      const active=STOCK_TITLE_MENU[v.section];
      const list=STOCK_TITLE_MENU.main.flatMap((row,i)=>[[...row,"main",i],...(row[0]===v.section&&v.section!=="main"?
        STOCK_TITLE_MENU[v.section].map((child,c)=>[...child,v.section,c]):[])]);
      const scale=touch?1.3:1, baseY=touch?150:100, focusedMain=v.section==="team"?0:v.section==="single"?1:(v.focus??0);
      const groupY=allowCredits?menuY(now):baseY+(490/7-80)*focusedMain;
      let y=0;
      for(const [[key,label,section,index],flat] of list.map((r,i)=>[r,i])){
        const child=section!=="main",focused=section===v.section&&index===v.focus;
        const rise=(now-(child?v.sectionAt:v.menuAt)-.04*index*1000)/200;
        const sx=.01+.99*back(bound(rise,0,1));
        const x=470-flat*40*scale, top=groupY+y*scale;
        ctx.save();
        ctx.translate(x,top);ctx.scale(scale*sx,scale);
        if(v.phase==="confirm"&&focused){
          const t=bound((now-v.confirmAt)/1000,0,1);
          ctx.globalAlpha=bound(1-2*2**(-10*t)*Math.cos(t*2*Math.PI/.3),0,1);
        }
        if(focused){
          const asset=child?"submenu-glow":"menu-glow",glow=pack.buttons[asset],o=pack.buttonLayout[asset];
          const w=(child ? .9 : 1)*(.01+.99*out((now-hoverAt)/200));
          ctx.save();ctx.scale(w,child ? .75 : 1);ctx.drawImage(glow,o.x,o.y);ctx.restore();
        }
        ctx.fillStyle="#fff";ctx.font='28px SimHei, "黑体", "Noto Sans CJK SC", sans-serif';ctx.textAlign="center";ctx.textBaseline="top";
        ctx.fillText(label,0,10);
        const w=Math.max(120,ctx.measureText(label).width+16)*scale;
        ctx.restore();
        rows.push(Object.freeze({key,label,section,index,focused,x:x-w/2,y:top+2,width:w,height:(child?55:75)*scale}));
        y+=child?60:80;
      }
    }finally{ctx.restore();raf=requestAnimationFrame(render);}
  }
  function acquire(command,gesture){
    if(finished)return;
    const now=performance.now();
    // Start OP and prepare the signed downstream owners only from a trusted
    // gesture, without a synthetic start click or an extra selector gate.
    if(gesture)unlock(gesture);
    commit(now,command,gesture);
  }
  const at=e=>{
    const {x,y}=coords(e);
    return rows.find(s=>x>=s.x&&x<s.x+s.width&&y>=s.y&&y<s.y+s.height)??null;
  };
  window.addEventListener("keydown",e=>{
    if(!e.isTrusted||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.repeat||held.has(e.code)){
      // SetCtrlBtnUI listens to actual repeated stage KEY_DOWN events while capturing.
      // Do not leak the held confirmation that opened SET ALL into its first slot.
      if(e.repeat&&held.has(e.code)&&keyView?.repeats(e.code))keyView.key(e,null,performance.now());
      return;
    }
    held.add(e.code);
    if(screen()==="logo")return;
    if(screen()==="notice"){
      if(tapConfirm.has(e.code)){e.preventDefault();unlock(e);tickBoot(performance.now(),{type:"notice-key",code:e.code});}
      return;
    }
    if(state.phase==="credits"){
      if(credits&&tapConfirm.has(e.code)){e.preventDefault();leaveCredits(performance.now());}
      else if(credits&&["KeyW","KeyS"].includes(e.code)){e.preventDefault();credits.focusAt=performance.now();audio.play(223);}
      return;
    }
    if(settings){
      const action=settingsKeys[e.code]??(tapConfirm.has(e.code)?"confirm":null);
      if(keyView){keyView.key(e,action,performance.now());return;}
      if(keyLoading)return;
      if(action){
        e.preventDefault();
        settingsStep(performance.now(),{animation:true,inputs:{[action]:true}});
        if(settings)settings=updateStockSettings(settings,{animation:true});
      }
      return;
    }
    if(state.phase==="title"){acquire({type:"open"},e);return;}
    const type=e.code==="KeyW"?"up":e.code==="KeyS"?"down":tapConfirm.has(e.code)?"confirm":e.code==="Escape"?"back":null;
    if(type){e.preventDefault();acquire({type},e);}
  },{signal});
  window.addEventListener("keyup",e=>held.delete(e.code),{signal});
  const resetMenuInput=()=>{pointer=null;held.clear();};
  window.addEventListener("orientationchange",resetMenuInput,{signal});
  window.addEventListener("blur",resetMenuInput,{signal});
  document.addEventListener("visibilitychange",()=>{if(document.hidden)resetMenuInput();},{signal});
  canvas.addEventListener("pointerdown",e=>{if(e.isTrusted)pointer={id:e.pointerId,row:at(e),screen:screen(),creditBack:credits&&inCreditButton(e),button:isButton(e),keyView,keyRow:keyView?.hit(coords(e)),settings:settings&&settingsHit(e)};},{signal});
  for(const type of ["pointercancel","lostpointercapture"])canvas.addEventListener(type,()=>{pointer=null;},{signal});
  canvas.addEventListener("pointerup",e=>{
    if(!e.isTrusted||pointer?.id!==e.pointerId)return;
    const before=pointer;pointer=null;
    if(before.screen!==screen()||screen()==="logo")return;
    if(screen()==="notice"){
      if(before.button&&isButton(e)){unlock(e);tickBoot(performance.now(),{type:"notice-button"});}
      return;
    }
    if(state.phase==="credits"){
      if(credits&&before.creditBack&&inCreditButton(e))leaveCredits(performance.now());return;
    }
    if(settings){
      if(keyView||keyLoading||before.keyView){
        if(keyView&&before.keyView===keyView&&keyView.hit(coords(e))===before.keyRow)keyView.pointer(e.pointerType==="touch"?"touch":"click",coords(e),performance.now());return;
      }
      const match=settingsHit(e);
      if(match&&match.index===before.settings?.index&&match.target===before.settings?.target)
        settingsStep(performance.now(),{pointer:{...match,kind:e.pointerType==="touch"?"touch":"click"}});
      return;
    }
    if(state.phase==="title"){acquire({type:"open"},e);return;}
    const row=at(e);
    if(!row||row.key!==before.row?.key)return;
    // Like MenuBtnGroup.toogleChildren, tapping the open parent closes it.
    if(e.pointerType==="touch"&&state.section!=="main"&&row.key===state.section){
      acquire({type:"back"},e);return;
    }
    if(row.section!==state.section)return;
    acquire({type:e.pointerType==="touch"?"tap":"click",index:row.index},e);
  },{signal});
  canvas.addEventListener("pointermove",e=>{
    if(!e.isTrusted||e.pointerType==="touch")return;
    if(settings){
      if(keyView||keyLoading){keyView?.pointer("mouse",coords(e),performance.now());return;}
      const match=settingsHit(e);
      if(match)settingsStep(performance.now(),{pointer:{...match,kind:"mouse"}});
      return;
    }
    if(!readStockTitleMenu(state).menuInput)return;
    const row=at(e);
    if(row?.section===state.section)acquire({type:"focus",index:row.index},false);
  },{signal});
  window.addEventListener("pagehide",e=>{
    if(e.persisted)return;
    finished=true;cancelAnimationFrame(raf);lifecycle.abort();disposeAudio();pack.dispose();cold?.dispose();settingsPack?.dispose();keyPack?.dispose();creditsPack?.dispose();
  },{signal});
  canvas.dataset.titleMode=touch?"touch":"desktop";
  canvas.dataset.offlinePanelScene="title";
  if(initialImage&&reentrant&&!cold){
    image=initialImage;readyFrame=drawn=Object.freeze({key:"enter-0.png",stage:"enter",index:0});
    ctx.drawImage(initialImage,0,0);
  }
  let generation=1;
  const readTitle=()=>Object.freeze({
    ...(reentrant?{generation}:{}),
    scope:allowTraining?(cold?"cold-original-title-mode40":"acknowledged-original-title-mode40"):cold?"cold-original-title-mode22":"acknowledged-original-title-mode22",
    boot:boot?Object.freeze({...readStockFirstLaunch(boot),logoDrawn,button}):null,...readStockTitleMenu(state),drawn:drawn?Object.freeze({...drawn}):null,
    credits:credits?Object.freeze({back:creditButton&&Object.freeze({...creditButton})}):null,
    settings:settings?Object.freeze({focus:settings.index,rows:settingsRows,keys:keyView?.read()??null,
      values:Object.freeze({AI_level:settings.values.AI_level,sound:settings.values.soundVolume,bgm:settings.values.bgmVolume,fightTime:settings.values.fightTime,quality:settings.values.quality}),
      events:Object.freeze(settingsEvents.slice()),audio:Object.freeze({owner:"back",music:settings.values.bgmVolume,sfx:settings.values.soundVolume})}):null,
    rows:Object.freeze(rows.slice()),events:Object.freeze(events.slice()),
  });
  if(reentrant)generation=publishStockEvidenceGeneration(window,"bvnStockTitleEvidence",readTitle);
  else Object.defineProperty(window,"bvnStockTitleEvidence",{configurable:false,get:readTitle});
  raf=requestAnimationFrame(render);
}
