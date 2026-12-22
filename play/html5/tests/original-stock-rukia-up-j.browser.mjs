// Actual canvas registration/opacity, borrowed PCM, and closed failure paths.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const page=await browser.newPage({serviceWorkers:"block"});
  let bad="";const paths=new Set();
  await page.route("**/up-j-check",route=>route.fulfill({contentType:"text/html",body:'<canvas width="400" height="300"></canvas><button>Play source cues</button>'}));
  await page.route("**/assets/**",r=>{
    const path=new URL(r.request().url()).pathname;paths.add(path);
    if(bad&&path.endsWith(bad)){
      if(bad.endsWith(".json"))return r.fulfill({contentType:"application/json",body:"{}"});
      return r.fulfill({status:404,body:"missing"});
    }
    return r.continue();
  });
  await page.goto(new URL("up-j-check",url).href);
  const stats=await page.evaluate(async()=>{
    const m=await import("./core/original-stock-rukia-up-j.mjs"),p=await m.loadOriginalStockRukiaUpJ();
    if(!m.isOriginalStockRukiaUpJ(p))throw Error("Missing signed Up+J body, color, or contact");
    const ctx=document.querySelector("canvas").getContext("2d",{willReadFrequently:true});
    ctx.imageSmoothingEnabled=false;
    function paint(image,c){
      ctx.clearRect(0,0,400,300);ctx.drawImage(image,c.sx,c.sy,c.sw??c.width,c.sh??c.height,
        Math.round(180+c.x),Math.round(165+c.y),c.width,c.height);
      return ctx.getImageData(0,0,400,300).data;
    }
    const cols=[];
    for(const [f,ch] of [[306,2],[307,3],[308,4],[309,5],[310,6],[311,0],[316,0]]){
      const a=paint(p.actor.image,p.actor.find(f,ch)),b=paint(p.shadow.image,p.shadow.find(f,ch));
      let colored=0,alphaDeltas=0,count=0;
      for(let i=0;i<a.length;i+=4){
        if(a[i+3])count++;
        if(a[i+3]!==b[i+3])alphaDeltas++;
        if(b[i+3]&&(b[i+1]>a[i+1]||b[i+2]>a[i+2]))colored++;
      }
      cols.push({f,count,colored,alphaDeltas});
    }
    const frames=[0,1,2,3,4,5,6,7,8,9,10].map(age=>{
      const {cell,image}=p.readImpact(age);const bytes=paint(image,cell);
      return [age,cell.sourceFrame,bytes.filter((v,i)=>i%4===3&&v>0).length];
    });
    const boundaries=!!p.actor.find(302,0)&&!!p.actor.find(328,0)&&!p.actor.find(329,0)&&!p.actor.find(306,0)&&
      !p.shadow.find(305,0)&&!p.shadow.find(317,0)&&!p.shadow.find(307,9)&&!p.readImpact(11);
    // Now drive the authored view with genuine sampled-world receipts. No fake
    // start event: verify it captures first, fades after F317 and finally retires.
    const {createRukiaUpJShadowView}=await import("./core/stock-rukia-up-j-shadow-view.mjs");
    const {createStockRukiaNarutoPractice,stepStockRukiaNarutoPractice}=await import("./core/stock-rukia-naruto-practice.mjs");
    const shadow=createRukiaUpJShadowView(p);let state=createStockRukiaNarutoPractice({training:true,allowUpJ:true});
    const trail=[];let sawTrail=false,afterEnd=false,lastSamples=[];
    for(let i=0;i<120;i++){
      const pulse=i%2===0;
      shadow.advance(pulse,state.p1);
      const next=stepStockRukiaNarutoPractice(state,{p1:i===4?{up:true,attack:true}:{}},{animation:pulse});
      state=next.state;shadow.consume(next.receipt);
      const view=shadow.read(),samples=view.paintOrder;
      if(samples.length){
        if(samples.some((r,n)=>n&&r.id>=samples[n-1].id))throw Error("Incorrect back-to-front order");
        ctx.clearRect(0,0,400,300);ctx.save();ctx.translate(160-state.p1.x,180-state.p1.y);
        shadow.draw(ctx);ctx.restore();
        const pixels=ctx.getImageData(0,0,400,300).data;
        // Original double subtraction can leave a sub-quantum final alpha.
        if(samples.some(r=>r.alpha>1/255)&&!pixels.some((v,k)=>k%4===3&&v>0))throw Error("Visible afterimage not painted");
        for(const r of samples)if(!lastSamples.includes(r.id))trail.push([r.sourceFrame,r.childFrame,Math.round(r.alpha*100)]);
        sawTrail=true;if(!view.active)afterEnd=true;
      }
      lastSamples=samples.map(r=>r.id);
    }
    const faded=sawTrail&&afterEnd&&!shadow.read().retained&&!shadow.read().paintOrder.length;
    p.dispose();
    return {cols,frames,boundaries,trail,faded,retired:!m.isOriginalStockRukiaUpJ(p)&&!p.actor.find(306,2)};
  });
  assert(stats.boundaries&&stats.retired&&stats.faded);
  assert(stats.trail.length>=3&&stats.trail.every(([f,c,percent])=>f>=306&&f<317&&c>=0&&c<=8&&percent===70));
  assert.equal(paths.size,6,"The W+J resource must not fetch Air J, J3, Down+J, cue copies, or unrelated effects");
  for(const row of stats.cols){assert.equal(row.alphaDeltas,0);assert(row.colored>100&&row.count>300);}
  assert.equal(new Set(stats.cols.map(r=>r.count)).size,6,"Five different slash child cels and plain postslash");
  assert.deepEqual(stats.frames.map(r=>r[1]),[1,1,1,3,3,5,5,7,7,9,9]);
  assert(stats.frames.every(r=>r[2]>0));
  await page.evaluate(async()=>{
    const [down,j3,naruto]=await Promise.all([
      (await import("./core/original-stock-rukia-down-j.mjs")).loadOriginalStockRukiaDownJ(),
      (await import("./core/original-stock-rukia-j3-audio.mjs")).loadOriginalStockRukiaJ3Audio(),
      (await import("./core/original-naruto-j1-fx.mjs")).loadOriginalNarutoJ1Fx({expectedManifestSha256:"feec9939c19ee59917a74f9b1aa4f7b602f6f0986904d207b68bedea94bcf946"}),
    ]);
    const ac=new AudioContext(),out=[];
    document.querySelector("button").onclick=async()=>{
      await ac.resume();const when=ac.currentTime;
      const finished=[];
      for(const [id,buffer] of [[152,down.audio[152]],[143,j3[143]],[3,naruto.audio.hit]]){
        const s=ac.createBufferSource();s.buffer=buffer;s.connect(ac.destination);
        out.push([id,buffer.sampleRate,buffer.numberOfChannels,buffer.length,ac.state]);finished.push(new Promise(resolve=>s.onended=resolve));s.start(when);
      }
      await Promise.all(finished);await ac.close();down.dispose();naruto.dispose();window.completed=out;
    };
  });
  await page.getByRole("button").click();await page.waitForFunction(()=>window.completed?.length===3);
  assert.deepEqual(await page.evaluate(()=>window.completed),[[152,44100,2,18432,"running"],[143,22050,2,8261,"running"],[3,22050,1,16128,"running"]]);
  for(bad of ["stock-rukia-up-j/manifest.json","stock-rukia-up-j/rukia.png","stock-rukia-up-j-shadow/rukia.png","stock-light-magic-hit-effects/light-magic-hit.png"]){
    assert.equal(await page.evaluate(async()=>(await import("./core/original-stock-rukia-up-j.mjs")).loadOriginalStockRukiaUpJ()),null);
  }
  // Establish a good normal seat first, to exclude an unrelated missing dependency.
  bad="";
  const normalSeat=()=>page.evaluate(async()=>{
    const {loadOriginalRukiaTrainingResource,isOriginalRukiaTrainingResource}=await import("./core/original-rukia-training-resources.mjs");
    const result=await loadOriginalRukiaTrainingResource({id:"rukia",seat:1});
    if(!result)return false;
    try{return isOriginalRukiaTrainingResource(result.rukia);}finally{result.rukia.dispose();}
  });
  assert.equal(await normalSeat(),true);
  // The missing afterimage must reject admission of the complete normal seat.
  bad="stock-rukia-up-j-shadow/rukia.png";
  assert.equal(await normalSeat(),false);
  console.log(JSON.stringify({frames:stats.cols,impact:stats.frames.map(r=>r[1]),trail:stats.trail,played:[152,143,3],forgedOrMissingRejected:4,normalSeatClosed:true}));
}finally{await browser.close();}
