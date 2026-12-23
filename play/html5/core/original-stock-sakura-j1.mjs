import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-sakura-j1/",import.meta.url);
export const STOCK_SAKURA_J1_PIN="15992e10bec49194f0dc9411ea441293ea62a4d863a6da2484287d0773e062e7";
export async function loadOriginalStockSakuraJ1({signal}={}){
  let image=null;
  try{
    const read=async(file,mime,pin,limit)=>{
      const bytes=await readWinnerAssetBytes(new URL(file,base),mime,limit,{signal});
      if(await winnerDigest(bytes)!==pin)throw Error("Sakura J1 asset mismatch");
      return bytes;
    };
    const raw=await read("manifest.json","application/json",STOCK_SAKURA_J1_PIN,16384);
    const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw));
    if(m.schema!=="bvn33-sakura-j1/v1"||m.actor!==629||m.cells.length!==15||m.swing.soundId!==45)throw Error("Sakura J1 form");
    const [png,wav]=await Promise.all([read(m.image.file,"image/png",m.image.sha256,65536),
      read(m.swing.file,"audio/wav",m.swing.sha256,m.swing.byteLength)]);
    const sound=await new OfflineAudioContext(1,1,m.swing.rate).decodeAudioData(wav.buffer);
    if(sound.length!==m.swing.pcmFrames||sound.numberOfChannels!==1)throw Error("Sakura J1 sound");
    image=await createImageBitmap(new Blob([png],{type:"image/png"}));
    if(image.width!==m.image.width||image.height!==m.image.height)throw Error("Sakura J1 atlas");
    const cell=frame=>Number.isInteger(frame)&&frame>=158&&frame<=172?m.cells[frame-158]:null;
    function bounds(frame,x,y,facing,attack){
      const c=cell(frame);if(!image||!c||(attack&&!c.active)||![1,-1].includes(facing)||![x,y].every(Number.isFinite))return null;
      const [l,t,w,h]=attack?m.attack:m.body;
      return {left:x+(facing===1?l:-l-w),top:y+t,right:x+(facing===1?l+w:-l),bottom:y+t+h};
    }
    return Object.freeze({
      draw(ctx,{frame,x,y,facing}){
        const c=cell(frame);if(!bounds(frame,x,y,facing,false))return false;
        ctx.save();try{ctx.translate(x,y);ctx.scale(facing,1);ctx.drawImage(image,...c.src,...c.dest);}finally{ctx.restore();}return true;
      },
      body:({frame,x,y,facing})=>bounds(frame,x,y,facing,false),
      attack:({frame,x,y,facing})=>bounds(frame,x,y,facing,true),
      swing(frame){return image&&frame===m.swing.frame?sound:null;},
      dispose(){image?.close();image=null;},
    });
  }catch{image?.close();return null;}
}
