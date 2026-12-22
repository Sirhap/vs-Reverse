import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("assets/stock-sai-speed/manifest.json",url).href);
 const obj=await p.evaluate(async url=>{
  const {loadSaiSpeedMedia}=await import(new URL("core/original-stock-sai-speed.mjs",url)),s=await loadSaiSpeedMedia();
  const cv=document.createElement("canvas");cv.width=200;cv.height=190;const ctx=cv.getContext("2d",{willReadFrequently:true});
  function show(kind,age){ctx.clearRect(0,0,200,190);const ok=s.draw(ctx,kind,age,100,160,-1),d=ctx.getImageData(0,0,200,190).data;let n=0,blue=0;
   for(let i=0;i<d.length;i+=4)if(d[i+3]){n++;if(d[i+2]>d[i]&&d[i+2]>d[i+1])blue++;}return [ok,n,blue];}
  const data={a:show("grant",0),b:show("grant",16),c:show("sustain",0),d:show("sustain",6),face:[s.face.width,s.face.height]};s.dispose();return data;
 },url.href);
 assert(obj.a[0]&&obj.a[2]>10);assert.deepEqual(obj.b,[false,0,0]);assert(obj.c[0]&&obj.c[2]>10);assert.notDeepEqual(obj.c,obj.d);assert.deepEqual(obj.face,[50,48]);
 console.log(JSON.stringify(obj));
}finally{await b.close();}
