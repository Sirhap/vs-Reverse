// Normal Sasuke #548 neutral I, authored scanner and follow-up. A scanner has
// geometry but is NOT a HitVO, and a drawable F575 does not entitle the battle to branch.
import {makeStockShadowAtlas} from "./stock-ground-dash-shadow-paint.mjs";
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const owned=new WeakSet(),base=new URL("../assets/stock-sasuke-ground-bisha/",import.meta.url);
export const isOriginalSasukeGroundBisha=p=>owned.has(p);
export async function loadOriginalSasukeGroundBisha({signal}={}){
 const images=[],sounds=new Map();let shade;
 const read=async(path,mime,max,sha)=>{const b=await readWinnerAssetBytes(new URL(path,base),mime,max,{signal});if(await winnerDigest(b)!==sha)throw Error("Sasuke ground I asset mismatch");return b;};
 try{
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",8192,"309e512661857e5c40498000603623ebba8fc1f9a4e9055e0b4b9ab8ae6c41c1")));
  for(const p of [m.atlas,m.portrait]){const b=await read(p.path,"image/png",32768,p.sha256),im=await createImageBitmap(new Blob([b],{type:"image/png"}));images.push(im);if(im.width!==p.width||im.height!==p.height)throw Error("Unexpected Sasuke art dimensions");}
  for(const [key,p] of Object.entries(m.sounds)){
   const b=await read(p.path,"audio/wav",44+2*p.count,p.sha256),pcm=await new OfflineAudioContext(1,1,p.rate).decodeAudioData(b.buffer);
   if(pcm.numberOfChannels!==1||pcm.sampleRate!==p.rate||pcm.length!==p.count)throw Error("Unexpected original I samples");sounds.set(Number(key),pcm);
  }
  if(signal?.aborted)throw Error("Aborted");
  const frame=f=>owned.has(pack)&&Number.isInteger(f)&&f>=538&&f<=599,xy=(x,y,d)=>[x,y].every(Number.isFinite)&&[1,-1].includes(d);
  const pack=Object.freeze({get face(){return owned.has(pack)?images[1]:null;},portrait:()=>pack.face,soundAt:f=>frame(f)?sounds.get(f===575?285:f===578?288:0)??null:null,
   draw(ctx,f,x,y,d,{shadow=false,steel=false}={}){
    if(!frame(f)||!xy(x,y,d))return false;const c=m.cells[m.frames[f-538]];
    if(shadow&&!shade)shade=makeStockShadowAtlas(images[0],[28,99,207]);
    ctx.save();try{ctx.translate(x,y);ctx.scale(d,1);if(steel){ctx.shadowColor="#fff";ctx.shadowBlur=10;}ctx.drawImage(shadow?shade:images[0],...c.crop,c.x,c.y,c.width,c.height);}finally{ctx.restore();}return true;
   },area(f,x,y,d,name){
    if(!frame(f)||!xy(x,y,d))return null;
    const row=m.markers[f],v=name==="bdmn"?(f<=540||f>=559?m.body:null):row?.[0]===name?row[1]:null;
    if(!v)return null;
    const [sx,,,sy,dx,dy]=v,od=m.outer[3]/65536,l=(m.outer[4]+dx)/20,w=sx*1319/65536/20;
    return Object.freeze({x:x+(d===1?l:-l-w),y:y+(m.outer[5]+dy*od)/20,width:w,height:sy*810/65536/20*od});
   },dispose(){if(owned.delete(pack)){for(const i of images)i.close();sounds.clear();shade=null;}}});
  owned.add(pack);return pack;
 }catch{for(const i of images)i.close();sounds.clear();return null;}
}
