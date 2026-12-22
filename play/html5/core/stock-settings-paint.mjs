import {stockSettingsRows} from "./stock-settings-state.mjs";

const between=(n,a,b)=>Math.min(b,Math.max(a,n));
const easeOut=n=>1-(1-between(n,0,1))**2;
const name=row=>({soundVolume:"sound",bgmVolume:"bgm"}[row.key]??row.key??row.label.toLowerCase().replaceAll(" ","-"));
const clipBox=(out,kind,x,y,width,height,limitX=800,limitY=600)=>{
  const x1=between(x,0,limitX),x2=between(x+width,0,limitX);
  const y1=between(y,0,limitY),y2=between(y+height,0,limitY);
  if(x2>x1&&y2>y1)out[kind]=Object.freeze({x:x1,y:y1,width:x2-x1,height:y2-y1});
};

export function stockSettingsScroll({from,to,at},now){
  return from+(to-from)*easeOut((now-at)/200);
}

export function paintStockSettings(ctx,{pack,state,touch,now,builtAt,focusAt,scroll,man=null,buttonsY=0}){
  const scale=touch?1.1:1, yShift=stockSettingsScroll(scroll,now), rows=[];
  ctx.drawImage(pack.background.image,pack.background.x,pack.background.y);
  man?.(ctx);
  ctx.save();
  try{
    ctx.translate(0,buttonsY);ctx.scale(scale,scale);
    ctx.beginPath();ctx.rect(0,0,800,600);ctx.clip();
    ctx.translate(100,-yShift);
    for(const [index,row] of stockSettingsRows.entries()){
      const y=30+70*index, chosen=index===state.index;
      const label=pack.words[row.label], option=row.options?.find(o=>o.value===state.values[row.key]);
      const optionWord=option&&pack.words[option.label];
      ctx.drawImage(label,0,y);
      let right=label.width;
      const targets={};
      if(optionWord){
        const prev=label.width+50, word=prev+10, next=word+optionWord.width+10;
        const a=pack.chevron;
        ctx.drawImage(a.image,prev+a.x,y+17+a.y);
        ctx.drawImage(optionWord,word,y);
        ctx.save();ctx.translate(next,y+17);ctx.scale(-1,1);ctx.drawImage(a.image,a.x,a.y);ctx.restore();
        right=next-a.x;
        clipBox(targets,"prevArrow",(100+prev+a.x)*scale,(y+17+a.y-yShift)*scale,a.image.width*scale,a.image.height*scale);
        clipBox(targets,"nextArrow",(100+next-a.x-a.image.width)*scale,(y+17+a.y-yShift)*scale,a.image.width*scale,a.image.height*scale);
      }
      if(chosen){
        const a=pack.arrow[Math.floor((now-builtAt)*30/1000)%pack.arrow.length];
        ctx.drawImage(a.image,-10+a.x,y+15+a.y);
        ctx.fillStyle="#fded65";ctx.fillRect(0,y+44,right*(.1+.9*easeOut((now-focusAt)/300)),1);
        ctx.font='20px KaiTi, "楷体", "Noto Sans CJK SC", sans-serif';
        ctx.textAlign="right";ctx.textBaseline="top";ctx.fillText(row.cn,right,y+48);
      }
      clipBox(targets,"row",100*scale,(y-yShift)*scale,right*scale,44*scale);
      rows.push(Object.freeze({key:name(row),index,label:row.label,focused:chosen,
        ...(targets.row??{x:0,y:0,width:0,height:0}),targets:Object.freeze(targets)}));
    }
  }finally{ctx.restore();}
  return Object.freeze(rows);
}
