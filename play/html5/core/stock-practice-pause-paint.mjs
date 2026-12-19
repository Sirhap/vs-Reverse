import {isVerifiedOriginalStockPracticePause} from "./original-stock-practice-pause.mjs";
import {isVerifiedOriginalStockPracticeMoveList} from "./original-stock-practice-move-list.mjs";
import {isStockPracticePauseState,STOCK_PRACTICE_PAUSE as layout} from "./stock-practice-pause-state.mjs";

const keys=Object.freeze(["game-title","move-list","continue"]);
const font='20px KaiTi, "楷体", "Noto Sans CJK SC", sans-serif';
const color="#fded65";

const tween=age=>.1+.9*(1-(1-age/layout.underlineWalls)**2);

function paintUnderlineAndCaption(ctx,record,rect,{key,cn,x,y,width,height,age}){
  const lineY=y+height,length=width*tween(age);
  ctx.strokeStyle=color;
  ctx.lineCap="round";
  ctx.lineWidth=1;
  ctx.beginPath();
  ctx.moveTo(x,lineY);
  ctx.lineTo(x+length,lineY);
  ctx.stroke();
  record("underline",{key,...rect(x,lineY,length,1),anchor:"centerline",color});
  // Flash's 楷体 was a non-embedded TextField device font. Match its
  // right/top registration and 2px gutter, but not exact glyph pixels.
  ctx.fillStyle=color;
  ctx.font=font;
  ctx.textAlign="right";
  ctx.textBaseline="top";
  ctx.direction="ltr";
  ctx.fillText(cn,x+width-2,lineY+6);
  record("caption",{key,text:cn,...rect(x+width-2,lineY+6,0,0),align:"right",font,pixelExact:false,color});
}

/**
 * Paint in logical stage coordinates after the world/HUD. The host owns the
 * stage fit; the pause reducer owns the independent arrow and underline time.
 * The returned coordinates describe the same logical stage for overlay input.
 */
export function paintStockPracticePause(ctx,{pack,moveListPack,state,touch=false}={}){
  if(!ctx||!isVerifiedOriginalStockPracticePause(pack)||!isStockPracticePauseState(state)||!state.visible)return null;
  const {focus,arrowFrame,underlineAge}=state;
  const scale=touch?layout.touchScale:1;
  const arrow=pack.arrow[arrowFrame-1];
  const listVerified=isVerifiedOriginalStockPracticeMoveList(moveListPack);
  const moveList=state.moveListVisible===true;
  if(moveList&&!listVerified)return null;
  const draws=[],boxes=[];
  const rect=(x,y,width,height)=>({x:x*scale,y:y*scale,width:width*scale,height:height*scale});
  const record=(kind,data)=>draws.push(Object.freeze({kind,...data}));
  ctx.save();
  try{
    ctx.globalCompositeOperation="source-over";
    ctx.globalAlpha=layout.alpha;
    ctx.fillStyle="#000000";
    ctx.fillRect(0,0,layout.width,layout.height);
    record("scrim",{x:0,y:0,width:layout.width,height:layout.height,color:"#000000",alpha:layout.alpha});
    ctx.globalAlpha=1;
    ctx.save();
    try{
      ctx.scale(scale,scale);
      ctx.imageSmoothingEnabled=true;
      for(const row of layout.rows){
        const {id:index,label,cn,x,y}=row,key=keys[index],word=pack.words[label],focused=index===focus;
        const box=rect(x,y,word.width,word.height);
        ctx.drawImage(word,x,y);
        record("word",{key,label,...box});
        boxes.push(Object.freeze({key,index,label,action:index===layout.defaultFocus?"continue":index===1&&listVerified?"move-list":"preview-only",focused,...box}));
        if(!focused)continue;
        paintUnderlineAndCaption(ctx,record,rect,{key,cn,x,y,width:word.width,height:word.height,age:underlineAge});
      }
      // SetBtnGroup adds the animated arrow after all SetBtn children.
      const row=layout.rows[focus],arrowX=row.x-10+arrow.x,arrowY=row.y+15+arrow.y;
      ctx.drawImage(arrow.image,arrowX,arrowY);
      record("arrow",{symbol:8,frame:arrow.frame,...rect(arrowX,arrowY,arrow.width,arrow.height)});
    }finally{ctx.restore();}
    if(moveList){
      const x=250,y=layout.height-130,key="back",label="BACK",cn="返回";
      const translated=(lx,ly,width,height)=>({x:x+lx*scale,y:y+ly*scale,width:width*scale,height:height*scale});
      const back=moveListPack.back, listArrow=pack.arrow[state.moveListArrowFrame-1];
      ctx.imageSmoothingEnabled=false;
      ctx.drawImage(moveListPack.image,0,0,layout.width,layout.height);
      record("move-list-bitmap",{symbol:2219,x:0,y:0,width:layout.width,height:layout.height,
        srcWidth:moveListPack.image.width,srcHeight:moveListPack.image.height,manifest:moveListPack.manifest});
      ctx.save();
      try{
        ctx.translate(x,y);
        ctx.scale(scale,scale);
        ctx.imageSmoothingEnabled=true;
        const bx=100,by=50,box=translated(bx,by,back.width,back.height);
        ctx.drawImage(back,bx,by);
        record("word",{key,label,...box});
        boxes.splice(0,boxes.length,Object.freeze({key,index:0,label,action:"move-list-back",focused:true,enabled:state.moveListReady,...box}));
        paintUnderlineAndCaption(ctx,record,translated,{key,cn,x:bx,y:by,width:back.width,height:back.height,
          age:state.moveListUnderlineAge});
        const ax=bx-10+listArrow.x,ay=by+15+listArrow.y;
        ctx.drawImage(listArrow.image,ax,ay);
        record("arrow",{key,symbol:8,frame:listArrow.frame,...translated(ax,ay,listArrow.width,listArrow.height)});
      }finally{ctx.restore();}
    }
  }finally{ctx.restore();}
  return Object.freeze({verified:true,scope:moveList?"stock-practice-pause-move-list":"stock-practice-pause-continue",manifest:pack.manifest,scale,
    view:moveList?"move-list":"pause",...(moveList?{moveListManifest:moveListPack.manifest,moveListReady:state.moveListReady}:{}),
    focus:moveList?"back":keys[focus],focusIndex:moveList?0:focus,
    arrowFrame:moveList?state.moveListArrowFrame:arrowFrame,underlineAge:moveList?state.moveListUnderlineAge:underlineAge,
    captionPixelExact:false,
    rows:Object.freeze(boxes),draws:Object.freeze(draws)});
}
