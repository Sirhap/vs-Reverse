// Flash ShadowEffectView captures the signed actor bitmap with a ColorTransform
// RGB offset and unchanged alpha. The shadow display's fade is separate.
import {findOriginalStockGroundDashCell,isVerifiedOriginalStockGroundDashArt} from "./stock-ground-dash-art.mjs";
import {isStockGroundDashShadowReadState} from "./stock-ground-dash-shadow.mjs";

const freeze=Object.freeze;
const variants=freeze({
  ichigo:freeze({seat:1,offset:freeze([-200,-200,-200])}),
  naruto:freeze({seat:2,offset:freeze([255,0,0])}),
});
const isOffset=offset=>Array.isArray(offset)&&offset.length===3&&
  offset.every(n=>Number.isInteger(n)&&n>=-255&&n<=255);

/** Byte-domain source RGB offsets, not per-pixel blend/filter approximations. */
export function tintStockGroundDashShadowPixels(rgba,offset){
  if(!(rgba instanceof Uint8ClampedArray)||rgba.length%4!==0||!isOffset(offset))
    throw new TypeError("Original dash shadow requires RGBA bytes and RGB offsets");
  const tinted=new Uint8ClampedArray(rgba);
  for(let i=0;i<tinted.length;i+=4){
    if(tinted[i+3]===0)continue; // transparent pixels are not visible
    tinted[i]+=offset[0];tinted[i+1]+=offset[1];tinted[i+2]+=offset[2];
  }
  return tinted;
}

export function makeStockShadowAtlas(image,offset,{allowPartialAlpha=false}={}){
  const {width,height}=image;
  const canvas=typeof globalThis.OffscreenCanvas==="function"?new OffscreenCanvas(width,height):
    globalThis.document?.createElement("canvas");
  if(!canvas)throw new Error("Canvas is required for signed dash shadows");
  canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext("2d",{willReadFrequently:true});
  if(!ctx)throw new Error("Could not allocate dash shadow atlas");
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(image,0,0);
  const data=ctx.getImageData(0,0,width,height);
  // Both pinned first-form dash atlases are binary alpha. An unexpected
  // partial pixel would require an unpremultiplied media path, not guesswork
  // from a browser's lossy premultiply/unpremultiply round trip.
  // Explicitly admitted Rukia source art has authored partial alpha; its
  // runtime shadow reuses the displayed bitmap (not an exact PNG-byte claim).
  for(let a=3;a<data.data.length;a+=4){
    if(!allowPartialAlpha&&data.data[a]!==0&&data.data[a]!==255)throw new Error("Unexpected original dash alpha");
  }
  data.data.set(tintStockGroundDashShadowPixels(data.data,offset));
  ctx.putImageData(data,0,0);
  return canvas;
}

export function createStockGroundDashShadowPainter(art){
  if(!isVerifiedOriginalStockGroundDashArt(art))throw new TypeError("Signed ground dash atlas required");
  const tinted=freeze(Object.fromEntries(Object.entries(variants)
    .map(([id,{offset}])=>[id,makeStockShadowAtlas(art.images[id],offset)])));
  return freeze({
    draw(world,readState){
      if(!isVerifiedOriginalStockGroundDashArt(art)||!isStockGroundDashShadowReadState(readState))return false;
      const rows=[];
      let previous=Infinity;
      for(const stamp of readState.paintOrder){
        const id=stamp?.fighterId;
        if(!Object.hasOwn(variants,id))return false;
        const {seat,offset}=variants[id];
        const cell=findOriginalStockGroundDashCell(art,id,stamp.frame);
        if(!cell||stamp.frame<35||stamp.seat!==seat||!Number.isSafeInteger(stamp.id)||stamp.id<1||stamp.id>=previous||
           ![stamp.x,stamp.y,stamp.alpha].every(Number.isFinite)||stamp.alpha<=0||stamp.alpha>.8||
           (stamp.facing!==1&&stamp.facing!==-1)||!isOffset(stamp.rgbOffset)||
           !offset.every((v,i)=>v===stamp.rgbOffset[i]))return false;
        previous=stamp.id;
        rows.push([stamp,cell]);
      }
      for(const [stamp,c] of rows){
        world.save();
        try{
          world.globalCompositeOperation="source-over";
          world.globalAlpha=stamp.alpha;
          world.imageSmoothingEnabled=false;
          world.translate(stamp.x,stamp.y);world.scale(stamp.facing,1);
          world.drawImage(tinted[stamp.fighterId],c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);
        }finally{world.restore();}
      }
      return true;
    },
  });
}
