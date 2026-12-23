// Independent component, not a substitute for a normal selection/CPU fight.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost","[::1]"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 for(const failure of ["","manifest.json","movement.png"]){
  const p=await browser.newPage({serviceWorkers:"block"});
  if(failure)await p.route("**/stock-sasuke-movement/"+failure,r=>r.fulfill({contentType:failure.endsWith("png")?"image/png":"application/json",body:"corrupt"}));
  await p.goto(new URL("core/original-stock-sasuke-movement.mjs",url).href);
  const result=await p.evaluate(async()=>{
   const pack=await(await import(location.href)).loadOriginalSasukeMovement();if(!pack)return null;
   const c=document.createElement("canvas");c.width=240;c.height=200;const ctx=c.getContext("2d",{willReadFrequently:true});
   let actual;const draw=ctx.drawImage.bind(ctx);ctx.drawImage=(img,...args)=>{actual=img;return draw(img,...args);};
   let count=0;
   for(const f of [1,...Array.from({length:13},(_,i)=>10+i),...Array.from({length:26},(_,i)=>52+i)]){
    for(let child=0;child<=8;child++)if(pack.row(f,child)){
     ctx.clearRect(0,0,240,200);if(!pack.draw(ctx,f,child,120,120,-1))throw Error("missing cel");
     if(!ctx.getImageData(0,0,240,200).data.some((v,i)=>i%4===3&&v>0))throw Error("blank cel");count++;
    }
   }
   const alpha=[];
   for(const [f,ch] of [[1,1],[10,0],[57,3],[62,1]]){
    const r=pack.row(f,ch);ctx.clearRect(0,0,240,200);draw(actual,r.sx,r.sy,r.sw,r.sh,0,0,r.sw,r.sh);
    const a=ctx.getImageData(0,0,r.sw,r.sh).data.filter((v,i)=>i%4===3);
    alpha.push([...new Uint8Array(await crypto.subtle.digest("SHA-256",a))].map(n=>n.toString(16).padStart(2,"0")).join(""));
   }
   const l=pack.bodyArea(57,0,0,-1),r=pack.bodyArea(57,0,0,1);
   const denied=[pack.draw(ctx,57,0,0,0,1),pack.draw(ctx,23,0,0,0,1),pack.bodyArea(78,0,0,1)];
   pack.dispose();denied.push(pack.draw(ctx,1,1,0,0,1));return {count,alpha,l,r,denied};
  });
  if(failure)assert.equal(result,null);
  else{
   assert.equal(result.count,92);assert.deepEqual(result.denied,[false,false,null,false]);
   assert.deepEqual(result.alpha,["2edb673bd44f3f2028aab01b7de3ec1801b20611593b7e5bed295aacd640ec6e","f5ad9209a40aaf7cd1281be87724d72c90e4948bf3629ce3c87c27d93efc4d9a","33e5f7cbec2f5696daea1943989c83ce6772ca1e18b5c91518d61cd0fe45583b","02eb647f16b14cd34f80f764cd331e167111efdda2e24a2871d9e28c8bbd6589"]);
   assert.equal(result.r.x,-11.35);assert.equal(result.l.x,-result.r.x-result.r.width);
   assert.equal(result.r.y,(-454-638*65582/65536)/20);
  }
  console.log(JSON.stringify({failure,result}));await p.close();
 }
}finally{await browser.close();}
