// Model the two fighter events at the callback boundary; the death kernel tests own callback #19.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(root.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const page=await browser.newPage();await page.goto(new URL("offline-shell.txt",root).href);await page.mouse.click(10,10);
  const rows=await page.evaluate(async root=>{
    const mod=n=>import(new URL("core/"+n+".mjs",root)),[{createZhao3KoFx},{loadOriginalZhao3ContactFx},{loadOriginalGroundKoFx},
      {loadNarutoZhao3FloorMedia}]=await Promise.all(["stock-zhao3-ko-fx","original-zhao3-contact-fx","original-ground-ko-fx","stock-naruto-zhao3-floor"].map(mod));
    const [contactPack,koPack,floorPack]=await Promise.all([loadOriginalZhao3ContactFx(),loadOriginalGroundKoFx(),loadNarutoZhao3FloorMedia()]);
    const audio=new AudioContext();await audio.resume();
    const rows=[];
    for(const [i,ground,busyWhenDue] of [[0,true,false],[1,false,false],[2,true,true]]){
      let log=[],draws=0,busy=!busyWhenDue;
      function player(pack){return id=>{const s=audio.createBufferSource();s.buffer=pack.audio[id];s.connect(audio.destination);s.start();log.push(id);};}
      const hit={kind:"ko",sourceAction:"naruto-zhao3",sourceFrame:496+i,id:"zh3",hpAfter:0,hitType:1,
        attacker:"p2",target:"p1",hitCenter:{x:130,y:133}};
      const loser={id:"ichigo",slot:"p1",x:135,y:175};
      const fx=createZhao3KoFx({contactPack,koPack,floorPack,ownsFatal:h=>h===hit,isEffectLaneClear:()=>true,
        isIchigoVoiceBusy:()=>busy,playEffect:player(contactPack),playKo:player(koPack),playFloor:player(floorPack),
        random(){draws++;return .5;}});
      if(!fx.begin(hit,loser))throw Error("mid was not admitted");
      const f=fx.witness().effects,cv=document.createElement("canvas");cv.width=800;cv.height=600;
      const ctx=cv.getContext("2d");fx.drawWorld(ctx);if(!ctx.getImageData(0,0,800,600).data.some(v=>v))throw Error("empty scene");
      ctx.clearRect(0,0,800,600);fx.drawShine(ctx);const white=ctx.getImageData(0,0,1,1).data[3];
      for(let j=0;j<18;j++)fx.advance(true);const first=log.slice();busy=busyWhenDue;
      const floor=(id,sound,shakeY)=>fx.floor({type:"floor-impact",symbolId:id,soundId:sound,shakeY,x:135,y:570});
      if(ground&&!floor(261,22,4))throw Error("direct low floor missing");
      if(!fx.deathVoice(loser)||fx.deathVoice(loser))throw Error("late voice replay");
      if(!ground&&(!floor(543,16,6)||!floor(261,22,2)))throw Error("normal air death floors missing");
      if(floor(261,22,4)||floor(261,22,2))throw Error("repeated floor cue");
      rows.push({first,log,white,draws,films:f.map(q=>[q.source,q.rotation])});
    }
    contactPack.dispose();floorPack.dispose();await audio.close();return rows;
  },root.href);
  for(const r of rows){assert.deepEqual(r.first,[27,2218]);assert.deepEqual(r.films,[[519,180],[217,0]]);assert(r.white===127||r.white===128);}
  assert.deepEqual(rows.map(r=>r.log),[[27,2218,22,4],[27,2218,4,16,22],[27,2218,22]]);
  assert.deepEqual(rows.map(r=>r.draws),[2,2,1]);console.log(JSON.stringify(rows));
}finally{await browser.close();}
