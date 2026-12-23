// Direct source media audit, separate from the signed forest combat component.
import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(base.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("assets/candidate-dash/neji/manifest.json",base).href);
 const out=await p.evaluate(async()=>{
  const sha=async b=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",b))].map(x=>x.toString(16).padStart(2,"0")).join("");
  const raw=await(await fetch(location.href)).arrayBuffer(),m=JSON.parse(new TextDecoder().decode(raw));
  const bytes=await(await fetch("dash.png")).arrayBuffer(),im=await createImageBitmap(new Blob([bytes],{type:"image/png"}));
  const g=new OffscreenCanvas(im.width,im.height).getContext("2d",{willReadFrequently:true});g.drawImage(im,0,0);const art=[];
  for(const row of m.cells){
   const data=g.getImageData(...row.src).data;let n=0;
   for(let i=0;i<data.length;i+=4)if(data[i+3]){n++;if(row.shape===41&&[90,82,82,255].some((v,j)=>data[i+j]!==v))throw Error("non-source tint");}
   if(await sha(data)!==row.pixels)throw Error("FFDec pixels differ");art.push([row.shape,n]);
  }
  im.close();return {manifest:await sha(raw),atlas:await sha(bytes),dims:[m.width,m.height],art,seq:m.frames.map(i=>i===null?null:m.cells[i].shape),bodies:m.bodies,
    noDynamicShadow:m.offset===null&&Object.keys(m.files).length===1};
 });
 assert.deepEqual(out,{manifest:"1445dd4a4d0fefbcf4336fb7231d43c429579ecc04d100d626e586964128ab51",
  atlas:"2d581ba9ec8896aa06b5acf171df05f4ff468f2450c4832dd9505c0cc41016c6",dims:[43,248],
  art:[[39,1245],[41,693],[14,1150],[16,1171]],seq:[39,41,41,null,null,null,null,41,41,39,39,14,14,16],
  bodies:[true,...Array(8).fill(false),...Array(5).fill(true)],noDynamicShadow:true});console.log(JSON.stringify(out));
}finally{await b.close();}
