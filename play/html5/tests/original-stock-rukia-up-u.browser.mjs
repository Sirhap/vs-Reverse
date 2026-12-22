// Registered #499 frames, original SWF StartSounds, and already signed victim/effect media.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const p=await browser.newPage({serviceWorkers:"block"});
  let bad="";const requests=new Set();
  await p.route("**/up-u-check",r=>r.fulfill({contentType:"text/html",body:'<canvas width="460" height="380"></canvas><button>Play original cues</button>'}));
  await p.route("**/assets/**",r=>{
    const path=new URL(r.request().url()).pathname;requests.add(path);
    if(bad&&path.endsWith(bad)){
      if(bad.endsWith(".json"))return r.fulfill({contentType:"application/json",body:"{}"});
      return r.fulfill({status:404,body:"Missing"});
    }
    return r.continue();
  });
  await p.goto(new URL("up-u-check",url).href);
  const frames=await p.evaluate(async()=>{
    const m=await import("./core/original-stock-rukia-up-u.mjs"),art=await m.loadOriginalStockRukiaUpU();
    if(!m.isOriginalStockRukiaUpU(art))throw Error("Signed Up+U rejected");
    const ctx=document.querySelector("canvas").getContext("2d",{willReadFrequently:true});ctx.imageSmoothingEnabled=false;
    const rows=[];
    for(let f=440;f<=469;f++){
      const c=art.find(f);ctx.clearRect(0,0,460,380);
      ctx.drawImage(art.image,c.sx,c.sy,c.sw,c.sh,Math.round(160+c.x),Math.round(240+c.y),c.width,c.height);
      const rgba=ctx.getImageData(0,0,460,380).data;
      const hash=[...new Uint8Array(await crypto.subtle.digest("SHA-256",rgba))].map(v=>v.toString(16).padStart(2,"0")).join("");
      rows.push({f,layers:c.layers,pixels:rgba.filter((v,k)=>k%4===3&&v>0).length,hash});
    }
    if(art.find(439)||art.find(470)||m.isOriginalStockRukiaUpU({...art}))throw Error("Forged art or callback frame rendered");
    art.dispose();if(art.find(440)||m.isOriginalStockRukiaUpU(art))throw Error("Disposed art remained");
    return rows;
  });
  assert.equal(requests.size,2,"Up+U must not request a second cue/victim/effect pack");
  assert(frames.every(r=>r.pixels>300));
  const frame=n=>frames[n-440];
  assert.deepEqual([445,446,447,448,449].map(n=>frame(n).layers),[
    [[23,255]],[[23,257],[24,258]],[[23,257],[24,259]],[[24,261]],[[24,263]],
  ]);
  assert.equal(new Set([444,445,446,447,448,449].map(n=>frame(n).hash)).size,6);
  assert.equal(frame(461).hash,frame(469).hash);
  const reaction=await p.evaluate(async()=>{
    const {loadOriginalRukiaTrainingSkill,isOriginalRukiaTrainingSkill}=await import("./core/original-rukia-training-skill.mjs");
    const skill=await loadOriginalRukiaTrainingSkill();if(!isOriginalRukiaTrainingSkill(skill))throw Error("Missing verified shared pack");
    const ctx=document.querySelector("canvas").getContext("2d",{willReadFrequently:true});ctx.imageSmoothingEnabled=false;
    function shown(row){
      if(!row?.cell)throw Error("Missing signed reaction cel");
      const {image,cell:c}=row;ctx.clearRect(0,0,460,380);
      ctx.drawImage(image,c.sx,c.sy,c.sw??c.width,c.sh??c.height,160+c.x,240+c.y,c.width??c.sw,c.height??c.sh);
      return ctx.getImageData(0,0,460,380).data.some((v,k)=>k%4===3&&v>0);
    }
    const flight=Array.from({length:10},(_,i)=>shown(skill.victimCell(1046,i+1)));
    if(skill.victimCell(1046,0)||skill.victimCell(1046,11))throw Error("Non-source fly subframe");
    const recovery=[1033,1051,1052,1061,1070,1079,1080,1081,1082,1083,1084,1085].map(f=>shown(skill.victimCell(f)));
    const impact=shown(skill.readImpact(1))&&shown(skill.readImpact(15))&&skill.readImpact(16)===null;
    const floors=["normal-floor","low-floor"].map(type=>shown(skill.readFloor(type,1)));
    const ac=new AudioContext();
    document.querySelector("button").onclick=async()=>{
      await ac.resume();const played=[];
      for(const id of [77,82,1,6,16,22]){
        const s=ac.createBufferSource(),b=s.buffer=skill.audio[id];s.connect(ac.destination);
        played.push([id,b.sampleRate,b.numberOfChannels,b.length,ac.state]);
        await new Promise(resolve=>{s.onended=resolve;s.start();});
      }
      await ac.close();skill.dispose();window.finished=played;
    };
    return {flight,recovery,impact,floors};
  });
  assert(reaction.flight.every(Boolean)&&reaction.recovery.every(Boolean)&&reaction.impact&&reaction.floors.every(Boolean));
  await p.getByRole("button").click();await p.waitForFunction(()=>window.finished?.length===6);
  const played=await p.evaluate(()=>window.finished);
  assert.deepEqual(played.map(r=>r.slice(0,4)),[[77,44100,2,25344],[82,22050,1,11291],[1,22050,1,10944],[6,11025,1,9216],[16,22050,1,26262],[22,22050,1,15296]]);
  assert(played.every(r=>r[4]==="running"));
  for(bad of ["stock-rukia-up-u/manifest.json","stock-rukia-up-u/rukia.png"]){
    assert.equal(await p.evaluate(async()=>(await import("./core/original-stock-rukia-up-u.mjs")).loadOriginalStockRukiaUpU()),null);
  }
  for(bad of ["rukia-ground-u-82.wav","stock-naruto-ground-u-extra/naruto.png","garra-type5-hit.wav"]){
    assert.equal(await p.evaluate(async()=>(await import("./core/original-rukia-training-skill.mjs")).loadOriginalRukiaTrainingSkill()),null);
  }
  const normalSeat=()=>p.evaluate(async()=>{
    const {loadOriginalRukiaTrainingResource,isOriginalRukiaTrainingResource}=await import("./core/original-rukia-training-resources.mjs");
    const m=await import("./core/original-stock-rukia-up-u.mjs");
    const result=await loadOriginalRukiaTrainingResource({id:"rukia",seat:1});
    if(!result)return false;
    try{return isOriginalRukiaTrainingResource(result.rukia)&&m.isOriginalStockRukiaUpU(result.rukia.upU);}
    finally{result.rukia.dispose();}
  });
  bad="";assert.equal(await normalSeat(),true);
  for(bad of ["stock-rukia-up-u/rukia.png","stock-naruto-ground-u-extra/naruto.png","rukia-ground-u-82.wav"])
    assert.equal(await normalSeat(),false,"Missing Up+U composite or an actual shared dependency must close the ordinary seat");
  console.log(JSON.stringify({art:frames.length,layerPixels:[444,445,446,447,448,449].map(n=>[n,frame(n).pixels]),
    flySubframes:10,recoveryFrames:12,actualAudio:played.map(r=>r[0]),badRejected:5,normalSeatBadRejected:3}));
}finally{await browser.close();}
