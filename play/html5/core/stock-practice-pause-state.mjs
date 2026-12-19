// Original PauseDialog / SetBtnGroup input for the scoped practice proof.
// GAME TITLE requires an explicitly opted-in signed confirmation flow.
export const STOCK_PRACTICE_PAUSE=Object.freeze({
  alpha:.5,width:800,height:600,touchScale:1.1,defaultFocus:2,
  arrowFirst:1,arrowLast:14,focusSoundId:223,confirmSoundId:224,underlineWalls:18,
  moveList:Object.freeze({row:1,backLabel:"BACK",backCN:"返回",x:250,y:470,buttonX:100,buttonY:50,reopenMs:100}),
  titleConfirm:Object.freeze({row:0,defaultFocus:1,message:"BACK TITLE?",cn:"返回到主菜单？",
    scrimAlpha:.3,panelAlpha:.8,panelHeight:300,panelFromY:600,panelToY:150,slideMs:200,
    headingY:18,cnY:98,groupY:220,groupNudgeX:30,buttonGap:200,
    options:Object.freeze([Object.freeze({id:0,label:"YES",cn:"是"}),Object.freeze({id:1,label:"NO",cn:"否"})])}),
  rows:Object.freeze([
    Object.freeze({id:0,label:"GAME TITLE",cn:"返回标题",x:100,y:50}),
    Object.freeze({id:1,label:"MOVE LIST",cn:"出招表",x:100,y:125}),
    Object.freeze({id:2,label:"CONTINUE",cn:"继续游戏",x:100,y:200}),
  ]),
});
const p=STOCK_PRACTICE_PAUSE,owners=new WeakSet();
const evt=(type,props={})=>Object.freeze({type,...props});
const own=s=>{const v=Object.freeze(s);owners.add(v);return v;};
export const isStockPracticePauseState=value=>owners.has(value);
export function createStockPracticePauseState({allowReturnTitle=false}={}){
  return own({tick:0,constructed:false,visible:false,focus:p.defaultFocus,arrowFrame:p.arrowFirst,
    nowMs:0,moveListConstructed:false,moveListVisible:false,moveListArrowFrame:p.arrowFirst,
    moveListUnderlineAge:p.underlineWalls,moveListReady:false,moveListReadyAt:null,
    titleConfirmVisible:false,titleConfirmFocus:p.titleConfirm.defaultFocus,titleConfirmArrowFrame:p.arrowFirst,
    titleConfirmUnderlineAge:p.underlineWalls,titleConfirmOpenedAt:null,titleConfirmTweenProgress:0,
    returnedToTitle:false,allowReturnTitle:allowReturnTitle===true,
    underlineAge:p.underlineWalls,backHeld:false,upHeld:false,downHeld:false,leftHeld:false,rightHeld:false,selectHeld:false});
}

/** One outer callback. animation is the independent original 30 Hz arrow
 * pulse; it is not tied to the game world's physics/animation gates. */
