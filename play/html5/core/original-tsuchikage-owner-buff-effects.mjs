// Authentic owner buff media for Tsuchikage F33. Only admission and playback rows;
// spawn, combat buff strength, owner position, finish and disposal are external.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

const base = new URL("../assets/tsuchikage-owner-buff/",import.meta.url);
const pin = "2a5ea0154e3905dd4af2a889ba0c6338481983d7292763acba09785d4567be29";
const effectSha = "4aadb18ae015df5907876504f6b61c108ea8c401c1c4fb48b3ebe813ba05a2cc";
const fixed = Object.freeze({
  grant: {symbol:160,total:17,cels:8,width:420,height:298,remove:16,loop:null,
    className:"xg_buff_effect_defense",anchor:"owner-position-at-grant",facing:"right"},
  sustain: {symbol:161,total:8,cels:4,width:122,height:42,remove:null,loop:6,
    className:"xg_buff_defense",anchor:"owner-live-position",facing:"owner-facing-at-grant"},
});
const verified = new WeakSet();
const unavailable = () => Object.freeze({state:"unavailable"});
function freeze(value){
  if(value&&typeof value==="object"){
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

export function isVerifiedOriginalTsuchikageOwnerBuffEffects(pack){return verified.has(pack);}

export async function loadOriginalTsuchikageOwnerBuffEffects(){
  if(base.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle)return unavailable();
  const images=Object.create(null);
  try{
    const get=(path,mime,limit)=>readWinnerAssetBytes(new URL(path,base),mime,limit);
    const data=await get("manifest.json","application/json",20000);
    if(await winnerDigest(data)!==pin)return unavailable();
    const manifest=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(data));
    if(manifest.schema!=="bvn33-stock-tsuchikage-owner-buff-fx/v1"||manifest.effectFpsDefault!==30||
        manifest.tsuchikageSourceTriggerFrame!==33||manifest.source.effectSha256!==effectSha||
        Object.keys(manifest.effects).length!==2)return unavailable();
    for(const [key,original] of Object.entries(fixed)){
      const record=manifest.effects[key];
      const {art}=record;
      if(record.symbolId!==original.symbol||record.className!==original.className||
          record.sourceFrameCount!==original.total||record.frameCells.length!==original.total-1||
          record.lastVisibleSourceFrame!==original.total-2||record.loopPeriod!==original.loop||
          record.removeAtAnimateCallback!==original.remove||record.firstAnimateRepeatsFirstVisible!==true||
          record.anchor!==original.anchor||record.facing!==original.facing||
          record.blendMode!=="add"||record.playerLayer!==true||record.defaultSmoothing!==false||
          record.sound!==null||record.targetTint!==null||
          art.path!==key+".png"||art.width!==original.width||art.height!==original.height||
          art.cells.length!==original.cels||
          record.frameCells.some((id, i)=>id!==Math.floor(i/2)))throw new Error("Original owner buff registration changed");
      if(art.cells.some((cell,i)=>cell.sourceFrame!==i*2+1||
          ![cell.sx,cell.sy,cell.sw,cell.sh,cell.shapeId].every(Number.isInteger)||
          cell.sx<0||cell.sy<0||cell.sw<=0||cell.sh<=0||
          cell.sx+cell.sw>art.width||cell.sy+cell.sh>art.height||
          ![cell.x,cell.y,cell.rasterX,cell.rasterY].every(Number.isFinite)))
        throw new Error("Original owner buff crop bounds changed");
      const payload=await get(art.path,"image/png",256000);
      if(await winnerDigest(payload)!==art.sha256)throw new Error("Original owner buff pixels changed");
      const image=images[key]=await createImageBitmap(new Blob([payload],{type:"image/png"}));
      if(image.width!==art.width||image.height!==art.height)throw new Error("Original owner buff extent changed");
    }
    const pack=Object.freeze({state:"verified",manifest:freeze(manifest),images:Object.freeze(images),
      dispose(){if(verified.delete(pack))for(const image of Object.values(images))image.close();}});
    verified.add(pack);return pack;
  }catch{
    for(const image of Object.values(images))image.close();
    return unavailable();
  }
}

/** age is elapsed 30Hz EffectView.renderAnimate callbacks, with 0=start(). */
export function readOriginalTsuchikageOwnerBuffEffectFrame(pack,kind,age,{buffFinished=false}={}){
  if(!verified.has(pack)||!Object.hasOwn(fixed,kind)||!Number.isSafeInteger(age)||age<0||
      typeof buffFinished!=="boolean")return null;
  const record=pack.manifest.effects[kind];
  if(kind==="grant" ? age>=record.removeAtAnimateCallback : buffFinished)return null;
  const frame=record.loopPeriod===null?Math.max(1,age):Math.max(0,age-1)%record.loopPeriod+1;
  return Object.freeze({frame,cell:record.art.cells[record.frameCells[frame-1]],image:pack.images[kind],
    anchor:record.anchor,facing:record.facing,blendMode:record.blendMode,smoothing:record.defaultSmoothing});
}
