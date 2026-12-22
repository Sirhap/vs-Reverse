// Original BVN 3.3 #679 Type-5 hit and #776 Naruto-assist portal media.
// This module only admits art and looks up authored callback-age crops.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

const url=new URL("../assets/garra-effects/",import.meta.url);
const pin="0a84f4a28629d6b0556a3145ad5eb5feb58544be5cea565cc5f269b670db256e";
const expectedSource="4aadb18ae015df5907876504f6b61c108ea8c401c1c4fb48b3ebe813ba05a2cc";
const specifications=Object.freeze({
  "hit-type5":{symbol:679,sourceCount:17,visible:15,cells:9,width:756,height:756,blend:"add",sound:6,
    anchor:"exact-overlap-center",indices:[0,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8]},
  "naruto-portal":{symbol:776,sourceCount:12,visible:10,cells:5,width:237,height:138,blend:"normal",sound:10,
    anchor:"assist-position-at-entry-or-exit",indices:[0,0,1,1,2,2,3,3,4,4,null]},
});
const own=new WeakSet(), absent=()=>Object.freeze({state:"unavailable"});
function freeze(value){
  if(value&&typeof value==="object"){Object.values(value).forEach(freeze);Object.freeze(value);}
  return value;
}

export function isVerifiedOriginalGarraEffects(pack){return own.has(pack);}

async function loadEffects(keys,signal){
  if(url.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||signal?.aborted)return null;
  const images=Object.create(null);
  try{
    const fetch=(file,mime,count)=>readWinnerAssetBytes(new URL(file,url),mime,count,{signal});
    const raw=await fetch("manifest.json","application/json",20000);
    if(await winnerDigest(raw)!==pin)return null;
    const manifest=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw));
    if(manifest.schema!=="bvn33-stock-garra-effects/v1"||manifest.effectFpsDefault!==30||
        manifest.source.effectSha256!==expectedSource||manifest.konFlashReuseSymbol!==842||
        Object.keys(manifest.effects).length!==2)return null;
    for(const key of keys){
      const s=specifications[key];
      const fx=manifest.effects[key],art=fx.art;
      if(fx.symbolId!==s.symbol||fx.sourceFrameCount!==s.sourceCount||fx.lastVisibleSourceFrame!==s.visible||
          fx.removeAtAnimateCallback!==s.sourceCount-1||fx.firstAnimateRepeatsFirstVisible!==true||
          fx.blendMode!==s.blend||fx.direction!==1||fx.sound.id!==s.sound||fx.anchor!==s.anchor||
          fx.followTarget!==false||fx.playerLayer!==true||fx.defaultSmoothing!==false||
          fx.frameCells.length!==s.indices.length||fx.frameCells.some((v,i)=>v!==s.indices[i])||
          art.path!==key+".png"||art.width!==s.width||art.height!==s.height||art.cells.length!==s.cells)
        throw new Error("Unexpected Garra effects film registration");
      if(art.cells.some(row=>![row.sx,row.sy,row.sw,row.sh,row.sourceFrame,row.shapeId].every(Number.isInteger)||
          row.sx<0||row.sy<0||row.sw<=0||row.sh<=0||
          row.sx+row.sw>art.width||row.sy+row.sh>art.height||![row.x,row.y].every(Number.isFinite)))
        throw new Error("Unexpected Garra original crop");
      const bytes=await fetch(art.path,"image/png",400000);
      if(await winnerDigest(bytes)!==art.sha256)throw new Error("Original Garra effect pixels changed");
      const image=images[key]=await createImageBitmap(new Blob([bytes],{type:"image/png"}));
      if(image.width!==art.width||image.height!==art.height)throw new Error("Unexpected Garra original decoded size");
    }
    if(signal?.aborted)throw new Error("Cancelled effect selection");
    let disposed=false;
    const pack=Object.freeze({state:"verified",manifest:freeze(manifest),images:Object.freeze(images),
      dispose(){if(disposed)return;disposed=true;own.delete(pack);for(const bitmap of Object.values(images))bitmap.close();}});
    return pack;
  }catch{
    for(const bitmap of Object.values(images))bitmap.close();
    return null;
  }
}

export async function loadOriginalGarraEffects(){
  const pack=await loadEffects(Object.keys(specifications));
  if(!pack)return absent();
  own.add(pack);return pack;
}

// Ordinary fighter Type-5 contact has the same #679 clip, not a #776 portal.
// Never brand this subset as the full Garra capability.
export async function loadOriginalType5Impact({signal}={}){
  const pack=await loadEffects(["hit-type5"],signal);
  if(!pack)return null;
  let live=true;
  return Object.freeze({read:age=>live?sample(pack,"hit-type5",age):null,
    dispose(){if(live){live=false;pack.dispose();}}});
}

/** age 0 is start(); age 1 repeats F1, as in stock EffectView.renderAnimate(). */
export function readOriginalGarraEffectFrame(pack,kind,age){
  if(!own.has(pack)||!Object.hasOwn(specifications,kind))return null;
  return sample(pack,kind,age);
}
function sample(pack,kind,age){
  if(!Number.isSafeInteger(age)||age<0)return null;
  const fx=pack.manifest.effects[kind];
  if(age>=fx.removeAtAnimateCallback)return null;
  const frame=Math.max(1,age);
  const entry=fx.frameCells[frame-1];
  return Object.freeze({frame,cell:entry===null?null:fx.art.cells[entry],image:pack.images[kind],
    anchor:fx.anchor,blendMode:fx.blendMode,direction:fx.direction,rotation:fx.rotation,smoothing:fx.defaultSmoothing});
}