export function stepStockPracticePauseState(prior,input={},{
  active=true,animation=false,nowMs=prior?.nowMs+1000/60,
}={}){
  if(!owners.has(prior))throw new TypeError("Expected owned native practice pause menu");
  if(!Number.isFinite(nowMs)||nowMs<prior.nowMs)throw new TypeError("Expected a monotonic menu clock");
  const app={...prior,tick:prior.tick+1,nowMs,backHeld:input.back===true};
  const events=[];
  let opened=false,resumeVia=null,returnTitle=false;
  if(prior.constructed){
    if(animation)app.arrowFrame=prior.arrowFrame===p.arrowLast?p.arrowFirst:prior.arrowFrame+1;
    app.underlineAge=Math.min(p.underlineWalls,prior.underlineAge+1);
  }
  if(prior.moveListConstructed){
    if(animation)app.moveListArrowFrame=prior.moveListArrowFrame===p.arrowLast?p.arrowFirst:prior.moveListArrowFrame+1;
    app.moveListUnderlineAge=Math.min(p.underlineWalls,prior.moveListUnderlineAge+1);
  }
  if(prior.moveListVisible&&nowMs+1e-7>=prior.moveListReadyAt)app.moveListReady=true;
  if(prior.titleConfirmVisible){
    if(animation)app.titleConfirmArrowFrame=prior.titleConfirmArrowFrame===p.arrowLast?p.arrowFirst:prior.titleConfirmArrowFrame+1;
    app.titleConfirmUnderlineAge=Math.min(p.underlineWalls,prior.titleConfirmUnderlineAge+1);
    app.titleConfirmTweenProgress=Math.min(1,(nowMs-prior.titleConfirmOpenedAt)/p.titleConfirm.slideMs);
  }
  function selectFocus(row,force=false){
    const next=(row+p.rows.length)%p.rows.length;
    if(!force&&app.focus===next)return;
    app.focus=next;app.underlineAge=0;
    events.push(evt("focus",{row:next,soundId:p.focusSoundId}));
  }
  function close(via){
    app.visible=false;resumeVia=via;
    // Native Escape hides the parent only. The private lab explicitly
    // closes its nested submenu as well so it cannot steal focus on reopen.
    app.moveListVisible=false;app.moveListReady=false;app.moveListReadyAt=null;
    // PauseDialog.hide() explicitly calls GameUI.closeConfrim().
    hideTitleConfirm();
    events.push(evt("resume",{via,...(via==="continue"?{soundId:p.confirmSoundId}:{})}));
  }
  function showMoveList(){
    if(app.focus!==p.moveList.row){
      app.focus=p.moveList.row;app.underlineAge=0;
    }
    const fresh=!app.moveListConstructed;
    app.moveListConstructed=true;app.moveListVisible=true;
    // The constructor defaults to enabled, then show() schedules an
    // idempotent delayed enable. The cached group was disabled by hide().
    app.moveListReady=fresh;
    app.moveListReadyAt=nowMs+(fresh?0:p.moveList.reopenMs);
    if(fresh){
      app.moveListUnderlineAge=0;
      events.push(evt("move-list-focus",{row:0,soundId:p.focusSoundId}));
    }
    events.push(evt("move-list-open",{row:p.moveList.row,fresh,soundId:p.confirmSoundId}));
  }
  function hideMoveList(){
    app.moveListVisible=false;app.moveListReady=false;app.moveListReadyAt=null;
    events.push(evt("move-list-back",{row:p.moveList.row,soundId:p.confirmSoundId}));
  }
  function showTitleConfirm(){
    if(app.focus!==p.titleConfirm.row){
      app.focus=p.titleConfirm.row;app.underlineAge=0;
    }
    app.titleConfirmVisible=true;app.titleConfirmFocus=p.titleConfirm.defaultFocus;
    app.titleConfirmArrowFrame=p.arrowFirst;app.titleConfirmUnderlineAge=0;
    app.titleConfirmOpenedAt=nowMs;app.titleConfirmTweenProgress=0;
    events.push(evt("title-confirm-focus",{row:p.titleConfirm.defaultFocus,soundId:p.focusSoundId}),
      evt("title-confirm-open",{row:p.titleConfirm.row,soundId:p.confirmSoundId}));
  }
  function hideTitleConfirm(){
    app.titleConfirmVisible=false;app.titleConfirmOpenedAt=null;app.titleConfirmTweenProgress=0;
  }
  function focusTitleConfirm(row){
    const next=(row+2)%2;
    if(next===app.titleConfirmFocus)return;
    app.titleConfirmFocus=next;app.titleConfirmUnderlineAge=0;
    events.push(evt("title-confirm-focus",{row:next,soundId:p.focusSoundId}));
  }
  function chooseTitleConfirm(row){
    hideTitleConfirm();
    if(row===0){
      app.visible=false;app.returnedToTitle=true;returnTitle=true;
      events.push(evt("return-title",{row,soundId:p.confirmSoundId}));
    }else events.push(evt("title-confirm-no",{row,soundId:p.confirmSoundId}));
  }
  function choose(row){
    if(row===p.defaultFocus)close("continue");
    else if(row===p.moveList.row)showMoveList();
    else if(row===p.titleConfirm.row&&app.allowReturnTitle)showTitleConfirm();
    else events.push(evt("preview-only",{row}));
  }
  const back=app.backHeld&&!prior.backHeld;
  if(prior.returnedToTitle){
    // Terminal owner: the host may be loading its title resources. No
    // subsequent menu input can create a second return authorization.
  }else if(back&&prior.visible){
    close("escape");
  }else if(back&&!prior.visible&&active){
    opened=true;app.visible=true;app.constructed=true;
    events.push(evt("open",{row:p.defaultFocus}));
    selectFocus(p.defaultFocus,!prior.constructed);
  }else if(prior.visible){
    const pointer=input.pointer, old=prior.focus;
    app.upHeld=input.up===true;app.downHeld=input.down===true;app.selectHeld=input.select===true;
    app.leftHeld=input.left===true;app.rightHeld=input.right===true;
    const select=app.selectHeld&&!prior.selectHeld;
    if(prior.titleConfirmVisible){
      const oldChoice=prior.titleConfirmFocus;
      if(app.leftHeld&&!prior.leftHeld)focusTitleConfirm(app.titleConfirmFocus-1);
      if(app.rightHeld&&!prior.rightHeld)focusTitleConfirm(app.titleConfirmFocus+1);
      if(select)chooseTitleConfirm(oldChoice);
      if(app.titleConfirmVisible&&(pointer?.row===0||pointer?.row===1)){
        if(pointer.type==="hover")focusTitleConfirm(pointer.row);
        if(pointer.type==="click")chooseTitleConfirm(pointer.row);
        if(pointer.type==="touch"){
          if(pointer.row===app.titleConfirmFocus)chooseTitleConfirm(pointer.row);
          else focusTitleConfirm(pointer.row);
        }
      }
    }else if(prior.moveListVisible){
      const backPointer=pointer?.row===0&&(pointer.type==="click"||pointer.type==="touch");
      if(app.moveListReady&&(select||backPointer))hideMoveList();
    }else{
      if(app.upHeld&&!prior.upHeld)selectFocus(app.focus-1);
      if(app.downHeld&&!prior.downHeld)selectFocus(app.focus+1);
      if(select)choose(old);
      if(app.visible&&!app.moveListVisible&&!app.titleConfirmVisible&&Number.isInteger(pointer?.row)&&pointer.row>=0&&pointer.row<p.rows.length){
        if(pointer.type==="hover")selectFocus(pointer.row);
        if(pointer.type==="click")choose(pointer.row);
        if(pointer.type==="touch"){
          if(pointer.row===app.focus)choose(pointer.row);
          else selectFocus(pointer.row);
        }
      }
    }
  }
  const state=own(app);
  // Escape belongs to GameCtrl and resumes before the current game's wall.
  // Continue is an independently scheduled menu callback; conservatively
  // keep its selection wall separate from the first private combat wall.
  const receipt=Object.freeze({opened,resumed:resumeVia!==null,resumeVia,returnTitle,
    blockWorld:state.visible||state.returnedToTitle||resumeVia==="continue",events:Object.freeze(events)});
  return Object.freeze({state,receipt});
}
