// #548 摔2 reuses genuine #256 and six S+J poses; translated differently in the SWF.
import {isOriginalSasukeThrow1} from "./original-stock-sasuke-throw1.mjs";
import {isOriginalSasukeUpJ} from "./original-stock-sasuke-up-j.mjs";
import {isOriginalSasukeDownJ} from "./original-stock-sasuke-down-j.mjs";
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const owned=new WeakSet(),url=new URL("../assets/stock-sasuke-throw2/manifest.json",import.meta.url);
export const isOriginalSasukeThrow2=p=>owned.has(p)&&p.valid();
export async function loadOriginalSasukeThrow2(first,down,up,{signal}={}){
 const sources=()=>isOriginalSasukeThrow1(first)&&isOriginalSasukeDownJ(down)&&isOriginalSasukeUpJ(up);
 if(!sources()||signal?.aborted)return null;
 try{
  const b=await readWinnerAssetBytes(url,"application/json",2048,{signal});
  if(await winnerDigest(b)!=="029678be6b05f73fea3cb51ed26d5c6ae822c23896ca7a4c533b52a1390f3605"||signal?.aborted||!sources())return null;
  const m=JSON.parse(new TextDecoder().decode(b)),check=f=>isOriginalSasukeThrow2(pack)&&Number.isInteger(f)&&f>=507&&f<534;
  const pack=Object.freeze({valid:sources,draw(ctx,f,x,y,d,{shadow=false}={}){
   if(!check(f)||![1,-1].includes(d)||![x,y].every(Number.isFinite))return false;
   const ref=m.refs[f-507];if(ref===487)return !shadow&&first.draw(ctx,487,x,y,d);
   return down.draw(ctx,ref,x+m.delta[0]*d,y+m.delta[1],d,{shadow:shadow?"throw2":false});
  },soundAt(f){return check(f)&&m.cues[f]?up.sound(f===512?115:118):null;},
  area(f,x,y,d,name){
   if(!check(f)||![1,-1].includes(d)||![x,y].every(Number.isFinite))return null;
   if(name==="bdmn")return first.area(487,x,y,d,"bdmn");
   const a=m.marker[f];if(!a||name!==(f<=509?"sh2atm":"sh22atm"))return null;
   const [sx,,,sy,dx,dy]=a,od=m.outer[3]/65536,l=(m.outer[4]+dx)/20,w=sx*1319/65536/20;
   return Object.freeze({x:x+(d===1?l:-l-w),y:y+(m.outer[5]+dy*od)/20,width:w,height:sy*810/65536/20*od});
  },dispose(){owned.delete(pack);}});
  owned.add(pack);return pack;
 }catch{return null;}
}
