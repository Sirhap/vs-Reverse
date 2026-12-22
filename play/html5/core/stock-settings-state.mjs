// SettingState / SetBtnGroup / SetBtn / ConfigVO, BVN 3.3.
// The key submenu requires its optional original media; COM LEVEL/LIFE/TIME/SOUND/BGM/APPLY are operational. Other rows retain
// authored text and values but must not imply their gameplay/key-set effects exist.
import {stockLifeRates} from "./stock-fighter-life.mjs";
const options=(...entries)=>Object.freeze(entries.map(([label,cn,value])=>Object.freeze({label,cn,value})));
const volumes=options(...[0,10,30,50,70,100].map(n=>[`${n}%`,`${n}%`,n/100]));
const row=(label,cn,key,choices)=>Object.freeze({label,cn,key,options:choices,supported:
  label==="APPLY"||key==="quality"||key==="fighterHP"||key==="AI_level"||key==="fightTime"||key==="soundVolume"||key==="bgmVolume"});
export const stockSettingsRows=Object.freeze([
  row("P1 KEY SET","玩家1 按键设置"),
  row("P2 KEY SET","玩家2 按键设置"),
  row("COM LEVEL","电脑等级","AI_level",options(["VERY EASY","非常简单",1],["EASY","简单",2],
    ["NORMAL","正常",3],["HARD","困难",4],["VERY HARD","非常困难",5],["HELL","地狱",6])),
  row("OPERATE MODE","按键操作模式","keyInputMode",options(["NORMAL","正常模式",0],["CLASSIC","经典模式",1])),
  row("LIFE","生命值","fighterHP",options(...stockLifeRates.map(n=>[`${n*100}%`,`${n*100}%`,n]))),
  row("TIME","对战时间","fightTime",options(["30s","30秒",30],["60s","60秒",60],["90s","90秒",90],["∞","无限制",-1])),
  row("SOUND","游戏音效","soundVolume",volumes),
  row("BGM","背景音乐","bgmVolume",volumes),
  row("QUALITY","画质等级","quality",options(["LOW","低","low"],["MEDIUM","中","medium"],["HIGH","高","high"],["BEST","最高","best"])),
  row("APPLY","应用"),
]);
export const stockSettingsDefaults=Object.freeze({
  AI_level:1,keyInputMode:1,fighterHP:1,fightTime:60,soundVolume:.7,bgmVolume:.7,quality:"medium",
});
const actions=["up","down","left","right","confirm"];
const emit=(events,event)=>events.push(Object.freeze(event));
export function createStockSettings({values={},latch={},keySettings=false}={}){
  const config={...stockSettingsDefaults};
  for(const {key,options} of stockSettingsRows)
    if(options?.some(o=>o.value===values[key]))config[key]=values[key];
  return {phase:"settings",index:0,keySettings,values:Object.freeze(config),applied:null,
    latch:Object.fromEntries(actions.map(action=>[action,latch[action]===true])),
    events:Object.freeze([{type:"settings-focus",index:0,via:"entry",soundId:223}])};
}
function focus(state,index,events,via){
  if(index===state.index)return;
  state.index=index;
  emit(events,{type:"settings-focus",index,via,soundId:223});
}
function adjust(state,index,delta,events,via){
  const {options,key,supported}=stockSettingsRows[index];
  if(!options)return;
  if(!supported){emit(events,{type:"settings-unsupported",index,key,via});return;}
  const old=options.findIndex(o=>o.value===state.values[key]);
  const value=options[(old+delta+options.length)%options.length].value;
  state.values=Object.freeze({...state.values,[key]:value});
  emit(events,{type:"settings-value",index,key,value,via});
  emit(events,{type:"settings-option-sound",index,via,soundId:223});
}
function confirm(state,index,events,via){
  const item=stockSettingsRows[index];
  if(item.label==="APPLY"){
    state.phase="applied";
    state.applied=Object.freeze({soundVolume:state.values.soundVolume,bgmVolume:state.values.bgmVolume,AI_level:state.values.AI_level,fighterHP:state.values.fighterHP,fightTime:state.values.fightTime,quality:state.values.quality});
    emit(events,{type:"settings-apply",index,via,values:state.applied});
  }else if(index<2&&state.keySettings){
    emit(events,{type:"settings-keys",index,seat:index+1,via});
  }else if(!item.options){
    emit(events,{type:"settings-unsupported",index,via});
  }
  emit(events,{type:"settings-confirm",index,via,soundId:224});
}
export function updateStockSettings(previous,{animation=false,inputs={},pointer}={}){
  const state={...previous,latch:{...previous.latch}},events=[];
  const {kind,index,target}=pointer??{};
  if(state.phase==="settings"&&Number.isInteger(index)&&stockSettingsRows[index]){
    if(kind==="mouse")focus(state,index,events,kind);
    if(kind==="click"){
      if(!stockSettingsRows[index].options)confirm(state,index,events,kind);
      else if(target==="prevArrow"||target==="nextArrow")adjust(state,index,target==="prevArrow"?-1:1,events,kind);
    }
    if(kind==="touch"){
      if(index!==state.index)focus(state,index,events,kind);
      else if(stockSettingsRows[index].options)adjust(state,index,1,events,kind);
      else confirm(state,index,events,kind);
    }
  }
  if(state.phase==="settings"&&animation){
    // Source captures the selected SetBtn before polling direction/confirm.
    const selected=state.index;
    for(const action of actions){
      const held=Boolean(inputs[action]),edge=held&&!state.latch[action];
      state.latch[action]=held;
      if(!edge)continue;
      const count=stockSettingsRows.length;
      if(action==="up"||action==="down"){
        focus(state,(state.index+(action==="up"?-1:1)+count)%count,events,"keyboard");
      }else if(action==="left"||action==="right"){
        adjust(state,selected,action==="left"?-1:1,events,"keyboard");
      }else confirm(state,selected,events,"keyboard");
    }
  }
  return {...state,events:Object.freeze(events)};
}
