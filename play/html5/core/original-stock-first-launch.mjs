import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

const root=new URL("../original-assets/",import.meta.url);
const pins=Object.freeze({
  "stock-first-logo":"7577aafb9aec21edafcae30895c1d51727fde8e34cc706c1e93dfe816c8de27c",
  "stock-update-font":"3195bff55701195242e4aea8c9c5ee39265fc5f97d70a226ee9d5a6dd88a7c9c",
  "stock-update-arrow":"f9975002c21f4b41897334fda05d16e8440cc1a3460156f1fe212ab984b8e890",
});
const owned=new WeakSet();
export const isVerifiedStockFirstLaunch=pack=>owned.has(pack);
const digest=/^[0-9a-f]{64}$/;
export async function loadOriginalStockFirstLaunch(){
  if(root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle)return null;
  const images=new Map(), opened=new Set();
  const read=async(dir,name,mime,max,hash)=>{
    if(!digest.test(hash)||!/^[a-z0-9-]+\.(json|png)$/.test(name))throw new Error("Invalid boot asset record");
    const bytes=await readWinnerAssetBytes(new URL(dir+"/"+name,root),mime,max);
    if(await winnerDigest(bytes)!==hash)throw new Error("Boot asset digest mismatch");
    return bytes;
  };
  const meta=async dir=>JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(
    await read(dir,"manifest.json","application/json",24000,pins[dir])));
  const bitmap=async(dir,row,w,h)=>{
    if(!images.has(row.sha256))images.set(row.sha256,(async()=>{
      const bytes=await read(dir,row.name,"image/png",1600000,row.sha256);
      const image=await createImageBitmap(new Blob([bytes],{type:"image/png"}));
      opened.add(image);return image;
    })());
    const image=await images.get(row.sha256);
    if(image.width!==w||image.height!==h)throw new Error("Boot bitmap size mismatch");
    return image;
  };
  const wipe=()=>{for(const image of opened)image.close();opened.clear();images.clear();};
  try {
    const [logo,font,arrow]=await Promise.all(Object.keys(pins).map(meta));
    if(logo.version!==1||logo.symbol!==26||logo.width!==800||logo.height!==600||logo.fps!==30||
      logo.firstFrame!==2||logo.completeFrame!==66||logo.frames?.length!==64||font.schema!==1||
      arrow.symbol!==8||arrow.frames?.length!==14||!Number.isFinite(arrow.group?.width))
      throw new Error("Unexpected boot manifest");
    const crops=[];
    for(let i=0;i<64;i+=8){
      const chunk=await Promise.allSettled(logo.frames.slice(i,i+8).map((row,j)=>{
        if(row.frame!==i+j+2||row.name!=="logo-"+String(row.frame).padStart(2,"0")+".png")throw new Error("Boot frame order");
        return bitmap("stock-first-logo",row,800,600);
      }));
      if(chunk.some(r=>r.status!=="fulfilled"))throw new Error("Missing original logo frame");
      crops.push(...chunk.map(r=>r.value));
    }
    const rest=await Promise.allSettled([
      bitmap("stock-update-font",font.words.UPDATE,144,44),bitmap("stock-update-font",font.words.OK,60,44),
      ...arrow.frames.map(r=>bitmap("stock-update-arrow",r,r.width,r.height))]);
    if(rest.some(r=>r.status!=="fulfilled"))throw new Error("Missing original notice art");
    const [heading,ok,...arrows]=rest.map(r=>r.value);
    const pack=Object.freeze({logo:Object.freeze(crops),heading,ok,groupWidth:arrow.group.width,
      arrow:Object.freeze(arrow.frames.map((r,i)=>Object.freeze({image:arrows[i],x:r.x,y:r.y}))),
      dispose(){if(owned.delete(pack))wipe();}});
    owned.add(pack);return pack;
  }catch{wipe();return null;}
}
