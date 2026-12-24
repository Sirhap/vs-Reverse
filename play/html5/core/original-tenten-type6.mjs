// The Type-6 XG_kanx2 and snd_kan2 are independently signed, not a Type-3/5 substitute.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {loadOriginalStockNarutoAirUHurt,isVerifiedOriginalStockNarutoAirUHurt} from "./original-stock-naruto-air-u-hurt.mjs";
import {loadOriginalStockNarutoGroundUExtra,isVerifiedOriginalStockNarutoGroundUExtra} from "./original-stock-naruto-ground-u-extra.mjs";
import {loadOriginalIchigoGroundUFloorMedia,isVerifiedOriginalIchigoGroundUFloorMedia} from "./original-ichigo-ground-u-floor-media.mjs";
const base=new URL("../assets/stock-type6-impact/",import.meta.url),PIN="31baaea0bebffc0d904ce96b63e71eeb0ee9d2c0de5c344708349ad91fa5e9ec",owned=new WeakSet();
export const isOriginalTentenType6=p=>owned.has(p);
export async function loadOriginalTentenType6({signal}={}){
 let image=null,hurt=null,extra=null,floor=null;
 const close=()=>{image?.close();hurt?.dispose();extra?.dispose();floor?.dispose();};
 async function bytes(path,mime,size,sha){const data=await readWinnerAssetBytes(new URL(path,base),mime,size,{signal});if(await winnerDigest(data)!==sha)throw Error("Type6 pin");return data;}
 try{
  [hurt,extra,floor]=await Promise.all([loadOriginalStockNarutoAirUHurt({signal}),loadOriginalStockNarutoGroundUExtra({signal}),loadOriginalIchigoGroundUFloorMedia({signal})]);
  if(!isVerifiedOriginalStockNarutoAirUHurt(hurt)||!isVerifiedOriginalStockNarutoGroundUExtra(extra)||!isVerifiedOriginalIchigoGroundUFloorMedia(floor))throw Error("Type6 source reaction media");
  const m=JSON.parse(new TextDecoder().decode(await bytes("manifest.json","application/json",15000,PIN))),a=m.art,s=m.audio;
  if(m.schema!=="bvn33-stock-type6-impact/v1"||m.symbolId!==507||m.soundId!==29||m.hitType!==6||m.cachedCells.length!==16||m.removeBeforeSourceFrame!==16||a.cells.length!==9||s.pcmFrames!==9024||s.rate!==22050)throw Error("Type6 metadata");
  image=await createImageBitmap(new Blob([await bytes(a.file,"image/png",4000000,a.sha256)],{type:"image/png"}));
  const voice=await new OfflineAudioContext(1,1,s.rate).decodeAudioData((await bytes(s.file,"audio/wav",s.byteLength,s.sha256)).buffer);
  if(image.width!==a.width||image.height!==a.height||voice.length!==9024||voice.numberOfChannels!==1||voice.sampleRate!==22050||signal?.aborted)throw Error("Type6 dimensions");
  const frames=Object.freeze(m.cachedCells.slice(0,15).map(i=>Object.freeze({...a.cells[i]})));
  const pack=Object.freeze({hurt,extra,floor,voice,readImpact(age){return owned.has(pack)&&Number.isInteger(age)&&age>=0?frames[Math.max(0,age-1)]?{image,cell:frames[Math.max(0,age-1)]}:null:null;},
   dispose(){if(owned.delete(pack))close();}});
  owned.add(pack);return pack;
 }catch{close();return null;}
}
