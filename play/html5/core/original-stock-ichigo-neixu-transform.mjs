// The uploaded ichigo_zero.swf F3/#729 explicitly invokes F4/#1055. The
// second form uses its own registration, art, speed, body, and opening.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const pin="9f65bbc6559c3b49598f25212554af8e0aa17deac852424c1d7e0fac3c1848f8",source="1da57adae151a84a3f3bfc839c4944a5e1f02e505e0c61b480076ce9a1bfb0e9",own=new WeakSet(),F=Object.freeze;
const transform=(ctx,[a,b,c,d,x,y])=>ctx.transform(a/65536,b/65536,c/65536,d/65536,x/20,y/20),xy=([a,b,c,d,x,y],u,v)=>[(a*u+c*v)/65536+x/20,(b*u+d*v)/65536+y/20],valid=(x,y,d)=>[x,y].every(Number.isFinite)&&[1,-1].includes(d);
export const isOriginalNeixuWanKai=p=>own.has(p);
export async function loadOriginalNeixuWanKai({signal}={}){
 const root=new URL("../assets/stock-ichigo-neixu-wankai/",import.meta.url),images=new Map(),audio=new Map();
 const close=()=>{for(const i of images.values())i.close();images.clear();audio.clear();};
 const read=async(path,mime,max,sha)=>{const b=await readWinnerAssetBytes(new URL(path,root),mime,max,{signal});if(await winnerDigest(b)!==sha)throw Error("Inner Hollow transformation digest");return b;};
 try{const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",32768,pin)));
  if(m.schema!=="ichigo-neixu-wankai/v1"||m.source!==source||m.actors.join()!=="729,1055"||m.outer[729].join()!=="65536,0,0,65536,20,-479"||m.outer[1055].join()!=="65536,0,0,65536,-10,-486")throw Error("Wrong Inner Hollow form");
  for(const [key,s] of [["actor",m.atlas],["air",m.air]]){const i=await createImageBitmap(new Blob([await read(s.path,"image/png",524288,s.sha256)],{type:"image/png"}));images.set(key,i);if(i.width!==s.width||i.height!==s.height)throw Error("Inner Hollow form dimensions");}
  for(const [key,s] of Object.entries(m.audio)){const a=await new OfflineAudioContext(1,1,s.hz).decodeAudioData((await read(s.path,"audio/wav",44+2*s.count,s.sha256)).buffer);if(a.sampleRate!==s.hz||a.length!==s.count||a.numberOfChannels!==1)throw Error("Original form PCM");audio.set(+key,a);}
  const cell=(ctx,i,[x,y,w,h,l,t])=>ctx.drawImage(i,x,y,w,h,l,t,w,h);
  const pack=F({sound:f=>own.has(pack)?audio.get(f)??null:null,
   bodyArea(actor,f,x,y,d){const mark=own.has(pack)&&m.rows[actor]?.[f]?.[1];if(!mark||!valid(x,y,d))return null;const p=[[0,0],[1319/20,0],[0,810/20],[1319/20,810/20]].map(([u,v])=>xy(m.outer[actor],...xy(mark,u,v))),xs=p.map(q=>x+q[0]*d),ys=p.map(q=>y+q[1]);return F({x:Math.min(...xs),y:Math.min(...ys),width:Math.max(...xs)-Math.min(...xs),height:Math.max(...ys)-Math.min(...ys)});},
   draw(ctx,actor,f,x,y,d,child=0){const slots=own.has(pack)&&m.rows[actor]?.[f]?.[0];if(!slots||!valid(x,y,d)||!Number.isSafeInteger(child)||child<0)return false;
    ctx.save();try{ctx.translate(x,y);ctx.scale(d,1);transform(ctx,m.outer[actor]);
     for(const [sym,mat] of slots){ctx.save();try{transform(ctx,mat);
      if(sym===647){const leaf=m.airRows[f-1268];if(leaf){ctx.globalCompositeOperation="screen";cell(ctx,images.get("air"),m.airCells[leaf]);}}
      else{const seq=m.children[sym],tick=sym===740&&f>=989?f-989:child,[leaf,local]=seq[tick%seq.length];transform(ctx,local);cell(ctx,images.get("actor"),m.cells[leaf]);}
     }finally{ctx.restore();}}
    }finally{ctx.restore();}return true;
   },dispose(){if(own.delete(pack))close();}});
  signal?.throwIfAborted();own.add(pack);return pack;
 }catch{close();return null;}
}
