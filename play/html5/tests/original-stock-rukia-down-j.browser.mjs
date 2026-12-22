// Verify the authored actor disappearance, fitted #499 art and actual source PCM.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const p=await browser.newPage({serviceWorkers:"block"});
  await p.route("**/down-j-check",r=>r.fulfill({contentType:"text/html",body:'<canvas width="320" height="200"></canvas><button>Play source cues</button>'}));
  await p.goto(new URL("down-j-check",url).href);
  let bad="";const assets=new Set();
  await p.route("**/assets/**",r=>{
    assets.add(new URL(r.request().url()).pathname);
    if(bad&&r.request().url().endsWith(bad)){
      if(bad.endsWith("png"))return r.fulfill({status:404,body:"Missing"});
      return r.fulfill({contentType:"audio/wav",body:"changed"});
    }
    return r.continue();
  });
  const checked=await p.evaluate(async()=>{
    const {loadOriginalStockRukiaDownJ,isVerifiedOriginalStockRukiaDownJ}=await import("./core/original-stock-rukia-down-j.mjs");
    const pack=await loadOriginalStockRukiaDownJ();if(!isVerifiedOriginalStockRukiaDownJ(pack))throw Error("Original Down+J rejected");
    const ctx=document.querySelector("canvas").getContext("2d",{willReadFrequently:true});ctx.imageSmoothingEnabled=false;
    const stats=[];
    for(const f of [251,257,258,259,260,261,266,267,280]){
      const row=pack.find(f);ctx.clearRect(0,0,320,200);
      if(row.visible)ctx.drawImage(pack.image,row.sx,row.sy,row.sw,row.sh,Math.round(160+row.x),Math.round(125+row.y),row.width,row.height);
      const bytes=ctx.getImageData(0,0,320,200).data;
      const count=bytes.filter((x,i)=>i%4===3&&x>0).length;
      const hash=[...new Uint8Array(await crypto.subtle.digest("SHA-256",bytes))].map(x=>x.toString(16).padStart(2,"0")).join("");
      stats.push([f,pack.hasBody(f),count,hash]);
    }
    const missing=pack.find(250)===undefined&&pack.find(281)===undefined&&pack.hasBody(281)===undefined;
    const audio=new AudioContext(),voices=[];
    document.querySelector("button").onclick=async()=>{
      await audio.resume();
      for(const id of [152,82]){
        const s=audio.createBufferSource();s.buffer=pack.audio[id];s.connect(audio.destination);
        voices.push([id,audio.state,s.buffer.sampleRate,s.buffer.numberOfChannels,s.buffer.length]);
        await new Promise(resolve=>{s.onended=resolve;s.start();});
      }
      await audio.close();pack.dispose();window.proof={voices,retired:!isVerifiedOriginalStockRukiaDownJ(pack)&&!pack.find(266)};
    };
    return {stats,missing};
  });
  assert(checked.missing);
  for(const [frame,body,count] of checked.stats){
    assert.equal(body,frame<257||frame>261);assert.equal(count>0,frame<258||frame>260);
  }
  const hash=f=>checked.stats.find(r=>r[0]===f)[3];
  assert.equal(hash(257),hash(261));assert.notEqual(hash(266),hash(267));
  await p.getByRole("button").click();await p.waitForFunction(()=>window.proof?.retired);
  assert.deepEqual(await p.evaluate(()=>window.proof.voices),[[152,"running",44100,2,18432],[82,"running",22050,1,12691]]);
  for(bad of ["stock-rukia-down-j/rukia.png","rukia-down-j-82.wav","rukia-down-j-152.wav"]){
    assert(await p.evaluate(async()=>!(await (await import("./core/original-stock-rukia-down-j.mjs")).loadOriginalStockRukiaDownJ())));
  }
  const checkTraining=()=>p.evaluate(async()=>{
    const m=await import("./core/original-rukia-training-down-j.mjs");
    const pack=await m.loadOriginalRukiaTrainingDownJ();
    if(!m.isOriginalRukiaTrainingDownJ(pack))return null;
    try{return [pack.dash.read(0).frame,pack.dash.read(18).frame,pack.dash.read(19),pack.dash.audio[18].length];}
    finally{pack.dispose();}
  });
  bad="";assert.deepEqual(await checkTraining(),[1,18,null,17952]);
  assert(![...assets].some(u=>u.includes("/stock-air-dash-fx/")));
  for(bad of ["stock-rukia-down-j/rukia.png","stock-ground-dash-fx/dust.png","rukia-down-j-82.wav"])
    assert.equal(await checkTraining(),null,"Damaged action or ground dash must reject the job");
  console.log(JSON.stringify({counts:checked.stats.map(([f,,n])=>[f,n]),observedAudio:[152,82],corruptOrMissingRejected:3}));
}finally{await browser.close();}
