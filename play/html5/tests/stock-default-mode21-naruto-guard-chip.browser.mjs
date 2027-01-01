// Trusted Chromium touch-to-Mode21 with independent original keyboard seats.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
assert(!url.search&&!url.hash,"Expected unqualified default Home URL");
const stage=label=>{if(process.env.BVN_TRACE_STAGE)console.error(label);};
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:"block"});
  await context.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());
  await context.addInitScript(()=>{
    // Observation only; forward original browser functions exactly.
    window.__tradeMedia={audio:[],draw:[]};
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      const b=this.buffer;
      if(b&&b.numberOfChannels===1&&(b.sampleRate===22050&&[7423,13824,57152,19264].includes(b.length)||b.sampleRate===44100&&b.length===8064||b.sampleRate===11025&&b.length===9216))
        window.__tradeMedia.audio.push({samples:b.length,rate:b.sampleRate,channels:b.numberOfChannels});
      return Reflect.apply(start,this,args);
    };
    const draw=CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
      const w=image?.naturalWidth??image?.width,h=image?.naturalHeight??image?.height;
      if((w===116&&h===605)||(w===52&&h===462)||(w===3210&&h===1444)||(w===38&&h===107))
        window.__tradeMedia.draw.push({atlas:[w,h],args});
      return Reflect.apply(draw,this,[image,...args]);
    };
  });
  const p=await context.newPage();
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
  await p.evaluate(()=>Object.defineProperty(window,"__bvnMode21SameDocument",{value:true}));
  await menuRow("single",22);await p.clock.runFor(230);
  await menuRow("people",23);
  await titleUntil(t=>t.section==="single"&&t.phase==="ready"&&
    (t.focus===1||t.focus==="people"),"First 2P tap did not only focus");
  await p.clock.runFor(210);
  assert.equal(await p.evaluate(()=>window.bvnCharacterSelectEvidence??null),null);
  await menuRow("people",24);
  await titleUntil(t=>t.phase==="confirm","2P did not enter original confirmation animation");
  await p.clock.runFor(750);
  assert.equal(await p.evaluate(()=>window.bvnCharacterSelectEvidence??null),null,"Mode21 opened before the source confirmation delay");
  const board=()=>p.evaluate(()=>window.bvnCharacterSelectEvidence);
  const boardUntil=async(fn,label,tries=300)=>{
    for(let i=0;i<tries;i++){
      const r=await board();if(r&&fn(r))return r;
      if(errors.length)throw new Error(errors.join("; "));
      await p.clock.runFor(12);await new Promise(resolve=>setTimeout(resolve,6));
    }
    throw new Error(label+" "+JSON.stringify(await board()));
  };
  const entry=await boardUntil(r=>r.mode===21,"Missing same-page Mode21");
  assert.equal(entry.inputReady,false);
  assert.equal(await p.evaluate(()=>window.__bvnMode21SameDocument),true);
  assert(await p.locator("[data-round-start]").isHidden());
  stage("selector");
  const initial=await boardUntil(r=>r.verified&&r.inputReady,"Original Mode21 controls never unlocked");
  assert.deepEqual(initial.focus,[0,9]);
  assert.deepEqual(initial.seats.map(seat=>seat.hidden),[false,false]);
  const hitBeforeSelection=await board();
  assert.deepEqual(hitBeforeSelection.seats.map(s=>s.frame),[null,null]);
  await p.keyboard.down("j");
  await boardUntil(r=>r.seats[0].frame===5,"P1 did not confirm Ichigo");
  await p.keyboard.up("j");
  await p.keyboard.down("Numpad1");
  const selected=await boardUntil(r=>r.seats[0].frame===13&&r.seats[1].frame===13,"Both independent fighter selections did not lock");
  assert.deepEqual(selected.seats.map(s=>s.id),["ichigo","naruto"]);
  stage("assist");
  const assist=await boardUntil(r=>r.stage==="assist"&&r.inputReady,"Assist selection never unlocked");
  assert.deepEqual(assist.focus,[0,9]);
  await p.clock.runFor(80);
  assert.equal((await board()).seats[1].frame,null,"Held fighter confirmation inherited into assist");
  await p.keyboard.up("Numpad1");
  await p.keyboard.down("j");
  const kon=await boardUntil(r=>r.seats[0].frame===5,"P1 did not confirm Kon");
  await p.keyboard.up("j");
  assert.equal(kon.seats[0].id,"kon");
  assert.equal(kon.seats[1].frame,null);
  await p.keyboard.down("Numpad1");
  const garra=await boardUntil(r=>r.seats[1].frame===5,"P2 did not confirm Garra");
  await p.keyboard.up("Numpad1");
  assert.equal(garra.seats[1].id,"garra");
  const map=await boardUntil(r=>r.stage==="map"&&r.inputReady,"Original map selection missing");
  assert.deepEqual([map.mode,map.fighters,map.assists,map.mapId],[21,["ichigo","naruto"],["kon","garra"],"random"]);
  await p.keyboard.press("ArrowRight");await p.keyboard.press("Numpad1");
  assert.equal((await board()).mapId,"random","P2 controlled shared map selection");
  const zone=async(z,id)=>pick(z.x+z.width/2,z.y+z.height/2,id);
  await zone(map.mapPaint.hitZones.right,25);
  const mapped=await boardUntil(r=>r.mapId==="xianshi","P1 did not choose Xianshi");
  await zone(mapped.mapPaint.hitZones.center,26);
  stage("loading");
  const loading=await boardUntil(r=>r.stage==="loading","Native loading never appeared");
  assert.deepEqual([loading.mode,loading.loading.completed,loading.selectedMap],[21,0,"xianshi"]);
  stage("loading-hold");
  const ready=await boardUntil(r=>r.loading?.phase==="ready-boundary","Six independent loading jobs did not complete",1100);
  assert.deepEqual(ready.events.filter(e=>e.type==="load-complete").map(e=>[e.job.kind,e.job.id]),
    [["fighter","ichigo"],["fighter","naruto"],["assist","kon"],["assist","garra"],["map","xianshi"],["fight-bgm",null]]);
  const readBattle=()=>p.evaluate(()=>{
    const b=window.bvnLocalDuelEvidence;
    return b?{scope:b.scope,mode:b.mode,bout:b.bout,clockOrigin:b.clockOrigin,clockReceiptKind:b.clockReceiptKind,players:b.players,priorResult:b.priorResult,clockHandoff:b.clockHandoff,
      cpu:b.cpu,rows:b.rows.slice(-1)}:null;
  });
  const waitBattle=async(predicate,label)=>{
    for(let i=0;i<700;i++){
      const e=await readBattle(),r=e?.rows?.at(-1);
      if(r&&predicate(r,e))return {r,e};
      if(errors.length)throw new Error(errors.join("; "));
      await p.clock.runFor(12);await new Promise(resolve=>setTimeout(resolve,6));
    }
    throw new Error(label+" "+JSON.stringify((await readBattle())?.rows?.at(-1)));
  };
  stage("build");
  const intro=await waitBattle((r,e)=>e.mode===21&&r.movie?.id==="ichigo","Missing native Ichigo intro");
  assert.deepEqual([intro.e.scope,intro.e.bout,intro.e.clockOrigin,intro.r.clockTime],
    ["stock-mode21-initial-fight",1,"fresh",60]);
  await waitBattle(r=>r.movie?.id==="naruto","Missing native Naruto intro");
  stage("opening");
  const opening=await waitBattle(r=>r.origin?.opening?.rootFrame===58,"Missing locked F58");
  assert(!opening.r.sourceActionOpen);
  stage("live");
  const live=await waitBattle(r=>r.stage==="active"&&r.sourceActionOpen,"Missing original F88 action gate");
  assert.deepEqual([live.r.p1.hp,live.r.p2.hp,live.r.clockTime],[1000,1000,60]);
  assert.notEqual(live.r.p2HumanInput,false);
  assert.equal(live.e.cpu??null,null,"Unexpected CPU/tape in local duel");
  const gap=r=>Math.abs(r.p1.x-r.p2.x);
  const read=async()=> (await readBattle())?.rows?.at(-1);
  const neutral=r=>r.p1.frame===1&&r.p2.frame===1&&r.p1.actionState===0&&r.p2.actionState===0&&
    !r.frozen&&!r.p1.inAir&&!r.p2.inAir&&!r.p1.j&&!r.p2.j&&!r.p1.left&&!r.p1.right&&!r.p2.left&&!r.p2.right;
  const recover=async()=> (await waitBattle(neutral,"Both original actors neutral")).r;
  const press=async keys=>{for(const key of keys)await p.keyboard.down(key);};
  const release=async keys=>{for(const key of keys)await p.keyboard.up(key);};
  const aim=async()=>{
    let row=await recover();
    if(row.p2.x>760){
      await press(["a","ArrowLeft"]);await waitBattle(r=>r.p2.x<520,"Legitimate two-seat retreat off wall");
      await release(["a","ArrowLeft"]);await p.clock.runFor(80);row=await recover();
    }
    if(row.p1.facing!==1||row.p2.facing!==-1||gap(row)>32){
      await press(["d","ArrowLeft"]);
      await waitBattle(r=>gap(r)<=32&&r.p1.facing===1&&r.p2.facing===-1,"Both actors physically face/approach");
      await release(["d","ArrowLeft"]);await p.clock.runFor(65);row=await recover();
    }
    assert(row.p2.x>row.p1.x&&gap(row)<=32&&gap(row)>=20&&row.p1.facing===1&&row.p2.facing===-1,
      "Actual neutral source geometry "+JSON.stringify(row));
    return row;
  };
  const rowsAfter=async tick=>p.evaluate(tick=>window.bvnLocalDuelEvidence.rows.filter(r=>r.tick>tick),tick);
  const strike=async ({guarded=false,hp,final=false,requireEnergy=8}={})=>{
    let row=await aim();
    if(guarded){
      await press(["ArrowDown"]);
      row=(await waitBattle(r=>r.p2.guarding&&r.p2.energy>=requireEnergy&&[1015,1016,1017,1018].includes(r.p2.frame),"Native Naruto actual warm guard")).r;
    }
    if(row.animation===true)row=(await waitBattle(r=>r.tick>row.tick&&r.animation===false,"Next true world phase")).r;
    const mediaBefore=await p.evaluate(()=>({audio:window.__tradeMedia.audio.length,draw:window.__tradeMedia.draw.length}));
    const preQi=[row.p1.qi,row.p2.qi];
    await press(["j"]);await waitBattle(r=>r.tick>row.tick&&r.p1.admitted===127,"Native physical J1 F127");
    await release(["j"]);
    let hit;
    for(let j=0;j<70&&!hit;j++){
      hit=(await rowsAfter(row.tick)).find(r=>r.contacts.length);
      if(!hit)await p.clock.runFor(10);
    }
    if(guarded)await release(["ArrowDown"]);
    assert(hit,"Exact actual J1 contact not found");
    assert.equal(hit.contacts.length,1);
    const c=hit.contacts[0];
    assert.deepEqual([c.attacker,c.target,c.id,hit.p1.hp,hit.p2.hp],["p1","p2","k1",1000,hp]);
    assert([131,132].includes(c.sourceFrame));
    const media=await p.evaluate(before=>({audio:window.__tradeMedia.audio.slice(before.audio),draw:window.__tradeMedia.draw.slice(before.draw)}),mediaBefore);
    if(guarded&&!final){
      assert.equal(c.kind,"block");assert.equal(c.chip,2);assert.equal(c.hpBefore-hp,2);assert.equal(c.energyCost,8);
      assert.equal(hit.p2.alive,true);assert(media.audio.some(a=>a.samples===13824),"Missing original #14 guard sound");
      assert(media.draw.some(v=>v.atlas[0]===52&&v.atlas[1]===462),"Missing actual original #571 guard art");
    }else if(final){
      assert.equal(c.kind,"ko");assert.equal(c.firstChip,2);assert.equal(c.hpBefore,2);assert.equal(c.hpAfter,0);
      assert.equal(c.rawDamage,40);assert.equal(c.hpLost,2);
      assert(!c.breakFx&&!c.guardFx);
      assert.equal(hit.p2.energy,c.energyBefore);assert.equal(hit.p2.alive,false);
      assert.deepEqual([hit.p2.frame,hit.p2.actionState,hit.gamePhase],[1033,21,"ko-result"]);
      assert(Math.abs(hit.p1.qi-Math.min(300,preQi[0]+6.8))<1e-6);
      assert(Math.abs(hit.p2.qi-Math.min(300,preQi[1]+3.2))<1e-6);
      assert.deepEqual(media.audio.map(a=>a.samples),[8064,7423,57152]);
      assert(media.draw.some(v=>v.atlas[0]===116&&v.atlas[1]===605),"Missing ordinary Type1 raw impact");
      assert(!media.audio.some(a=>a.samples===13824||a.samples===9216),"Wrong guard or break audio on fatal first chip");
      console.log(JSON.stringify({event:"fatal",tick:hit.tick,clock:hit.clockTime,preGuard:[row.p2.frame,row.p2.guarding,row.p2.energy],receipt:{source:c.sourceFrame,hpBefore:c.hpBefore,hpAfter:c.hpAfter,hpLost:c.hpLost,firstChip:c.firstChip,rawDamage:c.rawDamage,energyBefore:c.energyBefore},after:[hit.p2.frame,hit.p2.alive,hit.p2.energy],audio:media.audio,hitArt:media.draw.filter(v=>v.atlas[0]===116).length,koArt:media.draw.filter(v=>v.atlas[0]===3210).length}));
      if(process.env.BVN_GUARD_CHIP_SCREENSHOT)await p.screenshot({path:process.env.BVN_GUARD_CHIP_SCREENSHOT});
    }else{
      assert.equal(c.kind,"hit");assert.equal(c.hpBefore-hp,40);
    }
    return hit;
  };
  for(let i=0;i<24;i++){
    const hit=await strike({hp:1000-40*(i+1)});
    if(i%6===5)stage("solo "+(i+1)+" clock "+hit.clockTime);
  }
  for(let i=0;i<19;i++){
    const hit=await strike({guarded:true,hp:40-2*(i+1)});
    if(i%5===4||i===18)stage("blocked "+(i+1)+" HP "+hit.p2.hp+" stamina "+hit.p2.energy+" clock "+hit.clockTime);
  }
  const wanted=process.env.BVN_GUARD_CHIP_STAMINA??"low";
  assert(["low","normal"].includes(wanted));
  const hit=await strike({guarded:true,hp:0,final:true,requireEnergy:wanted==="low"?0:8});
  assert(wanted==="low"?hit.p2.energy<8:hit.p2.energy>=8,"Actual stamina boundary "+hit.p2.energy);
  const won=await waitBattle(r=>r.result?.card?.kind==="winner"&&r.result.card.frame===56,"Original perfect winner card");
  assert.equal(won.r.result.outcome.winner,1);assert.deepEqual([won.r.result.p1Wins,won.r.result.p2Wins],[1,0]);
  const sounds=await p.evaluate(()=>window.__tradeMedia.audio.map(a=>a.samples));
  assert.equal(sounds.filter(n=>n===57152).length,1);assert.equal(sounds.filter(n=>n===19264).length,1);
  const terminalRows=await rowsAfter(hit.tick-1);
  assert(terminalRows.some(r=>r.p2.frame===1070&&r.p2.actionState===30),"Native dead #737");
  const next=await waitBattle(r=>r.round===2&&r.sourceActionOpen,"Normal R2 F88 reopens");
  assert.deepEqual([next.r.p1.hp,next.r.p2.hp,next.r.result.nextRound.rootFrame,next.r.clockTime],[1000,1000,88,60]);
  console.log(JSON.stringify({event:"terminal",winner:1,hp:[1000,0],card:won.r.result.card.frame,koSound:sounds.filter(n=>[57152,19264].includes(n)),round:2,life:[1000,1000],frame:88,stamina:wanted}));
  assert.equal(errors.length,0,errors.join("; "));
}finally{await browser.close();}
