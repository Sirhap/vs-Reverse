// Genuine stock selection, loading and optional playable rematch proofs.
// The browser never mutates game state; touches and clock callbacks drive it.
import assert from "node:assert/strict";
import {writeFile} from "node:fs/promises";
import {runStockLocalReturnLoading} from "./stock-local-return-loading.browser.mjs";
import {readStockSelectionAudioProbe,assertSelectionBgmHandsToLoading} from "./stock-selection-audio-probe.mjs";

const previewUrl=new URL(process.env.BVN_PREVIEW_URL);
const rematchGauges=process.env.BVN_REMATCH_GAUGES==="1";
const thirdKo=process.env.BVN_THIRD_KO==="1";
const thirdResults=thirdKo||process.env.BVN_THIRD_RESULTS==="1";
const rematchThird=thirdResults||process.env.BVN_REMATCH_THIRD==="1";
const rematchReturn=rematchThird||process.env.BVN_REMATCH_RETURN==="1";
const rematchWinMarks=rematchReturn||process.env.BVN_REMATCH_WIN_MARKS==="1";
const rematchKo=rematchReturn||process.env.BVN_REMATCH_KO==="1";
const rematchResult=rematchKo||rematchWinMarks||process.env.BVN_REMATCH_RESULT==="1";
const rematchAssists=rematchGauges||process.env.BVN_REMATCH_ASSISTS==="1";
const rematchPlay=rematchResult||rematchAssists||process.env.BVN_REMATCH_PLAY==="1";
const rematchIntro=rematchPlay||process.env.BVN_REMATCH_INTRO==="1";
const audioEnabled=rematchIntro||process.env.BVN_LOADING_FIGHT_BGM==="1";
for(const mode of ["loading-resources","loading-kon","loading-garra","loading-xianshi",...(audioEnabled?["loading-bgm"]:[])])
 previewUrl.searchParams.set(mode,"original");
if(rematchIntro)previewUrl.searchParams.set("rematch-intro","original");
if(rematchPlay)previewUrl.searchParams.set("rematch-play","original");
if(rematchAssists)previewUrl.searchParams.set("rematch-assists","original");
if(rematchGauges)previewUrl.searchParams.set("rematch-gauges","original");
if(rematchResult)previewUrl.searchParams.set("rematch-results","original");
if(thirdResults)previewUrl.searchParams.set("rematch-third-results","original");
if(rematchThird)previewUrl.searchParams.set("rematch-third","original");
if(rematchReturn)previewUrl.searchParams.set("rematch-return","original");
if(rematchKo)previewUrl.searchParams.set("rematch-ko","original");
if(rematchWinMarks)previewUrl.searchParams.set("rematch-win-marks","original");
const stageFiles=["stage.json","bg.png","map.png","front-post.png","front-panel.png"].sort();
const tracks=["ichigo.mp3","minren.mp3","city.mp3"];
const output=process.env.BVN_RETURN_LOADING_STAGE_SCREENSHOT;
let screenshot=null;

