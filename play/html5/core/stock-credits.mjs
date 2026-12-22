// Canonical web GameInterfaceManager.getCreadits appends the final two rows.
// These are device-font TextField strings, not artwork baked into the cover.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
export const stockCreditLines=Object.freeze([
  "设计、美术、研发、特效、人物制作：剑jian",
  "人物制作：剑jian、数字化流天、L、V.临界幻想、Azrael，影、赤炎",
  "辅助人物制作：小海、主流","图片资源整理：剑jian、数字化流天、社长星",
  "测试及策划：剑jian、数字化流天","特殊贡献：灰原·银",
  "游戏出品：5dplay","发布支持：GreenHD",
]);
const media=[
  ["stock-credits/cover.png",362951,"efa0821b7e4fefc5ddd2959409579fb4a67e1a12b41419ec42d593f3db9c00e0",804,604],
  ["stock-practice-move-list/back.png",8192,"8dd660e7b7cbd0d5387a38632f371594cb70a04eb4a18d9890cb7cc532ba497b",103,44],
];
export async function loadStockCredits(signal){
  const opened=[];
  try{
    for(const [name,max,pin,w,h] of media){
      const src=await readWinnerAssetBytes(new URL("../assets/"+name,import.meta.url),"image/png",max,{signal});
      if(await winnerDigest(src)!==pin)throw Error("Credits image hash");
      const image=await createImageBitmap(new Blob([src],{type:"image/png"}));opened.push(image);
      if(image.width!==w||image.height!==h)throw Error("Credits image bounds");
    }
    signal?.throwIfAborted();
    return {cover:opened[0],back:opened[1],dispose:()=>opened.splice(0).forEach(i=>i.close())};
  }catch{opened.forEach(i=>i.close());return null;}
}
export function paintStockCredits(ctx,{pack,arrows,now,at,focusAt,touch}){
  // The linked bitmap lives in loading.swf #229/#105. Common_UI reads
  // that definition through the same ApplicationDomain, at x/y=0.
  ctx.save();
  try{
    ctx.beginPath();ctx.rect(0,0,800,600);ctx.clip();
    ctx.clearRect(0,0,800,600);ctx.drawImage(pack.cover,0,0);
    ctx.font='20px "Microsoft YaHei","微软雅黑","Noto Sans CJK SC",sans-serif';ctx.textAlign="left";ctx.textBaseline="top";ctx.fillStyle="#ffff00";
    const metrics=ctx.measureText("国"),line=(metrics.fontBoundingBoxAscent+metrics.fontBoundingBoxDescent||24)+15;
    stockCreditLines.forEach((text,i)=>ctx.fillText(text,52,32+i*line));
    const scale=touch?1.1:1;ctx.translate(0,450);ctx.scale(scale,scale);
    ctx.drawImage(pack.back,100,50);
    const frame=Math.floor(Math.max(0,now-at)*.03)%arrows.length,a=arrows[frame];ctx.drawImage(a.image,90+a.x,65+a.y);
    ctx.fillStyle="#fded65";const t=Math.min(1,Math.max(0,now-focusAt)/300);
    ctx.fillRect(100,94,103*(.1+.9*(1-(1-t)**2)),1);
    ctx.textAlign="right";ctx.font='20px KaiTi,"楷体","Noto Sans CJK SC",sans-serif';ctx.fillText("返回",201,100);
    return {x:100*scale,y:450+50*scale,width:103*scale,height:70*scale,arrowFrame:frame+1};
  }finally{ctx.restore();}
}
