import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {stockSecondJWorldRect} from "./stock-second-j.mjs";
import {makeStockShadowAtlas} from "./stock-ground-dash-shadow-paint.mjs";
const root=new URL("../assets/stock-sakura-zhao1/",import.meta.url),owners=new WeakSet();
export const isOriginalSakuraZhao1=p=>owners.has(p);
export async function loadOriginalSakuraZhao1({signal}={}){
 let image=null,shadow=null;
 try{
  const read=async(file,mime,length,pin)=>{
   const b=await readWinnerAssetBytes(new URL(file,root),mime,length,{signal});
   if(b.length!==length||await winnerDigest(b)!==pin)throw Error("Sakura zhao1 source");
   return b;
  };
  const raw=await read("manifest.json","application/json",5999,"5849ce0f8bd708d1eb9698268cedd0c57b251f1660d9c6ad7fe13a94aa6e1af2");
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw));
  if(m.schema!=="sakura-zhao1/v1"||m.actor!==629||m.source!=="8e8c07a5ac4a2fb9ba2f516e792d4993456cd0f66cb52361498da8c8c8a22099"||
     Object.keys(m.actorFrames).length!==38||m.bullets[249].total!==13||m.bullets[259].total!==22)throw Error("Sakura zhao1 layout");
  image=await createImageBitmap(new Blob([await read("actor.png","image/png",...m.files["actor.png"])],{type:"image/png"}));
  if(image.width!==m.width||image.height!==m.height)throw Error("Sakura zhao1 atlas");
  const wav=await read("sound-250.wav","audio/wav",...m.files["sound-250.wav"]),pcm=await new OfflineAudioContext(1,1,m.audio.rate).decodeAudioData(wav.buffer);
  if(pcm.length!==11291||pcm.numberOfChannels!==1||pcm.sampleRate!==22050||signal?.aborted)throw Error("Sakura zhao1 PCM");
  const f=Object.freeze,sy=m.outer[3]/65536;
  const rect=([a,b,c,d,x,y],actor=false,spawnY=0)=>f({x:(x+(actor?m.outer[4]:0))/20,
   y:(y*sy+(actor?m.outer[5]:(sy-1)*spawnY))/20,width:a*1319/65536/20,height:d*810/65536/20*sy});
  const body=rect(m.body,true),marker=Object.fromEntries(Object.values(m.spawns).map(([symbol,placement])=>[symbol,rect(m.bullets[symbol].marker,false,placement[5])]));
  const valid=a=>[a?.x,a?.y].every(Number.isFinite)&&[1,-1].includes(a.facing)&&Number.isInteger(a.frame);
  function paint(ctx,rows,a,actor=false,tint=false){
   if(!owners.has(pack)||!valid(a)||!rows)return false;
   const atlas=tint?(shadow??=makeStockShadowAtlas(image,[150,0,150],{allowPartialAlpha:true})):image;
   ctx.save();try{
    ctx.translate(a.x,a.y);ctx.scale(a.facing,1);
    if(actor){ctx.translate(m.outer[4]/20,m.outer[5]/20);ctx.scale(1,sy);}
    for(const [sid,[aa,b,c,d,x,y]] of rows){const [sx,top,sw,sh,l,t,w,h]=m.cells[sid];
     ctx.save();try{ctx.transform(aa/65536,b/65536,c/65536,d/65536,x/20,y/20);ctx.drawImage(atlas,sx,top,sw,sh,l/20,t/20,w/20,h/20);}finally{ctx.restore();}}
   }finally{ctx.restore();}return true;
  }
  const pack=f({audio:f({250:pcm}),
   body:a=>owners.has(pack)&&valid(a)&&m.actorFrames[a.frame]?stockSecondJWorldRect(body,a):null,
   bulletBody:a=>owners.has(pack)&&valid(a)&&marker[a.symbol]?stockSecondJWorldRect(marker[a.symbol],a):null,
   spawn(a){if(!owners.has(pack)||!valid(a)||!m.spawns[a.frame])return null;const [symbol,p]=m.spawns[a.frame];return f({symbol,x:a.x+a.facing*(p[4]+m.outer[4])/20,y:a.y+(p[5]+m.outer[5])/20,facing:a.facing,frame:1});},
   drawActor:(ctx,a,tint=false)=>paint(ctx,m.actorFrames[a.frame],a,true,tint),
   drawBullet:(ctx,a)=>paint(ctx,m.bullets[a.symbol]?.frames[a.frame],a),
   dispose(){if(owners.delete(pack)){image.close();if(shadow)shadow.width=shadow.height=0;}}
  });owners.add(pack);return pack;
 }catch{image?.close();return null;}
}
