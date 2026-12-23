import {isVerifiedOriginalStockPracticePause} from "./original-stock-practice-pause.mjs";
import {isVerifiedOriginalStockPracticeTitleConfirm} from "./original-stock-practice-title-confirm.mjs";
import {isStockPracticePauseState,STOCK_PRACTICE_PAUSE as pause} from "./stock-practice-pause-state.mjs";

const width=800,height=600,panelHeight=300,gap=200;
const promptFont='20px SimHei, "黑体", "Noto Sans CJK SC", sans-serif';
const optionFont='20px KaiTi, "楷体", "Noto Sans CJK SC", sans-serif';
const gold="#fded65";
const clamp=n=>Math.max(0,Math.min(1,n));
const ease=n=>1-(1-clamp(n))**2;
const buttons=Object.freeze([
  Object.freeze({key:"yes",label:"YES",caption:"是",action:"title-yes"}),
  Object.freeze({key:"no",label:"NO",caption:"否",action:"title-no"}),
]);

/** Independent top-level original ConfrimUI. Paint over the paused scene
 * outside GameState's root shake, but inside the host's stage-fit transform. */
export function paintStockPracticeTitleConfirm(ctx,{pausePack,titleConfirmPack,state,touch=false}={}){
  if(!isStockPracticePauseState(state)||state.titleConfirmVisible!==true)return null;
  return paintOriginalBackTitleConfirm(ctx,{pausePack,titleConfirmPack,state,touch});
}

/** Shared top-level GameUI.confrim painter; callers own their separate input and result gates. */
export function paintOriginalBackTitleConfirm(ctx,{pausePack,titleConfirmPack,state,touch=false}={}){
  if(!ctx||!isVerifiedOriginalStockPracticePause(pausePack)||
    !isVerifiedOriginalStockPracticeTitleConfirm(titleConfirmPack)||!state)return null;
  const {titleConfirmFocus:focus,titleConfirmArrowFrame:frame,
    titleConfirmUnderlineAge:underlineAge,titleConfirmTweenProgress:progress}=state;
  if(!buttons[focus]||!Number.isFinite(progress)||!Number.isFinite(underlineAge))return null;
  const arrow=pausePack.arrow[frame-1];
  if(!arrow)return null;
  const {words}=titleConfirmPack,title=words["BACK TITLE"];
  const scale=touch?pause.touchScale:1;
  const panelY=height-450*ease(progress);
  const groupX=(width-(gap+words.NO.width)*scale)/2+30,groupY=panelY+panelHeight-80;
  const bounds=(x,y,w,h)=>({x:groupX+x*scale,y:groupY+y*scale,width:w*scale,height:h*scale});
  const draws=[],rows=[];
  const record=(kind,data)=>draws.push(Object.freeze({kind,...data}));
  ctx.save();
  try{
    ctx.beginPath();ctx.rect(0,0,width,height);ctx.clip();
    ctx.globalCompositeOperation="source-over";
    ctx.fillStyle="#000000";
    ctx.globalAlpha=.3;
    ctx.fillRect(0,0,width,height);
    record("scrim",{x:0,y:0,width,height,alpha:.3,color:"#000000"});
    ctx.globalAlpha=.8;
    ctx.fillRect(0,panelY,width,panelHeight);
    record("panel",{x:0,y:panelY,width,height:panelHeight,alpha:.8,color:"#000000"});
    ctx.globalAlpha=1;
    ctx.imageSmoothingEnabled=true;
    const titleX=(width-title.width)/2,titleY=panelY+18;
    ctx.drawImage(title,titleX,titleY);
    record("heading",{x:titleX,y:titleY,width:title.width,height:title.height,label:"BACK TITLE"});
    // UIUtils.DEFAULT_FONT = 黑体. The field y is computed with an empty
    // BitmapFontText (height zero), before setMsg populates the English title.
    ctx.fillStyle="#ffffff";
    ctx.font=promptFont;
    ctx.textAlign="center";
    ctx.textBaseline="top";
    ctx.direction="ltr";
    const message="返回到主菜单？",messageY=panelY+18+80+2;
    ctx.fillText(message,width/2,messageY);
    record("prompt",{x:width/2,y:messageY,text:message,font:promptFont,align:"center",pixelExact:false});
    ctx.translate(groupX,groupY);
    ctx.scale(scale,scale);
    for(const [index,button] of buttons.entries()){
      const {key,label,caption,action}=button,word=words[label],x=index*gap,selected=index===focus;
      ctx.drawImage(word,x,0);
      const box=bounds(x,0,word.width,word.height);
      const visibleHeight=Math.max(0,Math.min(height,box.y+box.height)-Math.max(0,box.y));
      rows.push(Object.freeze({index,key,label,action,focused:selected,x:box.x,y:Math.min(height,Math.max(0,box.y)),
        width:box.width,height:visibleHeight,visible:visibleHeight>0}));
      record("word",{key,label,...box});
      if(!selected)continue;
      const lineLength=word.width*(.1+.9*ease(underlineAge/pause.underlineWalls));
      ctx.strokeStyle=gold;
      ctx.lineWidth=1;
      ctx.lineCap="round";
      ctx.beginPath();
      ctx.moveTo(x,word.height);
      ctx.lineTo(x+lineLength,word.height);
      ctx.stroke();
      record("underline",{key,...bounds(x,word.height,lineLength,1),color:gold,anchor:"centerline"});
      ctx.fillStyle=gold;
      ctx.font=optionFont;
      ctx.textAlign="right";
      const captionX=x+word.width-2,captionY=word.height+6;
      ctx.fillText(caption,captionX,captionY);
      record("caption",{key,...bounds(captionX,captionY,0,0),text:caption,font:optionFont,align:"right",pixelExact:false});
    }
    const ax=focus*gap-10+arrow.x,ay=15+arrow.y;
    ctx.drawImage(arrow.image,ax,ay);
    record("arrow",{symbol:8,frame,...bounds(ax,ay,arrow.width,arrow.height)});
  }finally{ctx.restore();}
  return Object.freeze({verified:true,scope:"stock-practice-title-confirm",manifest:titleConfirmPack.manifest,
    panelY,scale,groupX,groupY,focus:buttons[focus].key,focusIndex:focus,arrowFrame:frame,
    captionPixelExact:false,rows:Object.freeze(rows),draws:Object.freeze(draws)});
}
