// F4/#1055 genuine first slash and hurt. SWF depth23 clips depth24–25;
// positive hit/body markers remain unoccluded at their authored depths.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const pin="1d883071cf1353db435531f511d2bad4cafb69982752573ef41519d699bcbb0f",source="1da57adae151a84a3f3bfc839c4944a5e1f02e505e0c61b480076ce9a1bfb0e9",own=new WeakSet(),F=Object.freeze;
export const isOriginalNeixuNextCombat=p=>own.has(p);
const mat=(c,[a,b,x,d,l,t])=>c.transform(a/65536,b/65536,x/65536,d/65536,l/20,t/20),point=([a,b,c,d,x,y],u,v)=>[(a*u+c*v)/65536+x/20,(b*u+d*v)/65536+y/20];
export async function loadOriginalNeixuNextCombat({signal}={}){
 const root=new URL("../assets/stock-ichigo-neixu-next-combat/",import.meta.url);let image;
 const read=async(p,t,max,sha)=>{const b=await readWinnerAssetBytes(new URL(p,root),t,max,{signal});if(await winnerDigest(b)!==sha)throw Error("Next form source digest");return b;};
 try{
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",16384,pin)));if(m.schema!=="ichigo-neixu-next-combat/v1"||m.actor!==1055||m.source!==source||m.outer.join()!=="65536,0,0,65536,-10,-486")throw Error("next root mismatch");
  image=await createImageBitmap(new Blob([await read(m.atlas.path,"image/png",524288,m.atlas.sha256)],{type:"image/png"}));if(image.width!==m.atlas.width||image.height!==m.atlas.height)throw Error("next root image");
  const sound=await new OfflineAudioContext(1,1,m.audio.hz).decodeAudioData((await read(m.audio.path,"audio/wav",44+2*m.audio.count,m.audio.sha256)).buffer);if(sound.length!==8064||sound.sampleRate!==44100||sound.numberOfChannels!==1)throw Error("next slash PCM");
  const canvas=new OffscreenCanvas(400,400),maskCanvas=new OffscreenCanvas(400,400),c=canvas.getContext("2d"),mask=maskCanvas.getContext("2d");
  function paint(ctx,[leaf,tm]){const [x,y,w,h,l,t]=m.cells[leaf];ctx.save();try{mat(ctx,tm);ctx.drawImage(image,x,y,w,h,l,t,w,h);}finally{ctx.restore();}}
  const box=(f,key,x,y,d)=>{const k=own.has(pack)&&m.rows[f]?.[key];if(!k||![x,y].every(Number.isFinite)||![-1,1].includes(d))return null;let q=[[0,0],[1319/20,0],[0,810/20],[1319/20,810/20]].map(([u,v])=>point(m.outer,...point(k,u,v))),xs=q.map(z=>x+z[0]*d),ys=q.map(z=>y+z[1]);return F({x:Math.min(...xs),y:Math.min(...ys),width:Math.max(...xs)-Math.min(...xs),height:Math.max(...ys)-Math.min(...ys)});};
  const pack=F({sound:()=>own.has(pack)?sound:null,bodyArea:(f,x,y,d)=>box(f,3,x,y,d),attackArea:(f,x,y,d)=>box(f,4,x,y,d),
   draw(ctx,f,x,y,d){const row=own.has(pack)&&m.rows[f];if(!row||![x,y].every(Number.isFinite)||![-1,1].includes(d))return false;
    c.clearRect(0,0,400,400);mask.clearRect(0,0,400,400);c.save();mask.save();try{c.translate(200,200);mask.translate(200,200);for(const layer of row[1])paint(c,layer);paint(mask,row[0]);}finally{c.restore();mask.restore();}
    c.save();try{c.globalCompositeOperation="destination-in";c.drawImage(maskCanvas,0,0);}finally{c.restore();}
    ctx.save();try{ctx.translate(x,y);ctx.scale(d,1);mat(ctx,m.outer);ctx.drawImage(canvas,-200,-200);for(const layer of row[2])paint(ctx,layer);}finally{ctx.restore();}
    return true;
   },dispose(){if(own.delete(pack))image.close();}});
  signal?.throwIfAborted();own.add(pack);return pack;
 }catch{image?.close();return null;}
}
