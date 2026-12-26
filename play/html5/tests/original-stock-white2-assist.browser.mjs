import assert from "node:assert/strict";
import {createRequire} from "node:module";
const url=new URL(process.env.BVN_PREVIEW_URL),{chromium}=createRequire(import.meta.url)("playwright");
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),outside=[],errors=[];p.on("pageerror",e=>errors.push(e.message));
 await p.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():(outside.push(r.request().url()),r.abort()));
 await p.goto(new URL("core/original-stock-white2-assist.mjs",url).href);
 const result=await p.evaluate(async()=>{
  const M=await import("./original-stock-white2-assist.mjs"),g=await M.loadOriginalWhite2Assist();if(!M.isOriginalWhite2Assist(g)||M.isOriginalWhite2Assist({...g}))throw Error("unsigned");
  const c=document.createElement("canvas");c.width=800;c.height=600;document.body.replaceChildren(c);const ctx=c.getContext("2d",{willReadFrequently:true});
  const marks={},sounds=[],seen=[],draw=ctx.drawImage.bind(ctx);let flatten=false;
  ctx.drawImage=function(...a){seen.push(this.globalCompositeOperation);if(flatten)this.globalCompositeOperation="source-over";return draw(...a);};
  function render(f,dir=1,bg=false){ctx.clearRect(0,0,800,600);if(bg){ctx.fillStyle="#995533";ctx.fillRect(0,0,800,600);}
   if(!g.drawActor(ctx,f,400,350,dir))throw Error("render");return ctx.getImageData(0,0,800,600).data;}
  function changes(a,b,fn){let n=0;for(let i=0;i<a.length;i+=4)if(fn(a,b,i))n++;return n;}
  for(let f=1;f<=97;f++){const h=g.marker(f);if(h)(marks[h.id]??=[]).push(f);const a=g.sound(f);if(a)sounds.push([f,a.length,a.sampleRate,a.numberOfChannels,a.getChannelData(0).some(n=>Math.abs(n)>.01)]);}
  const idle=[2,5,6,10,14].map(f=>render(f)),cmp=(a,b)=>changes(a,b,(x,y,i)=>x[i+3]!==y[i+3]||x[i]!==y[i]);
  const idleDelta=idle.slice(1).map(x=>cmp(x,idle[0]));const before=seen.length,normal=render(79,1,true),modes=seen.slice(before);flatten=true;const flat=render(79,1,true);flatten=false;
  const multiplyDifference=cmp(normal,flat),mStart=seen.length;render(84);const stopModes=seen.slice(mStart);
  const left=render(2),right=render(2,-1);let mirrorDiff=0;for(let i=0;i<800*600;i++)if(left[4*i+3]!==right[4*(i+799-2*(i%800))+3])mirrorDiff++;
  const faces=[g.face("small").width,g.face("big").width],bad=g.drawActor(ctx,98,0,0,1)||g.drawActor(ctx,79,0,0,0),hit=[g.marker(40),g.marker(79),g.marker(81)];g.dispose();
  if(g.marker(40)||g.sound(35)||M.isOriginalWhite2Assist(g)||g.drawActor(ctx,79,0,0,1))throw Error("disposed");
  return {sounds,marks,multiplyDifference,modes,stopModes,idleDelta,mirrorDiff,faces,bad,hit};});
 assert.deepEqual(result.sounds,[[35,10944,22050],[62,10944,22050],[77,8640,11025],[79,24768,22050]].map(v=>[...v,1,true]));
 assert.deepEqual(result.marks,{atm1:[40,41],atm2:[61,62,63],atm3:[79,80,81,82]});
 assert.deepEqual(result.faces,[50,245]);assert(!result.bad);assert(result.hit[1].width>result.hit[2].width&&result.hit[1].x<0&&result.hit[2].x>0);
 assert.deepEqual(result.modes,["source-over","multiply"]);assert.deepEqual(result.stopModes,["source-over"]);assert(result.multiplyDifference>200);
 assert(result.idleDelta[0]===0&&result.idleDelta[1]>10&&result.idleDelta[2]>10&&result.idleDelta[3]===0);assert.equal(result.mirrorDiff,0);
 for(const name of ["actor.png","manifest.json","ichigo-white2.png","ichigo-white2-b.png","sound-14.wav","sound-44.wav","sound-45.wav"]){
  let n=0;const path="**/assets/stock-white2-assist/"+name;await p.route(path,r=>{n++;return r.abort();});assert(await p.evaluate(async()=>!(await(await import("./original-stock-white2-assist.mjs")).loadOriginalWhite2Assist())),name);assert(n);await p.unroute(path);
 }
 assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);console.log(JSON.stringify(result));
}finally{await b.close();}
