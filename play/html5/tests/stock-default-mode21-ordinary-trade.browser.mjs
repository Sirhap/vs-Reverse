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
      if(b&&b.numberOfChannels===1&&(b.sampleRate===22050&&[7423,16128,57152,19264].includes(b.length)||b.sampleRate===44100&&b.length===8064))
        window.__tradeMedia.audio.push({samples:b.length,rate:b.sampleRate,channels:b.numberOfChannels});
      return Reflect.apply(start,this,args);
    };
    const draw=CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
      const w=image?.naturalWidth??image?.width,h=image?.naturalHeight??image?.height;
      if(this.globalCompositeOperation==="lighter"&&((w===116&&h===605)||(w===59&&h===184)))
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
  const recover=async()=> (await waitBattle(neutral,"Fighters did not return to neutral")).r;
  const press=async keys=>{for(const key of keys)await p.keyboard.down(key);};
  const release=async keys=>{for(const key of keys)await p.keyboard.up(key);};
  const aim=async()=>{
    let row=await recover();
    if(gap(row)>32){
      await press(["d","ArrowLeft"]);
      const near=await waitBattle(r=>gap(r)<=32,"Both actors must approach together");
      await release(["d","ArrowLeft"]);await p.clock.runFor(64);
      row=await recover();
      assert(near.r.p1.facing===1&&near.r.p2.facing===-1);
    }
    assert(row.p2.x>row.p1.x&&gap(row)<=32&&gap(row)>=20&&row.p1.facing===1&&row.p2.facing===-1,
      "Expected neutral strict melee geometry "+JSON.stringify(row));
    if(row.animation===true){
      await waitBattle(r=>r.tick>row.tick&&r.animation===false,"Need next world phase");
      row=await read();
    }
    return row;
  };
  const rowsAfter=async tick=>p.evaluate(tick=>window.bvnLocalDuelEvidence.rows.filter(r=>r.tick>tick),tick);
  const strike=async (both, expected)=>{
    const row=await aim(),keys=both?["j","Numpad1"]:["Numpad1"];
    const mediaBefore=await p.evaluate(()=>({audio:window.__tradeMedia.audio.length,draw:window.__tradeMedia.draw.length}));
    await press(keys);
    const admitted=await waitBattle(r=>r.tick>row.tick&&r.p2.admitted===128&&(!both||r.p1.admitted===127),"Native simultaneous J1 admission");
    await release(keys);
    let hit;
    for(let j=0;j<70&&!hit;j++){
      hit=(await rowsAfter(row.tick)).find(r=>r.contacts.length);
      if(!hit)await p.clock.runFor(10);
    }
    assert(hit,"Expected actual J1 receipt");
    assert.equal(hit.contacts.length,both?2:1);
    assert.deepEqual(hit.contacts.map(c=>c.attacker),both?["p1","p2"]:["p2"]);
    assert.deepEqual([hit.p1.hp,hit.p2.hp],expected);
    assert(hit.contacts.every(c=>c.id==="k1"));
    assert(hit.contacts.filter(c=>c.attacker==="p1").every(c=>c.sourceFrame===131||c.sourceFrame===132));
    assert(hit.contacts.filter(c=>c.attacker==="p2").every(c=>c.sourceFrame===132||c.sourceFrame===133));
    if(both){
      assert(hit.contacts.every(c=>c.reciprocalGroundJ===true));
      const media=await p.evaluate(before=>({audio:window.__tradeMedia.audio.slice(before.audio),draw:window.__tradeMedia.draw.slice(before.draw)}),mediaBefore);
      assert(media.draw.some(v=>v.atlas[0]===116)&&media.draw.some(v=>v.atlas[0]===59),JSON.stringify(media));
      assert.deepEqual(media.audio.map(a=>a.samples),expected[0]===0||expected[1]===0?[8064,8064,7423,16128,57152]:[8064,8064,7423,16128],
        "Both exact original actor swings precede ordered original hit sounds and terminal impression: "+JSON.stringify(media.audio));
      if(expected[1]!==0&&expected[0]!==0)assert.equal(hit.frozen,true);
      if(expected[1]===0||expected[0]===0||expected[0]+expected[1]===1940){
        console.log(JSON.stringify({event:"dual",tick:hit.tick,clock:hit.clockTime,hp:expected,frames:[hit.p1.frame,hit.p2.frame],contacts:hit.contacts.map(c=>({seat:c.attacker,frame:c.sourceFrame,raw:c.rawDamage,kind:c.kind,hpBefore:c.hpBefore,hpAfter:c.hpAfter,hpLocked:c.hpLocked===true})),
          originalArt:[116,59],originalSound:media.audio}));
        if(process.env.BVN_TRADE_SCREENSHOT)await p.screenshot({path:process.env.BVN_TRADE_SCREENSHOT.replace(".png",expected[1]===0||expected[0]===0?"-fatal.png":"-first.png")});
      }
    }
    return hit;
  };
  // Far, both legal J presses but no geometric overlap, no damage.
  assert(gap(await read())>80);
  const before=await read();await press(["j","Numpad1"]);
  await waitBattle(r=>r.tick>before.tick&&r.p1.admitted===127&&r.p2.admitted===128,"Far physical dual J");
  await release(["j","Numpad1"]);await p.clock.runFor(850);await recover();
  assert((await rowsAfter(before.tick)).every(r=>r.contacts.length===0));
  assert.deepEqual([(await read()).p1.hp,(await read()).p2.hp],[1000,1000]);
  console.log(JSON.stringify({event:"far",gap:gap(before),hp:[1000,1000]}));
  const scenario=process.env.BVN_TRADE_SCENARIO??"p1-both-lethal";
  assert(["p1-both-lethal","p1-first-fatal","p2-second-fatal","only-first"].includes(scenario));
  const solo=scenario==="p1-both-lethal"?25:scenario==="p2-second-fatal"?49:0;
  const duals=scenario==="p2-second-fatal"||scenario==="only-first"?1:25;
  let hp=[1000,1000],hit;
  for(let i=0;i<solo;i++){
    hp=[hp[0]-20,hp[1]];hit=await strike(false,hp);
    if(i%5===4)stage("solo "+(i+1)+" clock "+hit.clockTime);
  }
  for(let i=0;i<duals;i++){
    const p2=Math.max(0,hp[1]-40),p1=p2===0?hp[0]:Math.max(0,hp[0]-20);
    hp=[p1,p2];hit=await strike(true,hp);
    if(i%5===4)stage("dual "+(i+1)+" clock "+hit.clockTime);
  }
  if(scenario!=="only-first"){
    const winner=hp[0]>0?1:2;
    assert.deepEqual([hit.gamePhase,hit.p1.alive,hit.p2.alive,hit.p1.frame,hit.p2.frame],
      ["ko-result",winner===1,winner===2,777,1033]);
    assert.deepEqual(hit.contacts.map(c=>c.kind),winner===1?["ko","hit"]:["hit","ko"]);
    assert.equal(hit.contacts[1].hpLocked,winner===1?true:undefined);
    // Original local-duel-result-flow uses F29 for non-perfect victory (F56 perfect).
    const winnerCardFrame=hp[winner-1]===1000?56:29;
    const won=await waitBattle(r=>r.result?.card?.kind==="winner"&&r.result.card.frame===winnerCardFrame,"Original KO winner card");
    assert.deepEqual([won.r.result.p1Wins,won.r.result.p2Wins],[winner===1?1:0,winner===2?1:0]);
    assert.equal(won.r.result.outcome.winner,winner);
    const terminalSound=await p.evaluate(()=>window.__tradeMedia.audio.map(a=>a.samples));
    assert.equal(terminalSound.filter(n=>n===57152).length,1);
    assert.equal(terminalSound.filter(n=>n===19264).length,1);
    const terminalRows=await rowsAfter(hit.tick-1);
    const slot=winner===1?"p1":"p2",loser=winner===1?"p2":"p1",nextHurt=winner===1?778:1034;
    assert(terminalRows.some(r=>r[slot].frame===nextHurt&&r[slot].actionState===21),"Living winner did not animate original hurt");
    assert(terminalRows.some(r=>r[loser].actionState===30),"Loser did not reach original dead state");
    console.log(JSON.stringify({event:"terminal",scenario,hp,winner,clock:hit.clockTime,card:won.r.result.card.frame,pose:won.r.result.pose,originalKoSound:terminalSound.filter(n=>[57152,19264].includes(n))}));
    const locked=await waitBattle(r=>r.round===2&&!r.sourceActionOpen&&r.result.nextRound?.starting===true,"Original round2 locked entry");
    const reopened=await waitBattle(r=>r.round===2&&r.sourceActionOpen,"Original round2 F88 gate");
    assert.deepEqual([reopened.r.p1.hp,reopened.r.p2.hp,reopened.r.clockTime,reopened.r.result.nextRound.rootFrame],[1000,1000,60,88]);
    assert.deepEqual([locked.r.result.p1Wins,locked.r.result.p2Wins],[winner===1?1:0,winner===2?1:0]);
    console.log(JSON.stringify({event:"next",winner,round:2,life:[1000,1000],frame:88}));
  }
  assert.equal(errors.length,0,errors.join("; "));
}finally{await browser.close();}
