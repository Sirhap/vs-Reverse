// Verified F2 shape art; no display or combat authority for other Sakura states.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-sakura-base/",import.meta.url);
export const STOCK_SAKURA_BASE_PIN="f78e0859a7fd166658e3673510ad1be29ec46f194e8351d1ab8a58ab24264614";
const imagePin="d4de873a0f1c01ffce0a92ee76b5b824564269880832f257a20817a471c48296";
export async function loadOriginalStockSakuraBase({signal}={}){
  let bitmap=null;
  try{
    const read=async(name,mime,limit,pin)=>{
      const bytes=await readWinnerAssetBytes(new URL(name,base),mime,limit,{signal});
      if(await winnerDigest(bytes)!==pin)throw Error("Sakura resource mismatch");
      return bytes;
    };
    const raw=await read("manifest.json","application/json",60000,STOCK_SAKURA_BASE_PIN);
    const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw));
    if(m.schema!=="bvn33-sakura-base/v1"||m.actor!==629||m.frames!==1156||m.cells.length!==56||
      m.image.file!=="sakura.png"||m.image.sha256!==imagePin)throw Error("Sakura layout");
    const data=await read(m.image.file,"image/png",120000,imagePin);
    bitmap=await createImageBitmap(new Blob([data],{type:"image/png"}));
    if(bitmap.width!==m.image.width||bitmap.height!==m.image.height)throw Error("Sakura atlas");
    const cells=new Map(m.cells.map(row=>[row.frame+":"+row.child,row]));
    const cell=(frame,child)=>Number.isInteger(frame)&&Number.isInteger(child)?cells.get(frame+":"+child):null;
    return Object.freeze({
      draw(ctx,{frame,child=0,x,y,facing=1}){
        const row=cell(frame,child);
        if(!bitmap||!row||!Number.isFinite(x)||!Number.isFinite(y)||![1,-1].includes(facing))return false;
        ctx.save();try{ctx.translate(x,y);ctx.scale(facing,1);ctx.drawImage(bitmap,...row.src,...row.dest);}
        finally{ctx.restore();}return true;
      },
      body({frame,child=0,x,y,facing=1}){
        if(!bitmap||!cell(frame,child)||!Number.isFinite(x)||!Number.isFinite(y)||![1,-1].includes(facing))return null;
        const [left,top,width,height]=m.body.rect;
        return Object.freeze({x:x+(facing===1?left:-left-width),y:y+top,width,height});
      },
      dispose(){bitmap?.close();bitmap=null;},
    });
  }catch{bitmap?.close();return null;}
}
