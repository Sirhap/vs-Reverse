import {isVerifiedOriginalCharacterSelect} from "./original-character-select.mjs";
import {isVerifiedOriginalSelectionContents} from "./original-selection-contents.mjs";
import {isVerifiedOriginalAssistSelectionContents} from "./original-assist-selection-contents.mjs";
import {isVerifiedOriginalLoadingChrome} from "./original-loading-chrome.mjs";
import {isVerifiedOriginalLoadingSelectionPanels} from "./original-loading-selection-panels.mjs";
import {isVerifiedOriginalLoadingMotion} from "./original-loading-motion.mjs";
import {drawOriginalSelectedPortraitPanel} from "./stock-character-select-paint.mjs";
import {drawStockLoadingStatusText} from "./stock-loading-status-text.mjs";

export function drawStockLoadingEntrance(ctx,{selectionChrome,contents,assistContents,chrome,panels,motion=null,state,sourceFrame=1,showStatus=false,elapsed,teamOrder=null,now=0}){
  if(!isVerifiedOriginalCharacterSelect(selectionChrome)||!isVerifiedOriginalSelectionContents(contents)||
    !isVerifiedOriginalAssistSelectionContents(assistContents)||!isVerifiedOriginalLoadingChrome(chrome)||
    !isVerifiedOriginalLoadingSelectionPanels(panels)||!Number.isFinite(elapsed))return null;
  const animated=motion!==null;
  if(animated&&(!isVerifiedOriginalLoadingMotion(motion)||!Number.isInteger(sourceFrame)||sourceFrame<1||sourceFrame>30))return null;
  const {layout}=chrome.manifest;
  const {bar,background,selectGroup}=layout;
  const {order}=panels.manifest.layout;
  const panelY=state.panelY??selectGroup.y;
  // SelectIndexUIGroup uses 100 px spacing per original team member.
  // Numbered ordering and arrows are not yet admitted in Mode12.
  const rows=state.mode===12?order.flatMap(row=>row.role==="fighter"?
    (teamOrder?.groups[row.seat-1].items??state.fighters[row.seat-1].map(id=>({id}))).map((item,index)=>({...row,index,id:item.id,y:row.y+(teamOrder?teamOrder.itemY(item,now):100*index)})):[row]):order;
  const positions=rows.map(row=>{
    const source=row.role==="fighter"?contents:assistContents;
    const id=row.role==="fighter"&&state.mode===12?row.id:(row.role==="fighter"?state.fighters:state.assists)[row.seat-1];
    const slot=source.grid.slots.find(entry=>entry.id===id&&!entry.random&&entry.panel);
    return {...row,source,slot,id,x:selectGroup.x+row.x,y:panelY+row.y};
  });
  if(positions.some(row=>!row.slot))return null;
  function art(layer,x=layer.x,y=layer.y){ctx.drawImage(chrome.images[layer.assetId],x,y);}
  function motionArt(key,layer){
    if(!animated){art(layer);return;}
    const atlas=motion.manifest.layout[key];
    const [sx,sy,w,h]=atlas.frames[sourceFrame-1];
    ctx.drawImage(motion.images[atlas.assetId],sx,sy,w,h,layer.x,layer.y,w,h);
  }
  ctx.save();
  try{
    ctx.clearRect(0,0,800,600);
    ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";ctx.imageSmoothingEnabled=false;
    motionArt("background",background);
    ctx.save();
    try{
      ctx.translate(selectGroup.x,panelY);
      art(bar.track);
      const fill=chrome.images[bar.fill.assetId];
      const scale=state.barScale??bar.fill.initialScaleX;
      if(scale>0)ctx.drawImage(fill,bar.fill.x,bar.fill.y,fill.width*scale,fill.height);
      motionArt("decoration",bar.decoration);
      if(showStatus)drawStockLoadingStatusText(ctx,bar.text,state.message);
    }finally{ctx.restore();}
    for(const row of positions){
      drawOriginalSelectedPortraitPanel(ctx,selectionChrome,row.source,selectionChrome.manifest.layout.seats[row.seat],row.slot,0,row);
      if(row.badge)ctx.drawImage(panels.badge,row.x+row.badge.x,row.y+row.badge.y);
    }
  }finally{ctx.restore();}
  return Object.freeze({verified:true,animated,backgroundFrame:animated?sourceFrame:background.frame,
    decorationFrame:animated?sourceFrame:bar.decoration.frame,
    completed:state.completed,panels:Object.freeze(positions.map(({id,seat,role,x,y})=>Object.freeze({id,seat,role,x,y})))});
}
