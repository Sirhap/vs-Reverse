// Persisted OPTION values seeded as an already-applied fixture; fully physical CPU path.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("mode","cpu-cold");
url.searchParams.set("touch-menu","original");
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:"block"});
  await context.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());
  const p=await context.newPage();
  await p.addInitScript(()=>{
    if(!localStorage.getItem("bvn33-native-private-volumes")){
      localStorage.setItem("bvn33-native-private-volumes",JSON.stringify({soundVolume:0,bgmVolume:.5}));
    }
    const edges=new WeakMap(),connect=AudioNode.prototype.connect;
    AudioNode.prototype.connect=function(target,...args){
      if(target instanceof AudioNode) edges.set(this,[...(edges.get(this)??[]),target]);
      return Reflect.apply(connect,this,[target,...args]);
    };
    const gainPaths=(node,seen=new Set(),gain=1)=>{
      if(seen.has(node))return [];
      if(node instanceof AudioDestinationNode)return [gain];
      if(node instanceof GainNode)gain*=node.gain.value;
      return (edges.get(node)??[]).flatMap(child=>gainPaths(child,new Set([...seen,node]),gain));
    };
    const sound=[],audio=AudioBufferSourceNode.prototype;
    const play=audio.start,halt=audio.stop;
    const classify=n=>{
      const a=n.buffer;
      if(a?.sampleRate===16000&&a.numberOfChannels===2){
        if(a.length===929088)return "select";
        if(a.length===991872)return "loading";
        if(a.length===770688)return "naruto";
      }
      if(a?.numberOfChannels===1&&a.sampleRate===44100&&a.length===8064)return "cpu-swing";
      if(a?.numberOfChannels===1&&a.sampleRate===22050&&a.length===16128)return "cpu-hit";
      return null;
    };
    audio.start=function(...args){const id=classify(this);if(id)sound.push(["start",id,this.context.state,gainPaths(this)]);return Reflect.apply(play,this,args);};
    audio.stop=function(...args){const id=classify(this);if(id)sound.push(["stop",id,this.context.state]);return Reflect.apply(halt,this,args);};
    Object.defineProperty(window,"__bvnMode22AudioProof",{get:()=>sound.slice()});
  });
  const errors=[];p.on("pageerror",e=>errors.push(e.message));
  const fake=Date.UTC(2026,0,1);
  await p.clock.install({time:fake});await p.clock.pauseAt(fake+1000);
  assert((await p.goto(url.href)).ok());
  const cdp=await context.newCDPSession(p);
  const tap=async(x,y,id)=>{
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:Math.round(x),y:Math.round(y),id}]});
    await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  };
  const pick=async(x,y,id)=>{
    const r=await p.locator("#duel").boundingBox();
    assert(r?.height>0);
    return tap(r.x+r.width*x/800,r.y+r.height*y/600,id);
  };
  const titleUntil=async(fn,label)=>{
    for(let i=0;i<500;i++){
      const t=await p.evaluate(()=>window.bvnStockTitleEvidence);
      if(t&&fn(t))return t;
      await p.clock.runFor(12);await new Promise(resolve=>setTimeout(resolve,6));
    }
    throw new Error(label);
  };
  const update=await titleUntil(t=>t.boot?.button&&Math.abs(t.boot.panelY-100)<.01,"No UPDATE");
  const ack=update.boot.button;
  await pick(ack.x+(ack.width??ack.w)/2,ack.y+(ack.height??ack.h)/2,20);
  await titleUntil(t=>t.titleInput&&t.rootFrame===50,"No acknowledged title F50");
  await pick(400,300,21);
  await titleUntil(t=>t.menuInput&&t.rootFrame===75,"No accessible parent menu");
  const menuRow=async(key,id)=>{
    const t=await titleUntil(t=>t.rows.some(r=>r.key===key),"Missing menu row "+key);
    const r=t.rows.find(r=>r.key===key);
    await pick(r.x+r.width/2,r.y+r.height/2,id);
  };
  await menuRow("single",22);await p.clock.runFor(230);
  await menuRow("cpu",23);await p.clock.runFor(210);
  await menuRow("cpu",24);
  const read=()=>p.evaluate(()=>window.bvnCharacterSelectEvidence);
  const until=async(fn,tries=100)=>{
    for(let i=0;i<tries;i++){
      const r=await read();if(r&&fn(r))return r;
      await p.clock.runFor(16);
    }
    throw new Error("No authenticated selector phase: "+JSON.stringify(await read()));
  };
  const open=await until(r=>r.mode===22&&r.inputReady,200);
  assert(open.verified);
  assert.deepEqual(open.focus,[0,9]);
  await pick(40,125,2);
  const confirmed=await until(r=>r.seats[0].frame===5);
  assert.equal(confirmed.seats[0].id,"ichigo");
  assert(confirmed.seats[1].hidden);
  await p.keyboard.down("j");
  const cpu=await until(r=>r.seats[0].frame===13&&!r.seats[1].hidden);
  assert.deepEqual([cpu.seats[0].hidden,cpu.seats[1].slot,cpu.seats[1].frame,cpu.inputReady],[true,9,null,true]);
  assert(cpu.events.some(e=>e.type==="cpu-select-turn"&&e.inputSeat===1&&e.seat===2));
  await p.clock.runFor(175);
  assert.equal((await read()).seats[1].frame,null,"Held P1 confirmation leaked through");
  await p.keyboard.up("j");
  await p.keyboard.down("ArrowLeft");await p.keyboard.down("Numpad1");
  await p.clock.runFor(90);
  await p.keyboard.up("ArrowLeft");await p.keyboard.up("Numpad1");
  assert.deepEqual([(await read()).seats[1].slot,(await read()).seats[1].frame],[9,null],"P2 hardware controlled a Mode22 selection");
  await pick(750,125,3);
  const selected=await until(r=>r.seats[1].frame===5);
  assert.deepEqual(selected.seats[1],{slot:9,frame:5,id:"naruto",hidden:false});
    const firstAssist=await until(s=>s.stage==="assist"&&s.inputReady);
    assert.deepEqual([firstAssist.mode,firstAssist.seats[0].hidden,firstAssist.seats[1].hidden,firstAssist.focus],[22,false,true,[0,9]]);
    await pick(40,125,4);
    assert.equal((await until(s=>s.seats[0].frame===5)).seats[0].id,"kon");
    await p.keyboard.down("j");
    const otherAssist=await until(s=>s.seats[0].frame===13&&!s.seats[1].hidden);
    assert(otherAssist.events.some(e=>e.type==="cpu-assist-turn"&&e.inputSeat===1));
    await p.clock.runFor(180);
    await p.keyboard.up("j");
    await p.keyboard.down("Numpad1");await p.keyboard.down("ArrowLeft");
    await p.clock.runFor(70);
    await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowLeft");
    assert.deepEqual([(await read()).seats[1].slot,(await read()).seats[1].frame],[9,null]);
    await pick(750,125,5);
    assert.equal((await until(s=>s.seats[1].frame===5)).seats[1].id,"garra");
    const map=await until(s=>s.stage==="map"&&s.inputReady,160);
    assert.deepEqual([map.mode,map.fighters,map.assists,map.mapId],[22,["ichigo","naruto"],["kon","garra"],"random"]);
    await p.keyboard.down("ArrowRight");await p.clock.runFor(80);await p.keyboard.up("ArrowRight");
    assert.equal((await read()).mapId,"random");
    const zone=async(z,id)=>pick(z.x+z.width/2,z.y+z.height/2,id);
    await zone(map.mapPaint.hitZones.right,6);
    const selectedMap=await until(s=>s.mapId==="xianshi");
    await zone(selectedMap.mapPaint.hitZones.center,7);
    const loading=await until(s=>s.stage==="loading",190);
    assert.deepEqual([loading.mode,loading.loading.mode,loading.loading.completed,loading.selectedMap],[22,22,0,"xianshi"]);
    const ready=await until(s=>s.loading?.phase==="ready-boundary",1200);
    assert.deepEqual(ready.events.filter(e=>e.type==="load-complete").map(e=>[e.job.kind,e.job.id]),
      [["fighter","ichigo"],["fighter","naruto"],["assist","kon"],["assist","garra"],["map","xianshi"],["fight-bgm",null]]);
    assert.deepEqual([ready.loading.completed,ready.loading.panelY,ready.loading.mode],[6,80,22]);
    const readBattle=()=>p.evaluate(()=>window.bvnLocalDuelEvidence??null);
    const battle=async(predicate,label)=>{
      for(let i=0;i<650;i++){
        const e=await readBattle(),last=e?.rows?.at(-1);
        if(last&&predicate(last,e))return {last,e};
        if(errors.length)throw new Error(errors.join("\n"));
        await p.clock.runFor(19);
      }
      const late=await readBattle();
      throw new Error(label+" "+JSON.stringify(late?.rows.slice(-1)));
    };
    const intro=await battle((r,e)=>e.mode===22&&r.movie?.id==="ichigo","Missing new Mode22 native actor intro");
    assert.deepEqual([intro.e.scope,intro.e.bout,intro.e.clockOrigin,intro.e.priorResult,intro.last.clockTime],
      ["stock-mode22-initial-fight",1,"fresh",null,60]);
    await battle(r=>r.movie?.id==="naruto","Missing original Naruto intro");
    const opening=await battle(r=>r.origin?.opening?.rootFrame===58,"FIGHT not at native F58");
    assert(!opening.last.sourceActionOpen);
    await p.keyboard.down("Numpad1");await p.keyboard.down("ArrowRight");
    const live=await battle(r=>r.stage==="active"&&r.sourceActionOpen,"Missing native F88 subsequent action");
    await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowRight");
    assert.deepEqual([live.e.mode,live.e.cpu.level,live.last.round,live.last.clockTime,live.last.p1.hp,live.last.p2.hp],
      [22,6,1,60,1000,1000]);
    assert(!live.last.p2HumanInput);
    assert(await p.locator('#local-duel-controls [data-key="Numpad1"]').isHidden());
    const dir=await p.locator('#local-duel-controls [data-key="KeyD"]').boundingBox();
    const xy={id:8,x:Math.round(dir.x+dir.width/2),y:Math.round(dir.y+dir.height/2)};
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[xy]});
    await battle(r=>r.p1.right&&r.p1.pose==="walk","Physical P1 touch never moved");
    await p.clock.runFor(60);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    const hit=await battle(r=>r.cpu?.phase==="complete","CPU did not independently reach and land stock J1");
    const trail=hit.e.rows.filter(r=>r.stage==="active");
    assert(trail.every(r=>!r.p2HumanInput));
    assert(trail.some((r,i)=>i>0&&r.p2.pose==="walk"&&Math.abs(r.p2.x-trail[i-1].p2.x+4)<1e-7));
    assert.deepEqual([hit.last.cpu.contact.sourceFrame,hit.last.cpu.contact.rawDamage,hit.last.p1.hp],[132,20,980]);
    assert.equal(hit.last.effects.p2.source,662);
    const audio=await p.evaluate(()=>window.__bvnMode22AudioProof);
    const music=audio.filter(([,id])=>["select","loading","naruto"].includes(id));
    assert.deepEqual(music.map(event=>event.slice(0,3)),[
      ["start","select","running"],["stop","select","running"],
      ["start","loading","running"],["stop","loading","running"],["start","naruto","running"],
    ]);
    for(const [verb,id,,paths] of music){
      if(verb==="start")assert(paths?.length&&paths.every(g=>Math.abs(g-.5)<1e-6),
        id+" was not heard at .5 gain: "+JSON.stringify(paths));
    }
    const cpuSound=audio.filter(([verb,id])=>verb==="start"&&["cpu-swing","cpu-hit"].includes(id));
    assert.deepEqual(cpuSound.map(([,id])=>id),["cpu-swing","cpu-hit"]);
    for(const [,id,,paths] of cpuSound)
      assert(paths?.length&&paths.every(g=>g===0),id+" escaped mute");
    assert.deepEqual(errors,[]);
    if(process.env.BVN_SETTINGS_BATTLE_SCREENSHOT)
      await writeFile(process.env.BVN_SETTINGS_BATTLE_SCREENSHOT,await p.screenshot(),{flag:"wx"});
    console.log(JSON.stringify({mode:22,viewport:[844,390],persistedPreseed:true,bgm:.5,sound:0,
      loadingJobs:6,sourceFrame:132,damage:20,audio}));
}finally{await browser.close();}
