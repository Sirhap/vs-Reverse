// Original boot timing: common_ui #26 -> MenuState -> optional AlertUI.
const frozen = Object.freeze;
export const STOCK_FIRST_LAUNCH = frozen({
  logoFirst: 2, logoLast: 65, logoComplete: 66, framesPerSecond: 30,
  panelDuration: 200, panelStartY: 600, panelEndY: 100,
  confirmKeys: frozen(["KeyJ", "KeyK", "KeyL", "KeyU", "KeyI", "KeyO"]),
  notice: frozen([
    "3.3更新：",
    "增加人物：碎蜂、一护·半虚（原虚化一护改为4段）、卡卡西·神威",
    "重制人物：佩恩, 部分人物增加钢身招式",
    "增加辅助人物：朽木·白哉",
    "重制辅助人物：夜一, 部分辅助增加BUFF效果",
    "增加音量设置功能，增加一护的虚化变身（S+WJ）",
    "修复许多已知BUG",
  ]),
});
const logoMs = (STOCK_FIRST_LAUNCH.logoComplete-STOCK_FIRST_LAUNCH.logoFirst)*1000/STOCK_FIRST_LAUNCH.framesPerSecond;
export function createStockFirstLaunch({now=0, firstRun=true, quality="medium", keyInputMode=1, aiLevel=1}={}) {
  if (!Number.isFinite(now)) throw new TypeError("Boot clock required");
  return frozen({phase:"logo", startedAt:now, lastAt:now, titleAt:null, shownAt:null, firstRun:firstRun===true,
    noticeEnabled:quality==="medium"&&keyInputMode===1&&aiLevel===1});
}
export function readStockFirstLaunch(s) {
  const p=STOCK_FIRST_LAUNCH;
  const t=s.phase==="notice"?Math.min(1,(s.lastAt-s.shownAt)/p.panelDuration):null;
  return frozen({...s, logoFrame:s.phase==="logo"?Math.min(p.logoLast,p.logoFirst+Math.floor((s.lastAt-s.startedAt)*p.framesPerSecond/1000)):null,
    panelY:t===null?null:p.panelEndY+(p.panelStartY-p.panelEndY)*(1-t)**2});
}
export function stepStockFirstLaunch(previous,{now, command=null}={}) {
  if (!Number.isFinite(now)||now<previous.lastAt) throw new RangeError("Boot clock must advance");
  const s={...previous,lastAt:now}, events=[];
  const emit=(event)=>events.push(frozen(event));
  if (s.phase==="logo"&&now-s.startedAt>=logoMs) {
    s.titleAt=s.startedAt+logoMs;
    emit({type:"logo-complete",frame:66,at:s.titleAt});
    emit({type:"title-built",frame:2,at:s.titleAt});
    if(s.firstRun&&s.noticeEnabled) {
      s.phase="notice";s.shownAt=s.titleAt;s.firstRun=false;
      emit({type:"notice-shown",soundId:223,at:s.shownAt});
    } else s.phase="title";
    // Input sampled in the logo must not carry over to the next scene.
  } else if (s.phase==="notice"&&(command?.type==="notice-button"||
      (command?.type==="notice-key"&&STOCK_FIRST_LAUNCH.confirmKeys.includes(command.code)))) {
    s.phase="title";
    emit({type:"notice-closed",soundId:224,at:now});
  }
  return frozen({state:frozen(s),events:frozen(events)});
}
