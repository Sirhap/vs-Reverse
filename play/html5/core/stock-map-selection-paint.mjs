import {isVerifiedOriginalCharacterSelect} from "./original-character-select.mjs";
import {isVerifiedOriginalMapSelectChrome} from "./original-map-select-chrome.mjs";
import {isVerifiedOriginalMapSelectionContents} from "./original-map-selection-contents.mjs";
import {stockMapSelectEntrance} from "./stock-map-select-state.mjs";

const rect=(x,y,width,height)=>Object.freeze({x,y,width,height});
function drawAnimated(ctx,chrome,id,frame,x,y){
  const bank=chrome.manifest.layout.animatedFrames[id];
  const [sx,sy,w,h]=bank.frames[frame];
  ctx.drawImage(chrome.images[bank.assetId],sx,sy,w,h,x,y,w,h);
}

export function drawStockMapSelection(ctx,{selectionChrome,chrome,contents,snapshot,elapsed}){
  if(!isVerifiedOriginalCharacterSelect(selectionChrome)||!isVerifiedOriginalMapSelectChrome(chrome)||
    !isVerifiedOriginalMapSelectionContents(contents)||!Number.isFinite(elapsed))return null;
  const record=contents.maps[snapshot.index];
  if(!record||record.id!==snapshot.mapId)return null;
  const {layers,timelines,animatedFrames}=chrome.manifest.layout;
  if(!animatedFrames)return null;
  const f=Math.max(0,Math.floor(elapsed*timelines.fps/1000));
  const b=f%timelines.backgroundAlpha256.length;
  const a=f%timelines.arrowDXTwips.length;
  const dx=timelines.arrowDXTwips[a]/20;
  const scale=stockMapSelectEntrance(elapsed), zones={};
  let thumbnail=null;
  ctx.save();
  try{
    ctx.globalCompositeOperation="source-over";ctx.globalAlpha=1;ctx.imageSmoothingEnabled=false;
    for(const base of selectionChrome.manifest.layout.baseOrder)ctx.drawImage(selectionChrome.images[base.assetId],base.x,base.y);
    if(scale>0){
      ctx.translate(400,300);ctx.scale(scale,scale);ctx.translate(-400,-300);
      for(const {assetId,role,x,y,scaleX=1,width,height} of layers){
        const image=chrome.images[assetId];
        if(role==="thumbnail"||role==="preview"){
          ctx.drawImage(contents.images[record.id],x,y,width,height);
          thumbnail=rect(x,y,width,height);
        }else if(assetId==="map-arrow"){
          const px=x+dx*scaleX;
          ctx.save();
          try{ctx.translate(x,y);ctx.scale(scaleX,1);drawAnimated(ctx,chrome,assetId,a,0,0);}
          finally{ctx.restore();}
          zones[scaleX<0?"left":"right"]=rect(scaleX<0?px-image.width:px,y,image.width,image.height);
        }else if(assetId==="map-background"){
          drawAnimated(ctx,chrome,assetId,b,x,y);
        }else if(assetId==="map-frame"){
          drawAnimated(ctx,chrome,assetId,a,x,y);
          zones.center=rect(x,y,image.width,image.height);
        }else if(assetId==="map-label"){
          ctx.drawImage(image,x,y);
          ctx.font='14px SimHei, "黑体", "Noto Sans CJK SC", sans-serif';
          ctx.textAlign="center";ctx.textBaseline="top";ctx.fillStyle="#fff";
          ctx.shadowColor="#000";ctx.shadowBlur=3;
          ctx.fillText(record.name,x+image.width/2,y+1);
        }
      }
    }
  }finally{ctx.restore();}
  return Object.freeze({verified:true,mapId:record.id,thumbnail,scale,
    frames:Object.freeze({background:b+1,arrow:a+1,frame:a+1}),hitZones:Object.freeze(zones)});
}

export function hitTestStockMapSelection(paint,x,y){
  if(paint?.verified!==true||paint.scale!==1)return null;
  for(const key of ["center","left","right"]){
    const r=paint.hitZones[key];
    if(r&&x>=r.x&&x<r.x+r.width&&y>=r.y&&y<r.y+r.height)return key;
  }
  return null;
}
