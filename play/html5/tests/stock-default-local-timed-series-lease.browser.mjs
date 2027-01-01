// Default, no-query Mode21: actual two-sided timed or final-KO 2:1, F26 and original next-bout clock lease.
// The existing real menu and post-series route are used without gameplay injection.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
assert(!url.search&&!url.hash,"Ordinary default home only");
const finalKo=process.env.BVN_MODE21_FINAL_KO==="1";
const stage=label=>{if(process.env.BVN_TRACE_STAGE)console.error(label);};
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:"block"});
  await context.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());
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
    for(let i=0;i<2500;i++){
      const t=await p.evaluate(()=>window.bvnStockTitleEvidence);
      if(t&&fn(t))return t;
      await p.clock.runFor(12);await new Promise(resolve=>setTimeout(resolve,6));
    }
    throw new Error(label+" "+JSON.stringify({errors,title:await p.evaluate(()=>window.bvnStockTitleEvidence??null),status:await p.locator("#asset-status").textContent().catch(()=>null)}));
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
    for(let i=0;i<Math.max(tries,1800);i++){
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
  const point=async(key,id)=>{
    const b=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();
    assert(b?.width>0&&b.height>0,"Missing actual touch control "+key);
    return {id,x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)};
  };
  const down=async points=>cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:await Promise.all(points)});
  const up=()=>cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  const neutral=r=>r.p1.frame===1&&r.p2.frame===1&&r.p1.actionState===0&&r.p2.actionState===0&&
    !r.frozen&&!r.p1.inAir&&!r.p2.inAir&&!r.p1.j&&!r.p2.j&&!r.p1.left&&!r.p1.right&&!r.p2.left&&!r.p2.right;
  const recover=async()=> (await waitBattle(neutral,"Fighters did not return to neutral")).r;
  const roundProof=[];
  for(const [index,seat] of [1,2,1].entries()){
    const round=index+1;
    const readyRound=await waitBattle(r=>r.round===round&&r.sourceActionOpen&&r.clockTime===60,
      "Original round did not start at 60s "+round);
    assert.deepEqual([readyRound.r.p1.hp,readyRound.r.p2.hp],[1000,1000]);
    await down([point("KeyD",31+index*10),point("ArrowLeft",32+index*10)]);
    const walked=await waitBattle(r=>r.round===round&&gap(r)<=40,"Both fighters did not approach in R"+round);
    await up();await p.clock.runFor(50);
    assert(walked.r.p1.x>readyRound.r.p1.x&&walked.r.p2.x<readyRound.r.p2.x);
    const at=await recover();
    assert(gap(at)>=22&&gap(at)<=47&&at.p1.facing===1&&at.p2.facing===-1, "Original J range: "+JSON.stringify(at));
    const hitSeat="p"+seat,target="p"+(3-seat),key=seat===1?"KeyJ":"Numpad1";
    const expected=seat===1?[1000,960]:[980,1000],sourceFrames=seat===1?[131,132]:[132,133];
    await down([point(key,33+index*10)]);
    const admitted=await waitBattle(r=>r.round===round&&r.tick>at.tick&&r[hitSeat].j&&r[hitSeat].actionState!==0,"Physical J not admitted R"+round);
    await up();
    const hit=await waitBattle(r=>r.round===round&&r.tick>=admitted.r.tick&&r.p1.hp===expected[0]&&r.p2.hp===expected[1],"No real J contact R"+round);
    const contact=await p.evaluate(({tick,round,hitSeat,target,sourceFrames,expected,seat})=>window.bvnLocalDuelEvidence.rows.find(r=>
      r.round===round&&r.tick>=tick&&r.contacts.some(c=>c.attacker===hitSeat&&c.target===target&&sourceFrames.includes(c.sourceFrame)&&c.hpBefore===1000&&c.hpAfter===expected[2-seat]))?.contacts,
      {tick:admitted.r.tick,round,hitSeat,target,sourceFrames,expected,seat});
    assert(contact?.length&&hit.r.clockTime>0,"Missing authentic contact witness R"+round);
    console.log(JSON.stringify({phase:"round-hit",round,seat,clock:hit.r.clockTime,contact,hp:expected}));
    if(finalKo&&round===3){
      const hits=[contact[0]], safe=r=>gap(r)>=22&&gap(r)<=47&&r.p1.facing===1&&r.p2.facing===-1;
      for(let i=1;i<25;i++){
        let row=await recover();
        for(let k=0;!safe(row)&&k<16;k++){
          await down([point(gap(row)<22?"KeyA":"KeyD",170+i)]);
          await p.clock.runFor(gap(row)>57?92:35);await up();row=await recover();
        }
        assert(safe(row),"Original J range on KO R3, gap "+gap(row));
        assert.deepEqual([row.p1.hp,row.p2.hp,row.round],[1000,1000-40*i,3]);
        await down([point("KeyJ",200+i)]);
        const start=await waitBattle(r=>r.tick>row.tick&&r.p1.admitted===127&&r.p1.j,"Physical final-round J not admitted");
        await up();
        const result=await waitBattle(r=>r.round===3&&r.tick>=start.r.tick&&r.p2.hp===960-40*i,"No actual final-round hit "+i);
        const actual=await p.evaluate(({tick,hp})=>window.bvnLocalDuelEvidence.rows.find(r=>r.round===3&&r.tick>=tick&&r.contacts.some(c=>c.attacker==="p1"&&c.target==="p2"&&c.hpAfter===hp))?.contacts[0],{tick:start.r.tick,hp:960-40*i});
        assert(actual);assert.deepEqual([actual.kind,actual.hpBefore,actual.hpAfter],[i===24?"ko":"hit",1000-40*i,960-40*i]);
        assert(result.r.clockTime>0);hits.push(actual);
        if(i%5===4)stage("R3 KO hit "+(i+1)+" timer "+result.r.clockTime);
      }
      const ko=await waitBattle(r=>r.round===3&&r.result?.ko?.sourceFrame===155&&r.result.ko.locked,"No native KO card");
      assert.equal(ko.r.p2.alive,false);assert(ko.r.clockTime>0);
      const winner=await waitBattle(r=>r.round===3&&r.result?.card?.kind==="winner"&&r.result.card.frame===56,"No actual KO winner card");
      assert.deepEqual([winner.r.result.p1Wins,winner.r.result.p2Wins,winner.r.result.outcome.cause,winner.r.result.outcome.winner],[2,1,"ko",1]);
      roundProof.push({round,seat,scores:[2,1],cause:"ko",hp:[1000,0],hits,clockTime:ko.r.clockTime,winnerPose:winner.r.result.pose});
      console.log(JSON.stringify({phase:"ko-winner",round,contacts:hits.length,clock:ko.r.clockTime,scores:[2,1]}));
      if(process.env.BVN_MODE21_PROOF_DIR)await writeFile(process.env.BVN_MODE21_PROOF_DIR+"/round-3-winner.png",await p.screenshot(),{flag:"wx"});
      continue;
    }
    // Run actual queued browser RAF/timer callbacks, not a game clock setter.
    // Each completed chunk is bounded and witnessed; no gameplay internals written.
    let time=hit.r.clockTime;
    while(time>2){
      await p.clock.runFor(Math.min(10,time-2)*1000);
      const {rows}=await readBattle(),last=rows.at(-1);
      assert.equal(last.round,round);assert(last.clockTime<time&&last.clockTime>=0);
      time=last.clockTime;
      stage("R"+round+" remaining "+time);
      if(errors.length)throw new Error(errors.join("; "));
    }
    const overtime=await waitBattle(r=>r.round===round&&r.clockTime===0&&r.result?.card?.kind==="timeOver","No natural TIME OVER R"+round);
    const scores=round===1?[1,0]:round===2?[1,1]:[2,1];
    assert.deepEqual([overtime.r.p1.hp,overtime.r.p2.hp],expected);
    assert.deepEqual([overtime.r.result.p1Wins,overtime.r.result.p2Wins],scores);
    assert.deepEqual([overtime.r.result.outcome.cause,overtime.r.result.outcome.winner],["time-over",seat]);
    assert.equal(overtime.r.sourceActionOpen,false);
    const winner=await waitBattle(r=>r.round===round&&r.result?.card?.kind==="winner"&&r.result.card.frame===56,"No actual winner card R"+round);
    assert.deepEqual([winner.r.result.card.seat,winner.r.result.card.perfect],[seat,true]);
    const proof={round,seat,scores,hp:expected,contact,clockTime:overtime.r.clockTime,timeOver:overtime.r.result.card.frame,winnerPose:winner.r.result.pose};roundProof.push(proof);
    console.log(JSON.stringify({phase:"winner",...proof}));
    if(process.env.BVN_MODE21_PROOF_DIR)await writeFile(process.env.BVN_MODE21_PROOF_DIR+`/round-${round}-winner.png`,await p.screenshot(),{flag:"wx"});
    if(round<3){
      const reset=await waitBattle(r=>r.round===round+1&&!r.sourceActionOpen,"Next real round did not open locked");
      assert.deepEqual([reset.r.p1.hp,reset.r.p2.hp,reset.r.clockTime,reset.r.result.nextRound.rootFrame],[1000,1000,60,10]);
      await down([point("KeyJ",80+index)]);await p.clock.runFor(96);await up();
      const next=await waitBattle(r=>r.round===round+1&&r.sourceActionOpen,"Next round F88 did not reopen");
      const locked=await p.evaluate(({round,tick})=>window.bvnLocalDuelEvidence.rows.filter(r=>r.round===round&&r.tick<tick),{round:round+1,tick:next.r.tick});
      assert(locked.some(r=>r.p1.j)&&locked.every(r=>!r.sourceActionOpen&&!r.contacts.length&&!r.p1.admitted));
      console.log(JSON.stringify({phase:"next-round",round:round+1,clock:next.r.clockTime,hp:[next.r.p1.hp,next.r.p2.hp],gate:next.r.result.nextRound.rootFrame,locked:locked.length}));
    }
  }
  const seriesShot=process.env.BVN_MODE21_SERIES_WINNER_SCREENSHOT?await p.screenshot():null;
  const returnView=()=>p.evaluate(()=>{
    const s=window.bvnCharacterSelectEvidence,d=window.bvnLocalDuelEvidence;
    return {s,r:d?.rows?.at(-1),phase:document.querySelector("#duel")?.dataset.selectorPhase,
      hidden:document.querySelector("#local-duel-controls")?.hidden,same:window.__bvnMode21SameDocument};
  });
  await p.keyboard.down("j");
  let handoff;
  for(let i=0;i<720;i++){
    const v=await returnView();
    if(v.phase==="enter"&&v.s?.mode===21&&v.s.verified){handoff=v;break;}
    if(errors.length)throw new Error(errors.join("; "));
    await p.clock.runFor(12);
  }
  assert(handoff,"Native original selector was not rebuilt after a genuine two-win 2:1 series");
  assert(handoff.same&&handoff.hidden&&!handoff.s.inputReady);
  // Original runNext increments bookkeeping before branching to fightFinish.
  // This terminal receipt is not a playable fourth round.
  assert.deepEqual([handoff.r.round,handoff.r.result.completedRound,handoff.r.result.p1Wins,handoff.r.result.p2Wins],[4,3,2,1]);
  assert(!handoff.r.sourceActionOpen);
  assert(await p.locator("[data-round-start]").isHidden());
  await p.clock.runFor(300);
  assert.equal((await returnView()).s.inputReady,false,"New select unlocked before original 500ms");
  const returned=await boardUntil(r=>r.mode===21&&r.verified&&r.stage==="fighter"&&r.inputReady,
    "New Mode21 select controls never unlocked");
  assert.deepEqual(returned.focus,[0,9]);
  assert.deepEqual(returned.seats.map(r=>[r.frame,r.id,r.hidden]),[[null,null,false],[null,null,false]]);
  await p.keyboard.down("j");await p.clock.runFor(55);
  assert.equal((await board()).seats[0].frame,null,"Held key leaked into rebuilt selector");
  await p.keyboard.up("j");
  assert.equal((await returnView()).r.tick,handoff.r.tick,"Prior battle continued ticking under fresh select");
  const selectShot=process.env.BVN_MODE21_SERIES_RETURN_SCREENSHOT?await p.screenshot():null;
  // Confirm only the pair supported by the signed post-series battle.
  await p.keyboard.down("j");
  const secondP1=await boardUntil(r=>r.seats[0].frame===13,"Fresh P1 Ichigo confirmation missing");
  await p.keyboard.up("j");
  assert.equal(secondP1.seats[0].id,"ichigo");
  assert.equal(secondP1.seats[1].frame,null);
  await p.keyboard.down("Numpad1");
  const secondP2=await boardUntil(r=>r.seats[1].frame===5,"Fresh P2 Naruto confirmation missing");
  await p.keyboard.up("Numpad1");
  assert.equal(secondP2.seats[1].id,"naruto");
  const secondAssist=await boardUntil(r=>r.stage==="assist"&&r.inputReady,"Reopened assist selection never unlocked");
  assert.deepEqual(secondAssist.focus,[0,9]);
  await pick(40,125,157);
  const secondKon=await boardUntil(r=>r.seats[0].frame===5,"Fresh Kon confirmation missing");
  assert.equal(secondKon.seats[0].id,"kon");
  assert.equal(secondKon.seats[1].frame,null);
  await pick(750,125,158);
  const secondGarra=await boardUntil(r=>r.seats[1].frame===5,"Fresh Garra confirmation missing");
  assert.equal(secondGarra.seats[1].id,"garra");
  const secondMap=await boardUntil(r=>r.stage==="map"&&r.inputReady,"Reopened map selection missing");
  assert.deepEqual([secondMap.mode,secondMap.fighters,secondMap.assists,secondMap.mapId],
    [21,["ichigo","naruto"],["kon","garra"],"random"]);
  await zone(secondMap.mapPaint.hitZones.right,160);
  const secondMapped=await boardUntil(r=>r.mapId==="xianshi","Xianshi was not newly focused");
  await zone(secondMapped.mapPaint.hitZones.center,161);
  const secondLoading=await boardUntil(r=>r.stage==="loading","Reopened loading did not appear");
  assert.deepEqual([secondLoading.mode,secondLoading.loading.completed,secondLoading.selectedMap],[21,0,"xianshi"]);
  const secondReady=await boardUntil(r=>r.loading?.phase==="ready-boundary","Reopened match was missing six real load completions",1100);
  assert.deepEqual(secondReady.events.filter(e=>e.type==="load-complete").map(e=>[e.job.kind,e.job.id]),
    [["fighter","ichigo"],["fighter","naruto"],["assist","kon"],["assist","garra"],["map","xianshi"],["fight-bgm",null]]);
  const freshIntro=await waitBattle((r,e)=>e.bout===2&&r.movie?.id==="ichigo","No fresh bout-2 Ichigo intro");
  assert.deepEqual([freshIntro.e.scope,freshIntro.e.mode,freshIntro.e.clockOrigin,freshIntro.r.clockTime],
    ["stock-mode21-post-series-fight",21,"completed-series-reused",60]);
  assert.deepEqual(freshIntro.e.priorResult,{completedRound:3,p1Wins:2,p2Wins:1});
  assert.equal(freshIntro.e.clockHandoff?.sameClock,true);
  assert.equal(freshIntro.e.clockReceiptKind,finalKo?"ordinary-ko":"timed-win");
  assert.equal(freshIntro.e.clockHandoff.before.round,4);
  assert.equal(freshIntro.e.clockHandoff.before.displayTime,60);
  if(finalKo)assert(freshIntro.e.clockHandoff.before.renderTimeFrame>=0&&freshIntro.e.clockHandoff.before.renderTimeFrame<31);
  else assert.equal(freshIntro.e.clockHandoff.before.renderTimeFrame,0);
  assert.equal(freshIntro.e.clockHandoff.after.round,1);
  assert.equal(freshIntro.e.clockHandoff.after.displayTime,60);
  assert.equal(freshIntro.e.clockHandoff.after.renderTimeFrame,finalKo?freshIntro.e.clockHandoff.before.renderTimeFrame:0);
  console.log(JSON.stringify({phase:"clock-handoff",priorResult:freshIntro.e.priorResult,clockHandoff:freshIntro.e.clockHandoff}));
  await waitBattle((r,e)=>e.bout===2&&r.movie?.id==="naruto","No fresh bout-2 Naruto intro");
  const freshF58=await waitBattle((r,e)=>e.bout===2&&r.origin?.opening?.rootFrame===58,"No fresh native F58");
  assert.equal(freshF58.r.sourceActionOpen,false);
  await waitBattle((r,e)=>e.bout===2&&r.origin?.opening?.rootFrame===88,"No fresh native F88 receipt");
  const active=await waitBattle((r,e)=>e.bout===2&&r.stage==="active"&&r.sourceActionOpen,"No fresh active action row after F88");
  assert.deepEqual([active.r.round,active.r.p1.hp,active.r.p2.hp,
    active.r.clockTime,active.r.result.p1Wins,active.r.result.p2Wins],[1,1000,1000,60,0,0]);
  assert(!active.r.p1.j&&!active.r.p2.j&&!active.r.contacts.length);
  assert.equal(active.e.cpu??null,null);
  await p.keyboard.down("ArrowLeft");
  const p2Walk=await waitBattle((r,e)=>e.bout===2&&r.p2.pose==="walk"&&gap(r)<=35&&r.p2.x<active.r.p2.x,
    "Physical P2 could not approach in second bout");
  await p.keyboard.up("ArrowLeft");
  assert.equal(p2Walk.r.p1.x,active.r.p1.x);
  await p.clock.runFor(65);
  await p.keyboard.down("Numpad1");
  const strike=await waitBattle((r,e)=>e.bout===2&&r.p1.hp===980,"Physical P2 J did not damage P1 in new bout");
  await p.keyboard.up("Numpad1");
  assert.equal(strike.r.p2.hp,1000);
  assert(await p.evaluate(()=>window.bvnLocalDuelEvidence.rows.some(r=>r.contacts?.some(c=>
    c.attacker==="p2"&&c.target==="p1"&&[132,133].includes(c.sourceFrame)&&c.hpAfter===980))));
  assert.equal(await p.evaluate(()=>window.__bvnMode21SameDocument),true);
  assert.deepEqual(errors,[]);
  if(seriesShot)await writeFile(process.env.BVN_MODE21_SERIES_WINNER_SCREENSHOT,seriesShot,{flag:"wx"});
  if(selectShot)await writeFile(process.env.BVN_MODE21_SERIES_RETURN_SCREENSHOT,selectShot,{flag:"wx"});
  if(process.env.BVN_MODE21_REOPEN_HIT_SCREENSHOT)
    await writeFile(process.env.BVN_MODE21_REOPEN_HIT_SCREENSHOT,await p.screenshot(),{flag:"wx"});
  console.log(JSON.stringify({scope:freshIntro.e.scope,mode:21,sameDocument:true,bout:2,scoreReset:[0,0],
    roundProof,sixFreshJobs:true,firstClock:60,sourceActionFrame:88,actualP2Damage:20,viewport:[844,390]}));
}finally{await browser.close();}
