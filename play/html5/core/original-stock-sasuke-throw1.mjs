// F2/#548 only. The last six shapes are the same ones in signed J3, but
// their source placements differ by five twips; don't substitute the J3 pose.
import {isOriginalSasukeThirdJ} from "./original-stock-sasuke-third-j.mjs";
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const root=new URL("../assets/stock-sasuke-throw1/",import.meta.url),owned=new WeakSet();
const pin="bc5ee6c88abcf54db56e36311a6fba26179f1f68c59f49d76122d6316a899d71";
export const isOriginalSasukeThrow1=p=>owned.has(p)&&p.valid();
async function read(path,type,limit,sha){
 const b=await readWinnerAssetBytes(new URL(path,root),type,limit);
 if(await winnerDigest(b)!==sha)throw Error("Original Sasuke throw-1 asset mismatch");
 return b;
}
export async function loadOriginalSasukeThrow1(j3){
 if(!isOriginalSasukeThirdJ(j3))return null;
 let image=null;
 try{
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",2048,pin)));
  const art=m.catchArt,src=await read(art.path,"image/png",4096,art.sha256);
  image=await createImageBitmap(new Blob([src],{type:"image/png"}));
  if(image.width!==70||image.height!==82||!isOriginalSasukeThirdJ(j3))throw Error("Incomplete Sasuke grab art");
  function frameOK(f){return Number.isInteger(f)&&f>=487&&f<=501;}
  const pack=Object.freeze({valid:()=>!!image&&isOriginalSasukeThirdJ(j3),
   draw(ctx,f,x,y,facing){
    if(!pack.valid()||!frameOK(f)||![x,y].every(Number.isFinite)||![1,-1].includes(facing))return false;
    const jf=m.sharedJ3[f-487];
    if(jf!==null)return j3.draw(ctx,jf,x+m.sharedX*facing,y,facing);
    ctx.save();ctx.translate(x,y);ctx.scale(facing,1);ctx.drawImage(image,...art.origin,...art.size);ctx.restore();return true;
   },
   soundAt(f){return pack.valid()&&f===492?j3.sound(118):null;},
   // #6/#5 BDMN/ATM affine is axis-aligned; preserve fractional outer scale.
   area(f,x,y,facing,name){
    if(!pack.valid()||!frameOK(f)||![x,y].every(Number.isFinite)||![1,-1].includes(facing))return null;
    const mt=name==="bdmn"?m.body:name===((f===488||f===489)?"sh1atm":"sh12atm")?m.marker[f]:null;
    if(!mt)return null;
    const [a,,,d,dx,dy]=mt,od=m.outer[3],lx=(m.outer[4]+dx)/20,ly=(m.outer[5]+od*dy/65536)/20,
     width=a*1319/65536/20,height=d*810*od/65536**2/20;
    return Object.freeze({x:x+(facing===1?lx:-lx-width),y:y+ly,width,height});
   },
   dispose(){owned.delete(pack);image?.close();image=null;}
  });
  owned.add(pack);return pack;
 }catch{image?.close();return null;}
}
