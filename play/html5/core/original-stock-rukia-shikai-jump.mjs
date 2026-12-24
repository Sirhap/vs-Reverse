// #952's own actor cells; the extra leap uses XG_jump_air #172 (add blend)
// with the SAME native snd_jump #7, not the visual for the ground takeoff.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {isVerifiedOriginalStockGroundJumpFx} from "./original-stock-ground-jump-fx.mjs";
const dir=new URL("../assets/stock-rukia-shikai-jump/",import.meta.url),owners=new WeakSet();
export const isOriginalStockRukiaShikaiJump=a=>owners.has(a);
export async function loadOriginalStockRukiaShikaiJump({signal,groundFx}={}){
 if(signal?.aborted||!isVerifiedOriginalStockGroundJumpFx(groundFx)||dir.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.createImageBitmap)return null;
 const images=[];
 try{
  const get=(name,mime,n)=>readWinnerAssetBytes(new URL(name,dir),mime,n,{signal});
  const json=await get("jump.json","application/json",2498);
  if(await winnerDigest(json)!=="688b895ce5355f84f15c301a03ed81af9b641ffa3d9f3d34edfeb9b6dcff56bb")throw Error("manifest");
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(json));
  for(const [key,path,n] of [["art","jump.png",6438],["air","air.png",1609]]){
   const p=await get(path,"image/png",n);if(await winnerDigest(p)!==m[key].sha256)throw Error("image digest");
   const image=await createImageBitmap(new Blob([p],{type:"image/png"}));images.push(image);
   if(image.width!==m[key].width||image.height!==m[key].height||signal?.aborted)throw Error("image geometry");
  }
  const airJDir=new URL("../assets/stock-rukia-shikai-air-j/",import.meta.url);
  const readAirJ=(f,t,n)=>readWinnerAssetBytes(new URL(f,airJDir),t,n,{signal});
  const meta=await readAirJ("manifest.json","application/json",4000);
  if(await winnerDigest(meta)!=="ebff053d43245554ab9877f0ff28593afed422c7b2429881a79b2f785fcefccc")throw Error("air slash metadata");
  const j=JSON.parse(new TextDecoder().decode(meta)),jp=await readAirJ("slash.png","image/png",6559);
  if(j.outer!==3||j.actor!==952||await winnerDigest(jp)!==j.sheet[2])throw Error("air slash image pin");
  const ji=await createImageBitmap(new Blob([jp],{type:"image/png"}));images.push(ji);
  if(ji.width!==82||ji.height!==330||signal?.aborted)throw Error("air slash image dimensions");
  const jc=j.cells.map(([shape,sx,sy,sw,sh,x,y])=>Object.freeze({shape,sx,sy,sw,sh,x,y,width:sw,height:sh}));
  const airUDir=new URL("../assets/stock-rukia-shikai-air-u/",import.meta.url);
  const readAirU=(f,t,n)=>readWinnerAssetBytes(new URL(f,airUDir),t,n,{signal});
  const um=await readAirU("manifest.json","application/json",4000);
  if(await winnerDigest(um)!=="a587c38a0966b1558aea7292cdacbf08252700b1858f7240d7a138a35a91e5ab")throw Error("air U metadata");
  const u=JSON.parse(new TextDecoder().decode(um)),[up,uw]=await Promise.all([readAirU("air-u.png","image/png",5675),readAirU("air-u-563.wav","audio/wav",u.audio.bytes)]);
  if(u.outer!==3||u.actor!==952||await winnerDigest(up)!==u.sheet[2]||await winnerDigest(uw)!==u.audio.sha256)throw Error("air U source pins");
  const ui=await createImageBitmap(new Blob([up],{type:"image/png"}));images.push(ui);
  const us=await new OfflineAudioContext(1,1,11025).decodeAudioData(uw.buffer);
  if(ui.width!==52||ui.height!==321||us.length!==10816||us.sampleRate!==11025||us.numberOfChannels!==1||signal?.aborted)throw Error("air U media geometry");
  const uc=u.cells.map(([shape,sx,sy,sw,sh,x,y])=>Object.freeze({shape,sx,sy,sw,sh,x,y,width:sw,height:sh}));
  const cells=a=>a.map(c=>Object.freeze({...c,width:c.sw,height:c.sh})),art=cells(m.art.cells),air=cells(m.air.cells);
  const lookup=new Map(m.frames.map(([f,c,i])=>[f*10+c,art[i]]));
  const pack=Object.freeze({image:images[0],airImage:images[1],airJImage:ji,airUImage:ui,airUSound:us,groundFx,
   airUCell(f){return owners.has(pack)?uc[u.rows[f]]??null:null;},
   airUCue(f,id){return owners.has(pack)&&(f===113&&id===558||f===121&&id===563);},
   airJCell(f){return owners.has(pack)?jc[j.rows[f]]??null:null;},
   airJCue(f,id){return owners.has(pack)&&(f===88&&id===142||f===90&&id===72);},
   find(frame,child=0){return owners.has(pack)&&Number.isInteger(frame)&&Number.isInteger(child)&&child>=0&&child<=6?lookup.get(frame*10+child)??null:null;},
   airCell(f){return owners.has(pack)&&Number.isInteger(f)?air[f-1]??null:null;},
   dispose(){if(owners.delete(pack))for(const i of images)i.close();}});
  owners.add(pack);return pack;
 }catch{for(const i of images)i.close();return null;}
}
