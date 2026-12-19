// Dedicated stage-only admission for the original playable Xianshi map.
// Source assets are the four authored native layers, not selection thumbnails,
// fighter stills, or entries accepted by an unrelated preview manifest.
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
import {STAGE_PLANE_ORDER} from "./stage-paint.mjs";
import {winnerDigest} from "./original-winner-actors.mjs";

const root = new URL("../original-assets/xianshi/",import.meta.url);
const pin = "e82ba57d79350db2975b4b2383af369e6c6d3a8a578befb062025265036f72ef";
const originalMember = "assets/map/xianshi.swf";
const originalSha = "720f18dce91cf6aa588ec058abe68ef54367d04c39c10a88fc7d872e20c32b34";
const pngMagic = [137,80,78,71,13,10,26,10];
const specs = {
  "stage-bg": ["bg.png",3,800,600,0,178049],
  "stage-map": ["map.png",9,1000,397,1580,20439],
  "stage-front-post": ["front-post.png",12,30,229,0,1739],
  "stage-front-panel": ["front-panel.png",14,79,48,0,978],
};
const originalFrontX = [-5419,4943,-2779,-4030,-269,-1520,9221,7970,11731,10480,-9469,-10720];
const scaleX = 65539/65536;
const stageAlignY = XIANSHI_STAGE.stageHeight-7903/20;
const admitted = new WeakSet();

