// Isolated component on a local origin, not normal game selection or CPU play.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const root=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost","[::1]"].includes(root.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  for(const touch of [false,true]){
    const page=await browser.newPage({hasTouch:touch,viewport:{width:480,height:320},serviceWorkers:"block"});
    await page.goto(new URL("core/original-stock-sasuke-first-j.mjs",root).href);
    await page.evaluate(async touch=>{
      const media=await(await import(location.href)).loadOriginalSasukeFirstJ();
      const {enterSasukeFirstJ,stepSasukeFirstJ}=await import("./stock-sasuke-first-j.mjs");
      const {createStockWalk}=await import("./stock-walk.mjs");
      if(!media)throw Error("missing original Sasuke J1 assets");
      document.body.innerHTML='<button>J</button><canvas width="240" height="160"></canvas>';
      const ctx=document.querySelector("canvas").getContext("2d",{willReadFrequently:true});
      const snd=new OfflineAudioContext(2,30000,44100), events=[],shapes=new Map(),frames=[];
      let held=false,ack=false,s=null,tick=0,stamp=null;
      function sample(e){
        if(!e.isTrusted)return;
        if(touch?(e.pointerType!=="touch"):e.code!=="KeyJ")return;
        held=e.type==="keydown"||e.type==="pointerdown";if(held)ack=true;
      }
      for(const type of (touch?["pointerdown","pointerup","pointercancel"]:["keydown","keyup"]))document.addEventListener(type,sample);
      window.step=()=>{
        if(!s){
          s=enterSasukeFirstJ(createStockWalk("sasuke",{x:100,y:120,facing:touch?-1:1}),{attack:held},{alive:true,grounded:true});
          if(!s)return null;
        }else s=stepSasukeFirstJ(s,{animation:++tick%2===0,input:{attack:held}});
        if(s.pose==="attack"){
          ctx.clearRect(0,0,240,160);
          if(!media.draw(ctx,s.frame,s.x,s.y,s.facing))throw Error("missing original shot");
          const bytes=ctx.getImageData(0,0,240,160).data;
          if(!bytes.some((v,i)=>i%4===3&&v>0))throw Error("empty displayed shot");
          // Inspect the unscaled authored cel, independent of X motion/facing.
          const draw=ctx.drawImage.bind(ctx);
          ctx.drawImage=(img,sx,sy,sw,sh)=>{stamp=[sx,sy,sw,sh];ctx.resetTransform();ctx.clearRect(0,0,240,160);return draw(img,sx,sy,sw,sh,0,0,sw,sh);};
          media.draw(ctx,s.frame,0,0,1);delete ctx.drawImage;
          const id=stamp.join(":");
          if(!shapes.has(id)){
            const alpha=ctx.getImageData(0,0,stamp[2],stamp[3]).data.filter((_,i)=>i%4===3);
            shapes.set(id,crypto.subtle.digest("SHA-256",alpha).then(b=>[...new Uint8Array(b)].map(n=>n.toString(16).padStart(2,"0")).join("")));
          }
          if(s.soundId){
            const n=snd.createBufferSource();n.buffer=media.sound(s.soundId);n.connect(snd.destination);
            const offset=(s.frame-161)*1470;n.start(offset/44100);
            events.push([s.frame,s.soundId,n.buffer.numberOfChannels,n.buffer.length,offset]);
          }
        }
        frames.push(s.frame);return s.frame;
      };
      window.finish=async()=>{
        const rendered=await snd.startRendering();
        const energy=(a,b)=>rendered.getChannelData(0).slice(a,b).reduce((n,v)=>n+v*v,0);
        const before=energy(0,4410),mixed=energy(4410,23000);
        const zero=media.draw(ctx,178,0,0,1),pos=s.x;media.dispose();
        return {ack,events,shapes:await Promise.all(shapes.values()),frames,before,mixed,zero,pos,
          disposed:media.draw(ctx,161,0,0,1)||media.sound(50)!==null};
      };
    },touch);
    const button=page.getByText("J",{exact:true});const pt=await button.boundingBox();
    const cdp=touch?await page.context().newCDPSession(page):null;
    if(touch)await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:pt.x+5,y:pt.y+5}]});
    else await page.keyboard.down("j");
    assert.equal(await page.evaluate(()=>window.step()),161);
    if(touch)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else await page.keyboard.up("j");
    const r=await page.evaluate(async()=>{for(let i=0;i<34;i++)window.step();return window.finish();});
    assert.equal(r.ack,true);assert.equal(r.frames.at(-1),1);assert.deepEqual(r.shapes,[
      "4ec7ecdfe8236c09c37e78e106f77e7585844c8fe01f4da3870900e7a86a459b","a2076671993ab274cafc884d48c119419768264ad6225a5d8a4bc63e972ff24b",
      "7e7b9a2f3ba1a05738e998d21ab7a1959ad8d8f9832171d4aca9195f4e081192","c0e2a2bfe5291245614c7212f9614e921dfa8da4c4c9c9443d39fd7e373d1d4c",
      "5d874d5eaac61257393dfe4e1c746894b5917455f803d11f91e6234cbc2b994d","eae5b35b59138f468279d2135faf9294596cd817e7abf5a8d240bf1a3e8eb568"]);
    assert.deepEqual(r.events,[[164,50,2,11520,4410],[165,53,1,8064,5880]]);
    assert.equal(r.before,0);assert(r.mixed>1);assert.equal(r.zero,false);assert.equal(r.disposed,false);
    assert(Math.abs(r.pos-(touch?73.6:126.4))<1e-10);
    console.log(JSON.stringify({input:touch?"touch":"keyboard",events:r.events,shapes:r.shapes.length,mixed:r.mixed,idleX:r.pos}));await page.close();
  }
  for(const file of ["manifest.json","first-j.png","sound-50.wav","sound-53.wav"]){
    const page=await browser.newPage({serviceWorkers:"block"});
    await page.route("**/stock-sasuke-first-j/"+file,route=>route.fulfill({contentType:file.endsWith("wav")?"audio/wav":file.endsWith("png")?"image/png":"application/json",body:"broken bytes"}));
    await page.goto(new URL("core/original-stock-sasuke-first-j.mjs",root).href);
    assert.equal(await page.evaluate(async()=>(await import(location.href)).loadOriginalSasukeFirstJ()),null);await page.close();
  }
}finally{await browser.close();}
