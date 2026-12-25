// BVN 3.3 original acknowledged MenuState / MenuBtnGroup timeline.
// This is not cold Logo/UPDATE or a host for the other menu leaves.
const freeze=Object.freeze;
export const STOCK_TITLE_MENU=freeze({
  main:freeze([["team","小队模式"],["single","单人模式"],["option","游戏设置"],["training","练习模式"],
    ["rank","排行榜"],["credits","制作组"],["more","更多游戏"]].map(row=>freeze(row))),
  team:freeze([["team-arcade","闯关模式"],["team-people","2P对战"],["team-cpu","对战电脑"]].map(row=>freeze(row))),
  single:freeze([["arcade","闯关模式"],["people","2P对战"],["cpu","对战电脑"]].map(row=>freeze(row))),
  titleGate:500,menuGate:400,confirmDelay:1000,
});
const reply=(state,events=[])=>freeze({state:freeze(state),events:freeze(events.map(freeze))});
const elapsed=(now,start)=>now-start;
const modulo=(n,k)=>(n+k)%k;

export function createStockTitleMenu({now=0,touch=false,allowArcade=false,allowCredits=false,allowSettings=false,allowLocal2P=false,allowTraining=false,allowCpu=true,allowTeam=false}={}){
  if(!Number.isFinite(now))throw new TypeError("Title clock required");
  return freeze({phase:"title",builtAt:now,lastAt:now,menuAt:null,sectionAt:null,confirmAt:null,confirmTarget:null,section:"main",
    focus:touch?null:0,touch:touch===true,allowArcade:allowArcade===true,allowCredits:allowCredits===true,allowSettings:allowSettings===true,allowLocal2P:allowLocal2P===true,
    allowTraining:allowTraining===true,allowCpu:allowCpu!==false,allowTeam:allowTeam===true});
}

export function readStockTitleMenu(s){
  const opening=s.menuAt!==null;
  return freeze({...s,rootFrame:opening?Math.min(75,65+Math.floor(elapsed(s.lastAt,s.menuAt)*30/1000)):
    Math.min(50,2+Math.floor(elapsed(s.lastAt,s.builtAt)*30/1000)),
  titleInput:s.phase==="title"&&elapsed(s.lastAt,s.builtAt)>=STOCK_TITLE_MENU.titleGate,
  menuInput:s.phase==="ready"});
}

export function stepStockTitleMenu(previous,{now,command=null}={}){
  if(!Number.isFinite(now)||now<previous.lastAt)throw new RangeError("Title clock must advance");
  const s={...previous,lastAt:now},events=[];
  const emit=(type,values={})=>events.push({type,...values});
  if(s.phase==="confirm"){
    if(elapsed(now,s.confirmAt)>=STOCK_TITLE_MENU.confirmDelay){
      if(s.confirmTarget==="credits"){
        s.phase="credits";emit("open-credits");
      }else if(s.confirmTarget==="option"){
        s.phase="settings";emit("open-settings");
      }else{
        s.phase="selector";if(s.confirmTarget==="arcade")emit("open-arcade-tutorial",{mode:20});
        else emit("open-character-select",{mode:s.confirmTarget==="team-cpu"?12:s.confirmTarget==="training"?40:s.confirmTarget==="people"?21:22});
      }
    }
    return reply(s,events);
  }
  if(s.phase==="selector"){
    if(command?.type==="selector-open-failed"){
      s.phase="ready";s.confirmAt=null;s.confirmTarget=null;
    }
    return reply(s,events);
  }
  if(s.phase==="credits"){
    if(command?.type==="credits-unavailable"){s.phase="ready";s.confirmAt=null;s.confirmTarget=null;}
    return reply(s,events);
  }
  if(s.phase==="settings")return reply(s,events);
  if(s.phase==="title"){
    if(elapsed(now,s.builtAt)>=STOCK_TITLE_MENU.titleGate&&command?.type==="open"){
      s.phase="menu-opening";s.menuAt=now;
      emit("menu-open",{soundId:2214});
      if(!s.touch)emit("menu-focus",{soundId:223,section:"main",index:0});
    }
    return reply(s,events);
  }
  if(s.phase==="menu-opening"){
    if(elapsed(now,s.menuAt)<STOCK_TITLE_MENU.menuGate)return reply(s);
    s.phase="ready";emit("menu-ready");
  }
  if(!command)return reply(s,events);
  const available=STOCK_TITLE_MENU[s.section];
  const focus=i=>{s.focus=i;emit("menu-focus",{soundId:223,section:s.section,index:i});};
  const select=()=>{
    const id=available[s.focus]?.[0];
    if(id==="single"||(id==="team"&&s.allowTeam)){
      s.section=id;s.sectionAt=now;emit("menu-section",{section:id});focus(0);
    }else if((s.section==="team"&&id==="team-cpu"&&s.allowTeam)||(s.section==="single"&&((id==="arcade"&&s.allowArcade)||(id==="cpu"&&s.allowCpu)||(id==="people"&&s.allowLocal2P)))||
      (s.section==="main"&&((id==="option"&&s.allowSettings)||(id==="credits"&&s.allowCredits)||(id==="training"&&s.allowTraining)))){
      s.phase="confirm";s.confirmAt=now;s.confirmTarget=id;emit("menu-confirm",{soundId:224,id});
    }else if(id)emit("scope-boundary",{id});
  };
  if(command.type==="back"){
    if(s.section!=="main"){s.focus=s.section==="team"?0:1;s.section="main";emit("menu-section",{section:"main"});}
  }else if(command.type==="up"||command.type==="down"){
    const dir=command.type==="up"?-1:1;
    focus(s.focus===null?(dir<0?available.length-1:0):modulo(s.focus+dir,available.length));
  }else if(command.type==="confirm")select();
  else if(["focus","tap","click"].includes(command.type)&&Number.isInteger(command.index)&&available[command.index]){
    const same=command.index===s.focus;
    if(command.type==="focus"){if(!same)focus(command.index);}
    else if(command.type==="click"||same||available[command.index][0]==="single"||(s.allowTeam&&available[command.index][0]==="team")){
      if(!same)focus(command.index);
      select();
    }else focus(command.index);
  }
  return reply(s,events);
}