function require(test) {
  if(!test)throw new Error("Xianshi source stage media was not admitted");
}
function clean(image) {
  try{image?.close?.();}catch{}
}
async function read(name,mime,limit,signal) {
  require(!signal?.aborted);
  const url=new URL(name,root);
  require(url.origin===globalThis.location?.origin);
  const reply=await fetch(url,{method:"GET",mode:"same-origin",credentials:"omit",redirect:"error",cache:"no-store",signal});
  require(reply.status===200&&reply.url===url.href&&!reply.redirected&&
    reply.headers.get("content-type")?.split(";",1)[0]?.trim().toLowerCase()===mime);
  const length=reply.headers.get("content-length");
  require(length===null||(/^[0-9]+$/.test(length)&&Number(length)<=limit));
  const reader=reply.body.getReader();
  const chunks=[];
  let size=0;
  try{
    for(;;){
      require(!signal?.aborted);
      const {value,done}=await reader.read();
      if(done)break;
      size+=value.byteLength;
      if(size>limit){
        try{await reader.cancel();}catch{}
        throw new Error("Unexpected Xianshi source payload length");
      }
      chunks.push(value);
    }
  }finally{reader.releaseLock();}
  require(!signal?.aborted);
  const bytes=new Uint8Array(size);
  let offset=0;
  for(const c of chunks){bytes.set(c,offset);offset+=c.byteLength;}
  return bytes;
}
function pngSize(data,w,h) {
  if(data.length<33||!pngMagic.every((byte,i)=>data[i]===byte))return false;
  const header=new DataView(data.buffer,data.byteOffset,data.byteLength);
  return header.getUint32(8)===13&&header.getUint32(12)===0x49484452&&header.getUint32(16)===w&&
    header.getUint32(20)===h&&header.getUint8(24)===8&&header.getUint8(25)===6;
}
async function decode(data) {
  const blob=new Blob([data],{type:"image/png"});
  if(typeof createImageBitmap==="function"){
    return createImageBitmap(blob,{imageOrientation:"none",colorSpaceConversion:"none"});
  }
  require(typeof globalThis.Image==="function");
  const address=URL.createObjectURL(blob);
  try{
    const image=new Image();image.src=address;await image.decode();return image;
  }finally{URL.revokeObjectURL(address);}
}
function checkedManifest(m) {
  require(m.version===1&&m.stage==="xianshi"&&m.sourceMember===originalMember&&
    m.sourceSha256===originalSha&&m.view.width===800&&m.view.height===XIANSHI_STAGE.stageHeight&&
    m.mapBottom===XIANSHI_STAGE.bottom&&m.frontParallax===0.1&&m.layerOrder.length===STAGE_PLANE_ORDER.length&&
    m.layerOrder.every((plane,i)=>plane===STAGE_PLANE_ORDER[i])&&m.absentPlanes.length===1&&
    m.absentPlanes[0]==="front_fix"&&m.assets.length===4&&m.layers.length===14);
  const ids=Object.keys(specs);
  m.assets.forEach((a,i)=>{
    const [url,symbolId,w,h,cropY,byteLength]=specs[ids[i]];
    require(a.id===ids[i]&&a.url===url&&a.symbolId===symbolId&&a.width===w&&a.height===h&&a.frame===1&&
      a.byteLength===byteLength&&a.cropOriginTwips.x===0&&a.cropOriginTwips.y===cropY&&/^[0-9a-f]{64}$/.test(a.sha256));
  });
  return Object.freeze(m.layers.map((row,i)=>{
    const front=i>=2, post=i<4;
    const plane=i===0?"bg":i===1?"map":"front";
    const assetId=front?(post?"stage-front-post":"stage-front-panel"):ids[i];
    const depth=front?2*i-3:2*i+1;
    const expectedId=front?"front-"+String(depth).padStart(2,"0"):plane;
    const [url,,width,height]=specs[assetId];
    const frontWorldX=8610/20,frontWorldY=3330/20+stageAlignY;
    const localFrontX=originalFrontX[i-2]/20;
    const localFrontY=post?0:3632/20;
    const x=front?frontWorldX+localFrontX*scaleX:0;
    const y=front?frontWorldY+localFrontY:i===0?0:-1604/20+stageAlignY+1580/20;
    require(row.id===expectedId&&row.plane===plane&&row.space===(i===0?"screen":"world")&&
      row.assetId===assetId&&row.url===url&&row.depth===depth&&row.x===x&&row.y===y&&
      row.width===width*(i===0?1:scaleX)&&row.height===height);
    let optical;
    if(front){
      const bounds=row.opticalBounds;
      require(bounds.x===frontWorldX+localFrontX&&bounds.y===frontWorldY+localFrontY&&
        bounds.width===(post?590:1561)/20&&bounds.height===(post?4579:947)/20);
      optical=Object.freeze({...bounds});
    }else require(row.opticalBounds===undefined);
    return Object.freeze({id:row.id,plane,space:row.space,assetId,x,y,width:row.width,height,
      ...(optical?{opticalBounds:optical}:{})});
  }));
}

export function isVerifiedOriginalMode21XianshiPack(pack){return admitted.has(pack);}

export async function loadOriginalMode21XianshiPack({id,signal}={}){
  if(id!=="xianshi"||signal?.aborted||root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle)return null;
  const images=Object.create(null);
  try{
    const raw=await read("stage.json","application/json",16000,signal);
    require(await winnerDigest(raw)===pin);
    const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw));
    const layers=checkedManifest(m);
    for(const a of m.assets){
      const bytes=await read(a.url,"image/png",a.byteLength,signal);
      require(bytes.byteLength===a.byteLength&&await winnerDigest(bytes)===a.sha256&&pngSize(bytes,a.width,a.height));
      const source=images[a.id]=await decode(bytes);
      require(!signal?.aborted&&(source.naturalWidth??source.width)===a.width&&
        (source.naturalHeight??source.height)===a.height);
    }
    const pack=Object.freeze({state:"verified",scene:"xianshi",stage:XIANSHI_STAGE,images:Object.freeze(images),
      layers,layout:Object.freeze({stage:layers}),
      dispose(){if(admitted.delete(pack))for(const image of Object.values(images))clean(image);}});
    admitted.add(pack);
    return pack;
  }catch{
    for(const image of Object.values(images))clean(image);
    return null;
  }
}
