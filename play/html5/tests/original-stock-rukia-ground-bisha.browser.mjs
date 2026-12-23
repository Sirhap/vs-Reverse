// Component test. Not a playable ground I; the normal entry is verified separately.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const p=await browser.newPage({serviceWorkers:"block"});
  let fail=null;const requested=new Set();
  await p.route("**/ground-bisha-check",r=>r.fulfill({contentType:"text/html",body:'<canvas width="450" height="300"></canvas><button>Play</button>'}));
  await p.route("**/assets/**",r=>{
    const path=new URL(r.request().url()).pathname;requested.add(path);
    if(fail?.path===path)return fail.missing?r.abort():r.fulfill({status:200,contentType:path.endsWith(".png")?"image/png":path.endsWith(".wav")?"audio/wav":"application/json",body:"{}"});
    return r.continue();
  });
  await p.goto(new URL("ground-bisha-check",url).href);
  const result=await p.evaluate(async()=>{
    const m=await import("./core/original-stock-rukia-ground-bisha.mjs"),pack=await m.loadOriginalStockRukiaGroundBisha();window.m=m;
    if(!m.isOriginalStockRukiaGroundBisha(pack)||m.isOriginalStockRukiaGroundBisha({...pack}))throw Error("unsigned media");
    const canvas=document.querySelector("canvas"),ctx=canvas.getContext("2d",{willReadFrequently:true});
    const counts=[],regs=[];for(let f=543;f<=625;f++){
      const c=pack.find(f);ctx.clearRect(0,0,450,300);ctx.drawImage(pack.image,c.sx,c.sy,c.sw,c.sh,180+c.x,180+c.y,c.sw,c.sh);
      counts.push(ctx.getImageData(0,0,450,300).data.filter((v,i)=>i%4===3&&v>0).length);regs.push(c.placementTwips[1]);
    }
    ctx.clearRect(0,0,450,300);ctx.drawImage(pack.face,0,0,254,180);
    const portrait=ctx.getImageData(0,0,254,180).data.filter((v,i)=>i%4===3&&v>0).length;
    document.querySelector("button").onclick=async()=>{
      const a=new AudioContext();await a.resume();let t=a.currentTime+.01;const actual=[];
      for(const id of [8,284,285,82]){
        const s=a.createBufferSource();s.buffer=pack.sound(id);s.connect(a.destination);s.start(t);actual.push([id,s.buffer.length,s.buffer.numberOfChannels]);t+=s.buffer.duration;
        if(id===82)s.onended=async()=>{await a.close();pack.dispose();window.done={actual,closed:!m.isOriginalStockRukiaGroundBisha(pack)&&!pack.sound(8)&&!pack.find(543)};};
      }
    };
    return {count:counts.length,min:Math.min(...counts),regs:[regs[48],regs[49]],portrait,bounds:[pack.find(542),pack.find(626)].every(x=>!x)};
  });
  assert.equal(result.count,83);assert(result.min>300&&result.portrait>500&&result.bounds);assert.deepEqual(result.regs,[-1326,-1324]);
  await p.locator("button").click();await p.waitForFunction(()=>window.done);
  const done=await p.evaluate(()=>window.done);assert(done.closed);assert.deepEqual(done.actual,[[8,13248,1],[284,55296,2],[285,48288,2],[82,11291,1]]);
  const paths=[...requested];assert.equal(paths.length,8);
  for(const path of paths)for(const missing of [false,true]){
    fail={path,missing};assert.equal(await p.evaluate(async()=>await window.m.loadOriginalStockRukiaGroundBisha()===null),true,path);
  }
  console.log(JSON.stringify({result,played:done.actual,rejected:2*paths.length}));
}finally{await browser.close();}
