// Original Kon effect pixels and source callback cadence. Admission and
// frame lookup only; this module cannot spawn effects or start gameplay.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

const origin = new URL("../original-assets/kon-effects/",import.meta.url);
const pin = "2769365a88a5a77683f5286498d9a7deb151863e183d212f623dd5939adcbbec";
const specs = Object.freeze({
  portal: [336,11,9,10,435,268,"normal",20],
  flash: [842,17,11,6,738,424,"add",8],
});
const own = new WeakSet();
const unavailable = () => Object.freeze({state:"unavailable"});
function freeze(value){
  if(value&&typeof value==="object"){
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

export function isVerifiedOriginalKonEffects(pack){return own.has(pack);}

export async function loadOriginalKonEffects(){
  if(origin.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle)return unavailable();
  const images=Object.create(null);
  try{
    const read=(path,mime,limit)=>readWinnerAssetBytes(new URL(path,origin),mime,limit);
    const raw=await read("manifest.json","application/json",32000);
    if(await winnerDigest(raw)!==pin)return unavailable();
    const manifest=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw));
    if(manifest.schema!=="bvn33-stock-kon-effects/v1"||manifest.effectFpsDefault!==30||
        Object.keys(manifest.effects).length!==Object.keys(specs).length)return unavailable();
    for(const [kind,[symbol,total,lastVisible,count,width,height,blend,sound]] of Object.entries(specs)){
      const fx=manifest.effects[kind],art=fx.art;
      if(fx.symbolId!==symbol||fx.sourceFrameCount!==total||fx.frameCells.length!==total-1||
          fx.lastVisibleSourceFrame!==lastVisible||fx.removeAtAnimateCallback!==total-1||
          !fx.firstAnimateRepeatsFirstVisible||fx.blendMode!==blend||fx.sound.id!==sound||
          fx.direction!==1||fx.defaultSmoothing!==false||art.cells.length!==count||
          art.width!==width||art.height!==height||art.path!==kind+".png"||
          fx.frameCells.some(i=>i!==null&&(!Number.isInteger(i)||i<0||i>=count)))return unavailable();
      if(art.cells.some(c=>![c.sx,c.sy,c.sw,c.sh].every(Number.isInteger)||c.sx<0||c.sy<0||
          c.sw<=0||c.sh<=0||c.sx+c.sw>width||c.sy+c.sh>height||![c.x,c.y].every(Number.isFinite)))
        return unavailable();
      const bytes=await read(art.path,"image/png",300000);
      if(await winnerDigest(bytes)!==art.sha256)throw new Error("Original Kon effect pixels changed");
      const img=images[kind]=await createImageBitmap(new Blob([bytes],{type:"image/png"}));
      if(img.width!==width||img.height!==height)throw new Error("Original Kon effect extent changed");
    }
    const pack=Object.freeze({state:"verified",manifest:freeze(manifest),images:Object.freeze(images),
      dispose(){if(own.delete(pack))for(const image of Object.values(images))image.close();}});
    own.add(pack);return pack;
  }catch{
    for(const img of Object.values(images))img.close();
    return unavailable();
  }
}

/** age is elapsed 30Hz EffectView.animate callbacks; age zero is start(). */
export function readOriginalKonEffectFrame(pack,kind,age){
  if(!own.has(pack)||!Object.hasOwn(specs,kind)||!Number.isInteger(age)||age<0)return null;
  const record=pack.manifest.effects[kind];
  if(age>=record.removeAtAnimateCallback)return null;
  const frame=Math.max(1,age);
  const index=record.frameCells[frame-1];
  return Object.freeze({frame,cell:index===null?null:record.art.cells[index],image:pack.images[kind],
    anchor:record.anchor,blendMode:record.blendMode,direction:record.direction});
}
