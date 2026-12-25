import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try {
  const p=await browser.newPage();
  const blank=new URL("assets/stock-rukia-air-j/manifest.json",url);
  await p.goto(blank.href);
  await p.evaluate(()=>{document.body.replaceChildren(); const b=document.createElement("button");b.textContent="Play";b.onclick=()=>{window.ac=new AudioContext();window.ac.resume();};document.body.append(b);});
  await p.locator("button").click();
  const valid=await p.evaluate(async root=>{
    const {loadOriginalStockRukiaAirJ}=await import(root+"original-stock-rukia-air-j.mjs");
    const {loadOriginalStockRukiaAirJAudio}=await import(root+"original-stock-rukia-air-j-audio.mjs");
    const {loadOriginalStockRukiaAirJShadow}=await import(root+"original-stock-rukia-air-j-shadow.mjs");
    const art=await loadOriginalStockRukiaAirJ(),audio=await loadOriginalStockRukiaAirJAudio(),shadow=await loadOriginalStockRukiaAirJShadow(art);
    if(!art||!audio||!shadow)return null;
    const c=new OffscreenCanvas(384,384),ctx=c.getContext("2d",{willReadFrequently:true});
    let cells=0,shadows=0,pixels=0,shadowPixels=0,firstPixels=0;
    function draw(image,cell){
      ctx.clearRect(0,0,384,384);ctx.drawImage(image,cell.sx,cell.sy,cell.sw,cell.sh,192+cell.x,192+cell.y,cell.width,cell.height);
      const rgba=ctx.getImageData(0,0,384,384).data;
      let alpha=0;for(let i=3;i<rgba.length;i+=4)if(rgba[i])alpha++;
      return alpha;
    }
    for(let f=86;f<=99;f++)for(let child=f===86?0:1;child<=(f===86?0:8);child++){
      const n=draw(art.image,art.find(f,child));pixels+=n;cells++;if(f===86)firstPixels=n;
      if(f>=87){shadowPixels+=draw(shadow.image,shadow.find(f,child));shadows++;}
    }
    const started=[];
    for(const b of Object.values(audio.audio)){const node=window.ac.createBufferSource();node.buffer=b;node.connect(window.ac.destination);node.start();started.push([b.sampleRate,b.numberOfChannels,b.length]);}
    art.dispose();shadow.dispose();
    return {cells,shadows,pixels,shadowPixels,firstPixels,started};
  },new URL("core/",url).href);
  assert.equal(valid.cells,105);assert.equal(valid.shadows,104);assert(valid.pixels>10000&&valid.pixels===valid.shadowPixels+valid.firstPixels);assert.deepEqual(valid.started,[[44100,2,13824],[44100,1,5286]]);
  const paths=["stock-rukia-air-j/manifest.json","stock-rukia-air-j/rukia.png","stock-rukia-air-j-audio/manifest.json","stock-rukia-air-j-audio/rukia-air-j-71.wav","stock-rukia-air-j-audio/rukia-air-j-72.wav","stock-rukia-air-j-shadow/manifest.json","stock-rukia-air-j-shadow/rukia.png"];
  for(const path of paths){
    const missing=await browser.newPage(),pattern="**/assets/"+path;
    await missing.route(pattern,r=>r.fulfill({status:404,body:"missing"}));await missing.goto(new URL("assets/stock-rukia-air-j/manifest.json",url).href).catch(()=>{});
    if(path==="stock-rukia-air-j/manifest.json")await missing.goto(new URL("assets/stock-rukia-air-j-audio/manifest.json",url).href);
    const ok=await missing.evaluate(async root=>{
      const {loadOriginalStockRukiaAirJ}=await import(root+"original-stock-rukia-air-j.mjs");
      const {loadOriginalStockRukiaAirJAudio}=await import(root+"original-stock-rukia-air-j-audio.mjs");
      const {loadOriginalStockRukiaAirJShadow}=await import(root+"original-stock-rukia-air-j-shadow.mjs");
      const art=await loadOriginalStockRukiaAirJ(),audio=await loadOriginalStockRukiaAirJAudio(),shadow=await loadOriginalStockRukiaAirJShadow(art);
      art?.dispose();shadow?.dispose();return !!(art&&audio&&shadow);
    },new URL("core/",url).href);
    assert.equal(ok,false,path);await missing.close();
  }
  console.log(JSON.stringify({...valid,missing:paths.length}));
} finally{await browser.close();}