const result=await runStockLocalReturnLoading({previewUrl,loadingScreenshot:null,defaultFighters:true,
 async setupPage(page){
  await page.addInitScript(()=>{
   const bitmap=globalThis.createImageBitmap,decode=OfflineAudioContext.prototype.decodeAudioData;
   const bitmaps=[],audios=[];
   const job=()=>window.bvnCharacterSelectEvidence?.loading?.activeJob;
   globalThis.createImageBitmap=async function(...args){
    const current=job(),image=await Reflect.apply(bitmap,this,args);
    if(current?.kind==="map")bitmaps.push({id:current.id,width:image.width,height:image.height,native:args[0] instanceof Blob});
    return image;
   };
   OfflineAudioContext.prototype.decodeAudioData=async function(...args){
    const current=job(),sound=await Reflect.apply(decode,this,args);
    if(current?.kind==="fight-bgm")audios.push([sound.sampleRate,sound.numberOfChannels,sound.length]);
    return sound;
   };
   Object.defineProperty(window,"__stockStageNativeProof",{get:()=>({bitmaps:[...bitmaps],audios:[...audios]})});
   const markerDraws=[],canvasProto=CanvasRenderingContext2D.prototype,originalDraw=canvasProto.drawImage;
   canvasProto.drawImage=function(image,...args){
    if(this.canvas.id==="duel"&&image.width===341&&image.height===64&&args.length===8){
     const m=this.getTransform(),entry={args,ctm:[m.a,m.b,m.c,m.d,m.e,m.f]};
     if(JSON.stringify(entry)!==JSON.stringify(markerDraws.at(-1)))markerDraws.push(entry);
    }
    return Reflect.apply(originalDraw,this,[image,...args]);
   };
   Object.defineProperty(window,"__stockWinMarkerDraws",{get:()=>markerDraws.slice()});
   const started=[],resultCues=[],koCues=[],bgmTransfers=[],proto=AudioBufferSourceNode.prototype,
    sourceStart=proto.start,sourceStop=proto.stop;
   const markBgm=(kind,node)=>{
    const s=node.buffer;
    if(node.loop&&s?.sampleRate===16000&&s.numberOfChannels===2&&[770688,929088].includes(s.length))
     bgmTransfers.push([kind,s.length]);
   };
   proto.stop=function(...args){markBgm("stop",this);return Reflect.apply(sourceStop,this,args);};
   Object.defineProperty(window,"__stockRematchBgmTransfer",{get:()=>bgmTransfers.slice()});
   proto.start=function(...args){
    const s=this.buffer;
    markBgm("start",this);
    if(s?.sampleRate===16000&&s.numberOfChannels===2&&[691200,770688,479808].includes(s.length))
     started.push({frames:s.length,loop:this.loop,state:this.context.state,offset:args[1]??0});
    if(s&&(s.sampleRate===11025&&s.numberOfChannels===1&&s.length===12960||
        s.sampleRate===22050&&s.numberOfChannels===1&&s.length===58204))
     resultCues.push({frames:s.length,rate:s.sampleRate,running:this.context.state==="running"});
    if(s?.numberOfChannels===1&&(s.sampleRate===44100&&s.length===8064||
       s.sampleRate===22050&&[7423,57152,19264,15296,10944,58204].includes(s.length)))
     koCues.push(s.length);
    return Reflect.apply(sourceStart,this,args);
   };
   Object.defineProperty(window,"__stockFightTrackStarts",{get:()=>started.map(row=>({...row}))});
   Object.defineProperty(window,"__stockFreshKoCues",{get:()=>koCues.slice()});
   Object.defineProperty(window,"__stockFreshResultCues",{get:()=>resultCues.map(row=>({...row}))});
  });
 },
 async afterLoading({page,read,until,detached,fighterMusic,pendingMusic}){
  assert.deepEqual([detached.fighters,detached.assists,detached.selectedMap],[["ichigo","naruto"],["kon","garra"],"xianshi"]);
  const requests=[], responses=[];
  const filter=event=>new URL(event.url()).pathname.match(/\/original-assets\/(xianshi|fight-bgm|map-thumbnails)\/([^/]+)$/);
  page.on("request",req=>{const m=filter(req);if(m)requests.push(m.slice(1));});
  page.on("response",res=>{const m=filter(res);if(m)responses.push({key:m[1],file:m[2],status:res.status()});});
  assert.deepEqual(requests,[]);
  const expectCount=audioEnabled?6:5;
  const state=await until("Original signed loading did not reach expected scope",270,35,read,b=>b.loading?.completed===expectCount&&
   (audioEnabled?b.loading.phase==="panel-in":b.loading.boundary?.reason==="bgm-not-ported"));
  assert.equal(state.loading.jobsDispatched,expectCount);
  assert.equal(state.loading.total,6);
  const beforeProgress=state.events.filter(e=>e.type==="load-progress"&&e.job?.kind==="map");
  assert.deepEqual(beforeProgress,[],"Original map job supplies no progress delegate.");
  assert.deepEqual(requests.filter(([root])=>root==="xianshi").map(([,f])=>f).sort(),stageFiles);
  assert.deepEqual(requests.filter(([root])=>root==="map-thumbnails"),[]);
  assert(responses.every(x=>x.status===200));
  const native=await page.evaluate(()=>window.__stockStageNativeProof);
  assert(native.bitmaps.every(r=>r.native&&r.id==="xianshi"));
  assert.deepEqual(native.bitmaps.map(r=>`${r.width}×${r.height}`).sort(),["800×600","1000×397","30×229","79×48"].sort());
  assert.deepEqual(state.events.filter(e=>e.type==="load-complete").map(e=>[e.job.kind,e.job.id]),[
   ["fighter","ichigo"],["fighter","naruto"],["assist","kon"],["assist","garra"],["map","xianshi"],
   ...(audioEnabled?[["fight-bgm",null]]:[]),
  ]);
  let final=state;
  if(audioEnabled){
   assert.deepEqual(requests.filter(([root])=>root==="fight-bgm").map(([,f])=>f),tracks);
   assert.deepEqual(native.audios,[[16000,2,691200],[16000,2,770688],[16000,2,479808]]);
   const ready=await until("Original resource-complete panel slide/hold did not finish",110,35,read,b=>b.loading?.phase==="ready-boundary");
   const times=Object.fromEntries(ready.events.filter(e=>e.type.startsWith("loading-panel-")||e.type==="loading-ready-boundary")
    .map(e=>[e.type,e.at]));
   assert.equal(times["loading-panel-hold"]-times["loading-panel-in"],1000);
   assert.equal(times["loading-ready-boundary"]-times["loading-panel-hold"],2000);
   assert.equal(ready.loading.panelY,80);
   final=ready;
  }else{
   assert.deepEqual(requests.filter(([root])=>root==="fight-bgm"),[]);
   await page.clock.runFor(600);
   final=await read();
   assert.deepEqual([final.loading.completed,final.loading.jobsDispatched,final.loading.boundary.reason],[5,5,"bgm-not-ported"]);
  }
  assert.equal(final.stage,"loading");
  assert.equal(final.inputReady,false);
  const audio=await readStockSelectionAudioProbe(page);
  assertSelectionBgmHandsToLoading(fighterMusic,pendingMusic,audio);
  let reentry=null;
  if(rematchIntro){
   const readIntro=()=>page.evaluate(()=>{
    const r=window.bvnLocalDuelEvidence;
    return {scope:r?.scope,now:r?.rows?.at(-1),music:r?.musicStarted,select:window.bvnCharacterSelectEvidence?.rematch,
     gauges:r?.gauges,started:window.__stockFightTrackStarts};
   });
   const intro=await until("True new GameState did not enter source character introductions",120,19,readIntro,
    x=>x.scope==="stock-rematch-intro"&&x.now?.movie?.id==="ichigo");
   assert(intro.music);assert.equal(intro.now.hudVisible,false);assert.equal(intro.now.sourceActionOpen,false);
   if(rematchGauges)assert.deepEqual(intro.gauges,{painted:false,samples:0,seats:null});
   assert.deepEqual(intro.started,[{frames:770688,loop:true,state:"running",offset:0}]);
   assert.deepEqual(intro.select.rows.filter(x=>x.attached).map(x=>x.frame),Array.from({length:18},(_,i)=>i===17?26:i+10));
   const p2=await until("Source Naruto intro was absent",310,24,readIntro,x=>x.now?.movie?.id==="naruto");
   assert.equal(p2.now.hudVisible,false);assert.equal(p2.now.camera.focus,2);
   if(output)screenshot=await page.screenshot();
   if(rematchPlay){
    await until("Original F58 input lock missing",350,20,readIntro,x=>x.now?.origin?.opening?.rootFrame===58);
    await page.keyboard.down("j");await page.clock.runFor(39);await page.keyboard.up("j");
   }
   await until("Source F88 did not complete the rebuilt native intro",410,24,readIntro,x=>x.now?.sourceActionOpen===true);
   const finalIntro=await page.evaluate(()=>window.bvnLocalDuelEvidence);
   assert.equal(finalIntro.playableRematch,rematchPlay);
   const rows=finalIntro.rows;
   for(const [id,first,end] of [["ichigo",861,921],["naruto",1118,1178]])
    assert.deepEqual([...new Set(rows.filter(r=>r.movie?.id===id).map(r=>r.movie.frame))],
     Array.from({length:61},(_,i)=>first+i).filter(f=>f<=end));
   assert.deepEqual(rows.filter(r=>r.idle).map(r=>[r.idle.seat,r.idle.sourceFrame]),[[1,922],[2,1179]]);
   const fight=rows.find(r=>r.origin.opening?.rootFrame===58);
   assert(fight&&fight.hudVisible&&!fight.sourceActionOpen&&fight.clockTime===60);
   const openRow=rows.find(r=>r.origin?.opening?.rootFrame===88&&r.sourceActionOpen);
   assert(openRow&&openRow.stage!=="active"&&!openRow.p1.j,"F88 remains the intro wall, not an active input wall.");
   if(rematchPlay)assert(rows.some(r=>r.origin?.opening?.rootFrame>=58&&!r.sourceActionOpen&&r.p1.j),
    "The physical pre-unlock key was not received as a locked input sample.");
   assert(rows.every(r=>r.clockTime===60&&r.p1.hp===1000&&r.p2.hp===1000));
   reentry={twoAuthenticIntros:true,sourceReadyFrame:88,playableRematch:rematchPlay};
   if(rematchPlay){
    const cdp=await page.context().newCDPSession(page);
    const point=async(key,id)=>{
     const box=await page.locator(`#local-duel-controls [data-key="${key}"]`).boundingBox();
     assert(box&&box.width>=36);return {id,x:Math.floor(box.x+box.width/2),y:Math.floor(box.y+box.height/2)};
    };
    const touch=async(type,...points)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points});
    const newest=()=>page.evaluate(()=>window.bvnLocalDuelEvidence.rows.at(-1));
    const gap=r=>r.p2.x-r.p1.x;
    const fresh=await until("No fresh playable world after F88",15,8,newest,r=>r.stage==="active");
    assert.deepEqual([fresh.p1.id,fresh.p2.id,fresh.p1.hp,fresh.p2.hp,fresh.clockTime,fresh.round],
     ["ichigo","naruto",1000,1000,60,1]);
    assert(!fresh.p1.j&&!fresh.p2.j&&!fresh.contacts.length,"Old input leaked into fresh bout");
    await touch("touchStart",await point("KeyD",1),await point("ArrowLeft",2));
    const walked=await until("Fresh P1 and P2 did not move independently",65,17,newest,r=>gap(r)<=45);
    await touch("touchEnd");await page.clock.runFor(50);
    assert(walked.p1.x>fresh.p1.x&&walked.p2.x<fresh.p2.x);
    async function hit(key,id,attacker,target,sourceFrame,rawHp){
     const start=await newest();
     await touch("touchStart",await point(key,id));await page.clock.runFor(39);await touch("touchEnd");
     const done=await until("The new match had no true "+attacker+" contact",80,9,newest,
      r=>r.tick>start.tick&&r.contacts.some(c=>c.attacker===attacker&&c.target===target&&c.sourceFrame===sourceFrame));
     assert.equal(done[target].hp,rawHp);
     return done;
    }
    const history=()=>page.evaluate(()=>window.bvnLocalDuelEvidence.rows);
    async function finishGroundJ1Ko({touchOffset=0,expectedMusicStarts=1}={}){

     const neutral=r=>r.p1.frame===1&&r.p2.frame===1&&r.p1.actionState===0&&r.p2.actionState===0&&
      !r.frozen&&!r.p1.inAir&&!r.p2.inAir&&!r.p1.j&&!r.p1.left&&!r.p1.right;
     const ready=()=>until("Fresh KO actors did not recover to neutral",105,16,newest,neutral);
     let finalHit,cueBase;
     for(let i=1;i<25;i++){
      let row=await ready(),safe=r=>gap(r)>=22&&gap(r)<=47&&r.p1.facing===1&&r.p2.facing===-1;
      for(let n=0;!safe(row)&&n<16;n++){
       await touch("touchStart",await point(gap(row)<22?"KeyA":"KeyD",20+i+touchOffset));
       await page.clock.runFor(gap(row)>57?92:35);await touch("touchEnd");
       row=await ready();
      }
      assert(safe(row),"Expected source grounded J range, gap "+gap(row));
      assert.deepEqual([row.p1.hp,row.p2.hp,row.p1.y,row.p2.y,row.round],[1000,1000-40*i,570,570,1]);
      if(i===24)cueBase=(await page.evaluate(()=>window.__stockFreshKoCues)).length;
      await touch("touchStart",await point("KeyJ",80+i+touchOffset));
      const admission=await until("Physical J did not reach F127",18,8,newest,r=>r.tick>row.tick&&r.p1.admitted===127&&r.p1.j);
      await touch("touchEnd");
      const hit=await until("No grounded J contact at "+(i+1),50,12,
       ()=>page.evaluate(tick=>window.bvnLocalDuelEvidence.rows.find(r=>r.tick>=tick&&r.contacts.length)??null,admission.tick),Boolean);
      const c=hit.contacts[0];
      assert.deepEqual([c.attacker,c.target,c.kind,c.hpBefore,c.hpAfter,hit.p2.hp],
       ["p1","p2",i===24?"ko":"hit",1000-40*i,960-40*i,960-40*i]);
      assert([131,132].includes(c.sourceFrame)&&!hit.p1.j&&!hit.p2.j&&hit.clockTime>0);
      if(i===24)finalHit=hit;
      if(i%5===4)process.stderr.write(`Fresh CDP J1 hit ${i+1}: Naruto HP ${hit.p2.hp}, timer ${hit.clockTime}\n`);
     }
     assert.deepEqual([finalHit.gamePhase,finalHit.p2.alive,finalHit.result.ko.uiPhase,finalHit.result.ko.actorFrame],
      ["ko-result",false,"delay",1033]);
     const ko=await until("No actual visible original KO card",220,16,newest,
      r=>r.result?.ko?.sourceFrame===155&&r.result.ko.locked);
     assert.equal(ko.clockTime,finalHit.clockTime);
     const painted=await page.evaluate(()=>window.bvnLocalDuelEvidence.resultPaint.koPaint);
     assert.equal(painted?.frame,155);
     if(output)screenshot=await page.screenshot();
     const won=await until("Fresh KO has no winner pose",570,16,newest,
      r=>r.result?.card?.kind==="winner"&&r.result.card.frame===56&&r.result.pose?.frame===963);
     assert.deepEqual([won.result.p1Wins,won.result.p2Wins,won.result.outcome.cause],[1,0,"ko"]);
     const rows=await history();
     assert(rows.some(r=>r.result?.ko?.sourceFrame===190&&!r.result.ko.locked));
     assert(rows.some(r=>r.p2.frame===1061)&&rows.some(r=>r.p2.frame===1070&&r.p2.actionState===30));
     assert(!rows.some(r=>r.p2.frame===1228||r.result?.card?.kind==="timeOver"));
     assert.deepEqual((await page.evaluate(()=>window.__stockFreshKoCues)).slice(cueBase),
      [8064,7423,57152,19264,15296,10944,58204]);
     const reset=await until("Fresh KO did not build round 2",625,16,newest,r=>r.round===2);
     assert.equal(reset.result.nextRound.rootFrame,10);
     assert.equal(reset.sourceActionOpen,false,"The KO transition callback must not report a stale action gate");
     await touch("touchStart",await point("KeyJ",touchOffset+109));await page.clock.runFor(96);await touch("touchEnd");
     const open=await until("Fresh KO did not open round 2",210,16,newest,r=>r.round===2&&r.sourceActionOpen);
     const gated=(await history()).filter(r=>r.round===2&&r.tick<open.tick);
     assert(gated.some(r=>r.p1.j)&&gated.every(r=>!r.sourceActionOpen&&!r.p1.admitted));
     assert.deepEqual([open.p1.hp,open.p2.hp,open.clockTime,open.result.nextRound.rootFrame],[1000,1000,60,88]);
     assert.deepEqual(await page.evaluate(()=>window.__stockFightTrackStarts),
      Array.from({length:expectedMusicStarts},()=>({frames:770688,loop:true,state:"running",offset:0})));
     return ko;
    }
    await hit("KeyJ",3,"p1","p2",131,960);
    if(rematchKo){
     const ko=await finishGroundJ1Ko();
     if(!rematchReturn)return {jobsCompleted:expectCount,actualFinalStage:"rematch-ko-round-2",playableRematch:true,
      physicalJ1Hits:25,koTimer:ko.clockTime,nativeKoCard:155,originalWinner:[1,0]};
     await touch("touchStart",await point("KeyD",111),await point("ArrowLeft",112));
     await until("Neither fighter approached in round 2",80,17,newest,r=>gap(r)<=45);
     await touch("touchEnd");await page.clock.runFor(50);
     const scored=await hit("KeyJ",113,"p1","p2",131,960);
     assert.equal(scored.round,2);
     await page.clock.runFor(58000);
     const second=await until("Round 2 did not reach actual TIME OVER",240,16,newest,
      r=>r.round===2&&r.clockTime===0&&r.result?.card?.kind==="timeOver");
     assert.deepEqual([second.p1.hp,second.p2.hp,second.result.p1Wins,second.result.p2Wins],[1000,960,2,0]);
     const final=await until("Second native winner and both win marks did not appear",280,16,newest,
      r=>r.result?.card?.kind==="winner"&&r.result.card.frame===56&&r.result.winMarks.length===2);
     assert.deepEqual(final.result.winMarks.map(m=>[m.win,m.frame,m.x]),[[1,20,333.5],[2,20,303.5]]);
     const readReturn=()=>page.evaluate(()=>({
      board:window.bvnCharacterSelectEvidence,duel:window.bvnLocalDuelEvidence.rows.at(-1),
      returned:window.bvnLocalDuelEvidence.returnedToSelect,
      hidden:document.querySelector("#local-duel-controls").hidden,
      sound:window.__stockRematchBgmTransfer,
     }));
     const cover=await until("Original incoming F26 did not cover round 2",510,8,readReturn,
      r=>r.duel.round===2&&r.duel.result?.transitionFrame===26);
     assert(!cover.returned&&cover.board.stage==="loading");
     assert(!cover.sound.some(([kind,frames])=>kind==="stop"&&frames===770688));
     const enter=await until("F26 did not build a fresh native selection board",70,8,readReturn,
      r=>r.returned&&r.board.stage==="fighter"&&r.board.phase==="enter");
     assert(enter.hidden&&!enter.board.inputReady&&enter.board.verified);
     assert.deepEqual([enter.duel.round,enter.duel.result.completedRound,enter.duel.result.p1Wins,enter.duel.result.p2Wins,
      enter.duel.result.phase,enter.duel.sourceActionOpen],[3,2,2,0,"character-select",false]);
     const finale=(await history()).filter(r=>r.tick>=final.tick);
     assert(finale.some(r=>r.result.transitionFrame===26));
     assert(!finale.some(r=>r.result.transitionFrame===45||r.result.nextRound?.round===3));
     await page.clock.runFor(300);
     assert.equal((await readReturn()).board.inputReady,false);
     const select=await until("Fresh original board did not open after 500ms",45,18,readReturn,r=>r.board.inputReady);
     assert.equal(select.duel.tick,enter.duel.tick);
     assert.deepEqual(select.board.focus,[0,9]);
     assert.deepEqual(select.board.seats.map(s=>[s.frame,s.id,s.hidden]),[[null,null,false],[null,null,false]]);
     assert.deepEqual(select.sound,[["start",929088],["stop",929088],["start",770688],["stop",770688],["start",929088]]);
     if(rematchThird){
      const board=()=>page.evaluate(()=>window.bvnCharacterSelectEvidence);
      const view=()=>page.evaluate(()=>({now:window.bvnLocalDuelEvidence.rows.at(-1),
       bout:window.bvnLocalDuelEvidence.bout,show:window.bvnLocalDuelEvidence.playableRematch,
       select:window.bvnCharacterSelectEvidence}));
      const touchAt=async(x,y,id)=>{
       const rect=await page.locator("#duel").boundingBox();
       await touch("touchStart",{id,x:Math.round(rect.x+rect.width*x/800),y:Math.round(rect.y+rect.height*y/600)});
       await touch("touchEnd");
      };
      await touchAt(40,125,120);
      assert.deepEqual((await board()).seats[0],{slot:0,frame:5,id:"ichigo",hidden:false});
      await until("Third fighter P1 F13 missing",35,16,board,r=>r.seats?.[0].frame===13);
      await touchAt(760,125,121);
      assert.deepEqual((await board()).seats[1],{slot:9,frame:5,id:"naruto",hidden:false});
      await until("Third assist board never opened",90,16,board,r=>r.stage==="assist"&&r.inputReady);
      await touchAt(40,125,122);
      assert.equal((await board()).seats[0].id,"kon");
      await until("Third assist P1 F13 missing",35,16,board,r=>r.seats?.[0].frame===13);
      await touchAt(760,125,123);
      assert.equal((await board()).seats[1].id,"garra");
      const map=await until("Third map selection never opened",90,16,board,r=>r.stage==="map"&&r.inputReady);
      assert.deepEqual([map.fighters,map.assists,map.mapId],[["ichigo","naruto"],["kon","garra"],"random"]);
      const tapZone=async(zone,id)=>touchAt(zone.x+zone.width/2,zone.y+zone.height/2,id);
      await tapZone(map.mapPaint.hitZones.right,124);
      const mapped=await until("Third Xianshi map not focused",35,16,board,r=>r.mapId==="xianshi");
      await tapZone(mapped.mapPaint.hitZones.center,125);
      const loading=await until("Fresh third loading never built",110,16,board,r=>r.stage==="loading");
      assert.deepEqual([loading.loading.jobsDispatched,loading.loading.completed,loading.selectedMap],[0,0,"xianshi"]);
      const resources=await until("Fresh third loading never completed six independent jobs",550,24,board,
       r=>r.loading?.phase==="ready-boundary");
      assert.deepEqual(resources.events.filter(e=>e.type==="load-complete").map(e=>[e.job.kind,e.job.id]),
       [["fighter","ichigo"],["fighter","naruto"],["assist","kon"],["assist","garra"],["map","xianshi"],["fight-bgm",null]]);
      const thirdIntro=await until("Third native scene did not show authentic Ichigo intro",240,16,view,
       r=>r.bout===3&&r.now?.movie?.id==="ichigo");
      assert(!thirdIntro.now.hudVisible&&!thirdIntro.now.sourceActionOpen);
      await until("Third native scene did not show authentic Naruto intro",280,16,view,r=>r.bout===3&&r.now?.movie?.id==="naruto");
      const playing=await until("Third native match never opened at F88",420,16,view,
       r=>r.bout===3&&r.show&&r.now.stage==="active"&&r.now.sourceActionOpen);
      assert.deepEqual([playing.now.round,playing.now.clockTime,playing.now.p1.hp,playing.now.p2.hp],[1,60,1000,1000]);
      assert(!playing.now.p1.j&&!playing.now.p2.j&&playing.now.contacts.length===0);
      if(thirdResults)assert.deepEqual([playing.now.result.p1Wins,playing.now.result.p2Wins,playing.now.result.winMarks.length],[0,0,0]);
      else assert(!playing.now.result);
      assert((await history()).some(r=>r.origin?.opening?.rootFrame===88&&r.sourceActionOpen));
      await touch("touchStart",await point("KeyD",127),await point("ArrowLeft",128));
      await until("Third handoff has no native movement",80,17,newest,r=>gap(r)<=45);
      await touch("touchEnd");await page.clock.runFor(50);
      const thirdStrike=await hit("KeyJ",129,"p1","p2",131,960);
      assert.equal(thirdStrike.round,1);
      if(output)screenshot=await page.screenshot();
      assert.deepEqual(await page.evaluate(()=>window.__stockRematchBgmTransfer),
       [["start",929088],["stop",929088],["start",770688],["stop",770688],["start",929088],["stop",929088],["start",770688]]);
      if(thirdKo){
       const ko=await finishGroundJ1Ko({touchOffset:130,expectedMusicStarts:2});
       return {jobsCompleted:6,actualFinalStage:"third-bout-ko-round-2",playableRematch:true,previousWinner:[2,0],
        thirdKoHits:25,thirdKoTimer:ko.clockTime,thirdKoWin:[1,0]};
      }
      if(thirdResults){
       const resultBase=(await page.evaluate(()=>window.__stockFreshResultCues)).length;
       await page.clock.runFor(58000);
       const time=await until("Third bout has no genuine TIME OVER",300,16,newest,r=>r.clockTime===0&&r.result?.card?.kind==="timeOver");
       assert.deepEqual([time.round,time.result.p1Wins,time.result.p2Wins,time.result.winMarks.length],[1,1,0,0]);
       const winner=await until("Third bout lacks original perfect winner",320,16,newest,r=>
        r.result?.card?.kind==="winner"&&r.result.card.frame===56&&r.result.pose?.frame===963);
       assert.deepEqual(winner.result.winMarks.map(s=>[s.seat,s.win,s.frame,s.x]),[[1,1,20,333.5]]);
       assert.deepEqual((await page.evaluate(()=>window.__stockFreshResultCues)).slice(resultBase),
        [{frames:12960,rate:11025,running:true},{frames:58204,rate:22050,running:true}]);
       if(output)screenshot=await page.screenshot();
       const again=await until("Third bout did not open its real round 2",560,16,newest,r=>r.round===2&&r.sourceActionOpen);
       assert.deepEqual([again.result.nextRound.rootFrame,again.p1.hp,again.p2.hp,again.clockTime,again.result.p1Wins,again.result.p2Wins],
        [88,1000,1000,60,1,0]);
       assert((await history()).some(r=>r.round===1&&r.result?.transitionFrame===26));
       return {jobsCompleted:6,actualFinalStage:"third-bout-round-2",playableRematch:true,previousWinner:[2,0],thirdTimedWin:[1,0]};
      }
      return {jobsCompleted:6,actualFinalStage:"third-native-bout",playableRematch:true,previousWinner:[2,0],
       thirdRawHp:[thirdStrike.p1.hp,thirdStrike.p2.hp],sourceHit:131};
     }
     await page.clock.runFor(175);
     if(output)screenshot=await page.screenshot();
     const rect=await page.locator("#duel").boundingBox();
     const pick={id:114,x:Math.round(rect.x+rect.width*110/800),y:Math.round(rect.y+rect.height*125/600)};
     await touch("touchStart",pick);await touch("touchEnd");
     const focus=(await readReturn()).board;
     assert.deepEqual(focus.focus,[1,9]);
     assert.equal(focus.events.at(-1).soundId,223);
     await touch("touchStart",pick);await touch("touchEnd");
     const confirm=(await readReturn()).board;
     assert.deepEqual(confirm.seats[0],{slot:1,frame:5,id:"rukia",hidden:false});
     assert.equal(confirm.events.at(-1).soundId,224);
     await page.clock.runFor(350);
     const settled=(await readReturn()).board;
     assert.deepEqual(settled.seats[0],{slot:1,frame:13,id:"rukia",hidden:true});
     assert.equal(settled.seats[1].hidden,false);
     return {jobsCompleted:expectCount,actualFinalStage:"fresh-fighter-select",playableRematch:true,
      resultCauses:["ko","time-over"],physicalJ1Hits:25,koTimer:ko.clockTime,originalWinner:[2,0],freshSelection:true};
    }
    if(rematchResult){
     const cueBase=(await page.evaluate(()=>window.__stockFreshResultCues)).length;
     await page.clock.runFor(58000);
     const time=await until("Fresh rematch timer did not reach original TIME OVER",250,25,newest,
      r=>r.stage==="active"&&r.clockTime===0&&r.result?.card?.kind==="timeOver");
     assert.deepEqual([time.p1.hp,time.p2.hp,time.gamePhase,time.result.p1Wins,time.result.p2Wins],[1000,960,"time-over",1,0]);
     if(rematchWinMarks){
      assert.deepEqual(time.result.winMarks,[],"Mark must wait for showWins, not time-zero score");
      assert.deepEqual(await page.evaluate(()=>window.__stockWinMarkerDraws),[]);
     }
     const winner=await until("Fresh timed win did not reach original perfect card/pose",260,16,newest,
      r=>r.result?.card?.kind==="winner"&&r.result.card.frame===56&&r.result.pose?.frame===963);
     assert.deepEqual([winner.result.card.seat,winner.result.card.perfect],[1,true]);
     if(rematchWinMarks){
      const witness=await page.evaluate(()=>({draws:window.__stockWinMarkerDraws,paint:window.bvnLocalDuelEvidence.resultPaint.winMarks,
       frames:window.bvnLocalDuelEvidence.rows.flatMap(r=>r.result?.winMarks?.map(m=>m.frame)??[])}));
      assert.deepEqual([...new Set(witness.frames)],Array.from({length:11},(_,i)=>i+10));
      assert.deepEqual(witness.paint,[{seat:1,win:1,frame:20,sx:310,sy:0,x:333.5,y:71.9}]);
      assert(witness.draws.length>1);
      for(const {args,ctm} of witness.draws){
       assert(args[0]%31===0&&args[0]>=0&&args[0]<=310);
       assert.deepEqual(args.slice(1),[0,31,32,333.5,71.9,31,32]);
       assert(ctm[0]>0&&ctm[3]>0&&ctm[1]===0&&ctm[2]===0);
      }
      assert.deepEqual(witness.draws.at(-1).args,[310,0,31,32,333.5,71.9,31,32]);
     }
     const cues=(await page.evaluate(()=>window.__stockFreshResultCues)).slice(cueBase);
     assert.deepEqual(cues,[{frames:12960,rate:11025,running:true},{frames:58204,rate:22050,running:true}]);
     if(output)screenshot=await page.screenshot();
     const round=await until("Fresh native result did not reset round 2",420,16,newest,r=>r.round===2);
     assert.deepEqual([round.clockTime,round.p1.hp,round.p2.hp,round.result.p1Wins,round.result.p2Wins],[60,1000,1000,1,0]);
     const before=await page.evaluate(()=>window.bvnLocalDuelEvidence.rows);
     assert(before.some(r=>r.round===1&&r.result?.transitionFrame===26));
     const open=await until("Round 2 did not open after source gate",210,16,newest,r=>r.round===2&&r.sourceActionOpen);
     assert.equal(open.result.nextRound.rootFrame,88);
     if(rematchWinMarks){
      assert.deepEqual(open.result.winMarks,[{seat:1,win:1,start:10,frame:20,x:333.5,y:71.9}]);
      assert.deepEqual(await page.evaluate(()=>window.bvnLocalDuelEvidence.resultPaint.winMarks),
       [{seat:1,win:1,frame:20,sx:310,sy:0,x:333.5,y:71.9}]);
     }
     assert.deepEqual(await page.evaluate(()=>window.__stockFightTrackStarts),[{frames:770688,loop:true,state:"running",offset:0}]);
     return {jobsCompleted:expectCount,nativeMapBitmaps:native.bitmaps.length,nativeFightTracksDecoded:native.audios.length,
      actualFinalStage:"rematch-round-2",playableRematch:true,firstNewTimedWin:[1,0],p1HitBeforeTimeout:40,secondsAtRound2:60,originalWinMark:rematchWinMarks};
    }
    if(output)screenshot=await page.screenshot();
    await page.clock.runFor(950);
    if(gap(await newest())>42){
     await touch("touchStart",await point("ArrowLeft",4));
     await until("Fresh P2 failed to approach for reciprocal J",60,17,newest,r=>gap(r)<=36);
     await touch("touchEnd");await page.clock.runFor(50);
    }
    await hit("Numpad1",5,"p2","p1",132,980);
    assert.deepEqual(await page.evaluate(()=>window.__stockFightTrackStarts),[{frames:770688,loop:true,state:"running",offset:0}]);
    reentry={...reentry,physicalP1J:40,physicalP2J:20,activeAssistClaim:false};
    if(rematchAssists){
     assert.equal(await page.evaluate(()=>window.bvnLocalDuelEvidence.sequentialAssists),true);
     await page.clock.runFor(1100);
     async function assist(key,id){
      await touch("touchStart",await point(key,id));await page.clock.runFor(43);await touch("touchEnd");
     }
     await assist("KeyO",6);
     const kon=await until("Kon never produced the new bout's authenticated F15 pause",120,16,newest,r=>r.kon?.frame===15&&r.kon?.paused);
     assert.deepEqual(kon.assistPause,[1]);
     if(rematchGauges){
      const g=await page.evaluate(()=>window.bvnLocalDuelEvidence.gauges);
      assert(g.painted&&g.samples>0&&g.seats[0].fzqi<100&&g.seats[1].fzqi===100,
       "The real independent source bars must reflect Kon's actual spend.");
     }
     const oldKon=kon.kon.frame;
     await assist("Numpad6",7); // Intentional overlap denied in this scope.
     const denied=await newest();
     assert(denied.kon.frame>=oldKon&&!denied.garra.visible&&denied.garra.fzqi===100);
     await until("Kon failed to leave the new bout",230,22,newest,r=>r.kon?.frame===101&&!r.kon.visible);
     await assist("Numpad6",8);
     const garra=await until("Garra's new-bout detached child never drew",250,16,newest,r=>r.garra?.child?.frame===7&&r.garra.child.visible);
     assert(garra.garra.frame>=44&&garra.garra.fzqi<100&&!garra.kon.visible);
     if(rematchGauges){
      const g=await page.evaluate(()=>window.bvnLocalDuelEvidence.gauges);
      assert(g.painted&&g.seats[1].fzqi<100&&g.seats[0].qi>0&&g.seats[1].qi>0,
       "Signed gain/damage-derived native gauges must follow the active bout.");
     }
     if(output)screenshot=await page.screenshot();
     await until("Garra failed to leave the new bout",180,22,newest,r=>r.garra?.frame===84&&!r.garra.visible);
     assert.deepEqual(await page.evaluate(()=>window.__stockFightTrackStarts),[{frames:770688,loop:true,state:"running",offset:0}]);
     reentry={...reentry,activeAssistClaim:"bounded sequential Kon then Garra",concurrentAssistClaim:false};
     if(rematchGauges)reentry.nativeBattleGauges=true;
    }
   }
  }else if(output)screenshot=await page.screenshot();
  return {jobsCompleted:expectCount,nativeMapBitmaps:native.bitmaps.length,nativeFightTracksDecoded:native.audios.length,
   actualFinalStage:final.stage,actualLoadingPhase:final.loading.phase,playableRematch:false,...(reentry?{reentry}:{})};
 },
});
if(screenshot)await writeFile(output,screenshot,{flag:"wx"});
console.log(JSON.stringify(result));
