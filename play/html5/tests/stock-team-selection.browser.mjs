import assert from "node:assert/strict";
import {playSasukeHighQi,finishHighQiSeries,reachFinalRenji,finishFinalRenji,playFinalRenjiDownU,chargeSasukeWithRenji,closeRenjiCharge,playSasukeMaximumQi} from "./helpers/stock-team-sasuke-high-qi.mjs";
import {finishLeeComeback} from "./helpers/stock-team-lee-comeback.mjs";
import {playNarutoGroundKo} from "./helpers/stock-team-naruto-player-approach.mjs";
import {readTeamCpuFirstFixture} from "./helpers/stock-team-cpu-first-fixtures.mjs";
import {createRequire} from "node:module";
import {writeFile} from "node:fs/promises";
import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
async function run(){
 const c=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const battleMode=process.env.BVN_TEAM_BATTLE,fullSeries=["series","series-ko","kon-ko-swap"].includes(battleMode),playerCombat=battleMode==="p1-combat",playerLastKo=battleMode==="p1-series-ko-last",playerSecondKo=battleMode==="p1-series-ko-second",playerSeries=playerLastKo||playerSecondKo||battleMode==="p1-series",playerLoss=playerCombat||playerSeries||battleMode==="p1-loss",dualCombat=battleMode==="draw-combat",drawMode=dualCombat||battleMode==="draw",konMode=battleMode==="kon",konMissingCompanion=battleMode==="kon-missing-companion",openChad=["open-chad","open-dual"].includes(battleMode),leeSeries=battleMode==="player-lee-series",leeRelay=leeSeries||battleMode==="player-lee-ko-relay",leeKo=leeRelay||battleMode==="player-lee-ko-victory",leeWin=leeKo||battleMode==="player-lee-timewin",leeChad=battleMode==="open-lee-chad",leeIchigo=battleMode==="open-lee-ichigo",leafDual=battleMode==="open-lee-sasuke",renjiRemoteDirect=battleMode==="open-renji-sasuke-remote",openSasuke=renjiRemoteDirect||["open-sasuke","open-dual","open-lee-sasuke"].includes(battleMode),openRenji=renjiRemoteDirect||battleMode==="open-renji",playerRukia=["open-player-rukia","open-player-rukia-shijie"].includes(battleMode),shikaiPlayer=battleMode==="open-player-rukia-shijie",mirrorBody=battleMode==="open-naruto-mirror-body",narutoMirror=mirrorBody||battleMode==="open-naruto-mirror",narutoWin=battleMode==="player-naruto-ko",leeComeback=battleMode==="player-lee-full-comeback",leeHighQi=battleMode==="player-naruto-loss-lee-fourth-bisha",leeSafeThird=leeComeback||leeHighQi,leeLateKo=leeSafeThird||battleMode==="player-naruto-loss-lee-third-ko",leeReversal=leeLateKo||battleMode==="player-naruto-loss-lee-reversal",nativeLoss=leeReversal||battleMode==="player-naruto-loss",reverseBase=nativeLoss||narutoMirror||narutoWin||battleMode==="open-player-naruto",openPlayerSasuke=battleMode==="open-player-sasuke",openZeroLethal=battleMode==="open-cpu-ichigo-zero-lethal",cpuFixture=narutoMirror?null:readTeamCpuFirstFixture(reverseBase||leeIchigo?"open-cpu-ichigo":battleMode),openIchigoChad=leeChad||battleMode==="open-ichigo-chad",fieldDefeat=["lee","neji","kakashi"].find(id=>battleMode==="player-"+id+"-defeat"),fieldPlayer=(leeChad||leafDual||leeWin||leeIchigo?"lee":fieldDefeat)??["lee","neji","kakashi","gaara","temari","killerbee","ichigo_zero"].find(id=>"open-player-"+id.replaceAll("_","-")===battleMode),playerFixture=fieldPlayer?readTeamCpuFirstFixture("open-cpu-"+fieldPlayer.replaceAll("_","-")):null,openPair=Boolean(fieldPlayer)||playerRukia||narutoMirror||openChad||openSasuke||openRenji||openIchigoChad||openPlayerSasuke||Boolean(cpuFixture),firstPlayer=fieldPlayer?fieldPlayer:playerRukia?(shikaiPlayer?"rukia_shijie":"rukia"):reverseBase?"naruto":openPlayerSasuke?"sasuke":openRenji?"renji":openChad?"chad":"ichigo",firstOpponent=cpuFixture?.id??(openIchigoChad?"chad":openSasuke?"sasuke":"naruto"),playerChad=fieldPlayer||shikaiPlayer||playerLoss||drawMode||openChad||openPlayerSasuke||["rukia","rukia_shijie"].includes(cpuFixture?.id);
 const renjiCharge=["1","300"].includes(process.env.BVN_TEAM_RENJI_CHARGE);
 const cpuRebuild=process.env.BVN_TEAM_CPU_REBUILD==="1",cpuPreserve=process.env.BVN_TEAM_CPU_PRESERVE==="1";
 const arrowSwap=process.env.BVN_TEAM_ARROW_SWAP??null;
 if(arrowSwap)assert(["live","no-arrow"].includes(arrowSwap)&&battleMode==="open-cpu-uryuu"&&!cpuRebuild&&!cpuPreserve&&!renjiCharge);
 const arrowContact=process.env.BVN_TEAM_ARROW_SWAP_CONTACT??(arrowSwap==="live"?"required":"none");
 if(arrowSwap)assert(["required","none","either"].includes(arrowContact)&&!(arrowSwap==="no-arrow"&&arrowContact==="required"));
 const actualCpuHandoff=cpuRebuild||cpuPreserve||Boolean(arrowSwap);
 if(cpuRebuild)assert(narutoWin&&!renjiCharge&&!cpuPreserve,"Use the genuine player-naruto-ko branch for CPU replacement");
 if(cpuPreserve)assert(battleMode==="player-naruto-loss"&&!renjiCharge&&!cpuRebuild,"Use the genuine player-naruto-loss branch for retained CPU");
 // A reproducible replay seed drives the unmodified original CPU, never HP,
 // decisions, hit results, timing or movement. Other browser scenarios are untouched.
 if(battleMode==="kon-ko-swap")await c.addInitScript(()=>{let n=17;window.resetTeamReplaySeed=()=>{n=17;};Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);});
 if(battleMode&&!actualCpuHandoff)await c.addInitScript(charge=>{localStorage.setItem("bvn33-native-fight-time",charge?"-1":"30");localStorage.setItem("bvn33-native-fighter-life",charge?"5":"0.5");},renjiCharge);
 const errors=[],external=[];let blocked=0;const missing=process.env.BVN_TEAM_MISSING;p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.text().startsWith("Mode12"))console.error(m.text());});
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 if(missing)await c.route("**/assets/"+missing,async r=>{
   const seat=Number(process.env.BVN_TEAM_MISSING_SEAT??0);
   if(seat&&await p.evaluate(()=>window.bvnCharacterSelectEvidence?.teamLoading?.activeJob?.seat)!==seat)return r.continue();
   blocked++;return r.abort();
 });
 await c.addInitScript(rebuild=>{
   const metric=window.teamSelectionMedia={konDraws:0,stacks:0,sfx:0,samples:[],rukiaDraw:0,rukiaVoices:[],type1Fx:0,type2Fx:0,arrowPaint:0,arrowImpact:0,rebuildAudio:[],rebuildP2Inputs:[],arrowSettlementPaint:[],arrowSettlementImpact:[],arrowSettlementAudio:[]};
   if(rebuild)for(const type of ["keydown","keyup"])window.addEventListener(type,e=>{
     if(e.isTrusted&&/^(Arrow|Numpad)/.test(e.code)&&window.bvnStockTeamBattleEvidence?.phase==="active")
       metric.rebuildP2Inputs.push([type,e.code]);
   },true);
   const draw=CanvasRenderingContext2D.prototype.drawImage;
   CanvasRenderingContext2D.prototype.drawImage=function(...args){
     if(this.canvas.id==="duel"&&args[0]?.width===187&&args[0]?.height===1989&&args.length===9)metric.konDraws++;
     if(this.canvas.id==="duel"&&args[0]?.width===382&&args[0]?.height===3334)metric.rukiaDraw++;
     if(this.canvas.id==="duel"&&this.globalAlpha>0&&this.globalAlpha<.75)metric.stacks++;
     if(this.canvas.id==="duel"&&this.globalCompositeOperation==="lighter"&&args[0]?.width===116&&args[0]?.height===605)metric.type1Fx++;
     if(this.canvas.id==="duel"&&args[0]?.width===59&&args[0]?.height===184)metric.type2Fx++;
     if(this.canvas.id==="duel"&&args[0]?.width===512&&args[0]?.height===22){
       metric.arrowPaint++;
       const b=rebuild&&window.bvnStockTeamBattleEvidence;
       if((b?.phase==="settlement"||b?.phase==="active"&&b.clock.isTimerOver)&&b.p2.id==="uryuu")metric.arrowSettlementPaint.push({tick:b.worldTick,outerTick:b.outerTick,round:b.round,cell:args.slice(1,5)});
     }
     if(this.canvas.id==="duel"&&this.globalCompositeOperation==="lighter"&&args[0]?.width===59&&args[0]?.height===185){
       metric.arrowImpact++;
       const b=rebuild&&window.bvnStockTeamBattleEvidence;
       if((b?.phase==="settlement"||b?.phase==="active"&&b.clock.isTimerOver)&&b.p2.id==="uryuu")metric.arrowSettlementImpact.push({tick:b.worldTick,outerTick:b.outerTick,round:b.round,cell:args.slice(1,5)});
     }
     return draw.apply(this,args);
   };
   const start=AudioBufferSourceNode.prototype.start;
   AudioBufferSourceNode.prototype.start=function(...args){if(this.buffer&&!this.loop){if(this.buffer.sampleRate===22050&&this.buffer.length===35210)window.teamKonVoiceContext=this.context;metric.sfx++;metric.samples.push(this.buffer.length);if([107893,13205].includes(this.buffer.length))metric.rukiaVoices.push([this.buffer.length,args[1]??0,args[2]??null]);
     if(rebuild&&[7423,8064,16128].includes(this.buffer.length)){
       const b=window.bvnStockTeamBattleEvidence;
       if(b?.phase==="active")metric.rebuildAudio.push({round:b.round,tick:b.worldTick,samples:this.buffer.length,p2:b.p2.id,p2Frame:b.p2.frame});
       if((b?.phase==="settlement"||b?.phase==="active"&&b.clock.isTimerOver)&&b.p2.id==="uryuu"&&this.buffer.length===16128)
         metric.arrowSettlementAudio.push({tick:b.worldTick,outerTick:b.outerTick,round:b.round,samples:this.buffer.length,
           rate:this.buffer.sampleRate,channels:this.buffer.numberOfChannels,running:this.context.state==="running"});
     }
   }return start.apply(this,args);};
 },actualCpuHandoff);
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,notice:document.querySelector("#asset-status")?.textContent,media:window.teamSelectionMedia,battle:!!window.bvnStockTrainingFightEvidence}));
 async function wait(fn,label,max=600){for(let i=0;i<max;i++){const w=await read();if(errors.length)throw Error(errors.join(";"));if(fn(w))return w;await p.clock.runFor(22);await sleep(4);}throw Error(label+" "+JSON.stringify(await read()));}
 const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};
 const mid=z=>tap(z.x+z.width/2,z.y+z.height/2);
 const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);await p.goto(url.href);
 let w=await wait(w=>w.t?.boot?.button&&Math.abs(w.t.boot.panelY-100)<.001,"UPDATE",1200);await mid(w.t.boot.button);
 let generation=(await wait(w=>w.t.titleInput,"title")).t.generation;
 await tap(396,300);w=await wait(w=>w.t.menuInput,"menu");
 let rebuildSettings=null;
 if(actualCpuHandoff){
   // The real stock OPTION UI: LIFE 100% -> 50%, TIME 60s -> 30s.
   // Do not write storage, seed AI, reload or change the mission singleton.
   const prefs=()=>p.evaluate(()=>[localStorage.getItem("bvn33-native-fighter-life"),
     localStorage.getItem("bvn33-native-fight-time"),localStorage.getItem("bvn33-native-com-level")]);
   const prior=await prefs();assert.deepEqual(prior,[null,null,null]);
   await mid(w.t.rows.find(r=>r.key==="option"));await p.clock.runFor(220);
   w=await read();await mid(w.t.rows.find(r=>r.key==="option"));await p.clock.runFor(1150);
   w=await read();assert.equal(w.t.settings?.values.fightTime,60);assert.equal(w.t.settings.values.AI_level,1);
   assert.deepEqual(w.t.settings.rows.slice(4,6).map(r=>r.key),["fighterHP","fightTime"]);
   for(let i=0;i<4;i++)await p.keyboard.press("s");
   await p.keyboard.press("a");await p.keyboard.press("s");await p.keyboard.press("a");
   await p.clock.runFor(32);w=await read();assert.equal(w.t.settings.focus,5);assert.equal(w.t.settings.values.fightTime,30);
   assert.deepEqual(await prefs(),prior,"Options must remain pending until APPLY");
   for(let i=0;i<4;i++)await p.keyboard.press("s");
   await p.keyboard.press("j");await p.clock.runFor(32);
   const applied=await prefs();assert.deepEqual(applied,["0.5","30","1"]);
   generation=(await wait(w=>w.t.titleInput,"genuine OPTION APPLY returns to title")).t.generation;
   await tap(396,300);w=await wait(w=>w.t.menuInput,"menu after APPLY");
   rebuildSettings={prior,applied,mode12SourceLevel:6};
 }
 await mid(w.t.rows.find(r=>r.key==="team"));w=await wait(w=>w.t.rows.some(r=>r.key==="team-cpu"),"team submenu");
 await p.clock.runFor(360);w=await read();await mid(w.t.rows.find(r=>r.key==="team-cpu"));w=await read();await mid(w.t.rows.find(r=>r.key==="team-cpu"));
 w=await wait(w=>w.s?.mode===12&&w.s.inputReady||w.t?.menuInput&&w.notice?.includes("尚未准备"),"Mode12");
 if(!w.s){await sleep(200);await mid(w.t.rows.find(r=>r.key==="team-cpu"));w=await wait(w=>w.s?.mode===12&&w.s.inputReady,"Mode12 retry");}
 if(battleMode==="representative-roster"){
   const {verifyRepresentativeRoster}=await import("./helpers/representative-roster.mjs");
   await verifyRepresentativeRoster({p,wait,read,tap,mid,errors,external});
   return;
 }
 function picks(w,i,n){return w.s?.seats?.[i].teamPicks?.length===n;}
 const firstP1=fieldPlayer?playerFixture.tap:shikaiPlayer?[345,145]:reverseBase?[750,125]:openPlayerSasuke?[620,125]:[40,125],firstP1Id=fieldPlayer?fieldPlayer:shikaiPlayer?"rukia_shijie":reverseBase?"naruto":openPlayerSasuke?"sasuke":"ichigo";
 await tap(...firstP1);if(fieldPlayer||shikaiPlayer||openPlayerSasuke||reverseBase)await tap(...firstP1);w=await wait(w=>picks(w,0,1)&&w.s.inputReady,"P1 first");const slotP1=w.s.seats[0].slot;if(!fieldPlayer&&!shikaiPlayer&&!openPlayerSasuke&&!reverseBase)assert.equal(slotP1,1);
 await tap(...firstP1);w=await read();assert.deepEqual(w.s.seats[0].teamPicks,[firstP1Id]);assert.equal(w.s.seats[0].slot,slotP1);
 await tap(...(nativeLoss?[689,267]:playerChad?[275,217]:[110,125]));if(nativeLoss)await tap(689,267);else if(playerChad)await tap(275,217);else if(reverseBase)await tap(110,125);w=await wait(w=>picks(w,0,2)&&w.s.inputReady,"P1 second");if(!nativeLoss)assert.equal(w.s.seats[0].slot,playerChad?14:2);
 await tap(180,125);if(nativeLoss||playerChad)await tap(180,125);w=await wait(w=>picks(w,0,3)&&w.s.inputReady&&!w.s.seats[1].hidden,"P1 third");
 assert.deepEqual(w.s.seats[0].teamPicks,[firstP1Id,nativeLoss?"lee":playerChad?"chad":"rukia","renji"]);
 const firstP2=cpuFixture?.tap??(fullSeries||openIchigoChad?[275,217]:[40,125]),firstP2Id=cpuFixture?.id??(fullSeries||openIchigoChad?"chad":"ichigo");
 await tap(...firstP2);await tap(...firstP2);w=await wait(w=>picks(w,1,1)&&w.s.inputReady,"P2 first");
 await tap(...(leeComeback?[275,217]:[620,125]));await tap(...(leeComeback?[275,217]:[620,125]));w=await wait(w=>picks(w,1,2)&&w.s.inputReady,"P2 second");
 await tap(750,125);await tap(750,125);w=await wait(w=>w.s?.stage==="assist"&&w.s.inputReady,"assist");
 assert.deepEqual(w.s.fighterChoices,[[firstP1Id,nativeLoss?"lee":playerChad?"chad":"rukia","renji"],[firstP2Id,leeComeback?"chad":"sasuke","naruto"]]);
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1 assist");await tap(750,125);
 w=await wait(w=>w.s?.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.assists,["kon","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","city");await p.clock.runFor(400);await mid(w.s.mapPaint.hitZones.center);
 w=await wait(w=>w.s?.teamPlan,"selection boundary");const plan=w.s.teamPlan;
 if(openPair&&missing&&(fieldPlayer||playerRukia||openPlayerSasuke||reverseBase||firstP2Id===firstOpponent)){
   w=await wait(w=>w.s?.teamLoading?.phase==="failed"&&w.notice.includes("加载失败"),"missing signed first fighter source");
   const load=w.s.teamLoading,secondChad=leeChad&&Number(process.env.BVN_TEAM_MISSING_SEAT)===2,secondSasuke=leafDual&&Number(process.env.BVN_TEAM_MISSING_SEAT)===2;assert(blocked>0&&load.completed===(secondSasuke?4:secondChad?3:playerRukia?(shikaiPlayer?0:1):fieldPlayer||openPlayerSasuke||reverseBase?0:3)&&load.error.job.id===(secondSasuke?"sasuke":secondChad?"chad":fieldPlayer||playerRukia||openPlayerSasuke||reverseBase?firstPlayer:firstOpponent)&&load.error.job.seat===(secondSasuke||secondChad?2:fieldPlayer||playerRukia||openPlayerSasuke||reverseBase?1:2));
   assert(!load.resourcesReady&&!w.s.teamReadyReceipt&&!w.battle);
   assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
   await p.getByRole("button",{name:"返回标题"}).click();await wait(w=>w.t?.generation>generation&&w.t.titleInput,"return title");
   console.log(JSON.stringify({blocked,missing,phase:load.phase,completed:load.completed,job:load.error.job,returned:true}));
 }else if(battleMode){
   const readFight=()=>p.evaluate(rebuild=>{const b=window.bvnStockTeamBattleEvidence;if(!b)return null;
     return {phase:b.phase,mode:b.mode,clock:b.clock,worldTick:b.worldTick,outerTick:b.outerTick,round:b.round,p1:{x:b.p1.x,y:b.p1.y,pose:b.p1.pose,vecX:b.p1.vecX,hp:b.p1.hp,frame:b.p1.frame,active:b.p1.active,id:b.p1.id,qi:b.p1.qi,fzqi:b.p1.fzqi,facing:b.p1.facing,teamActorKey:b.p1.teamActorKey},p2:{x:b.p2.x,y:b.p2.y,pose:b.p2.pose,hp:b.p2.hp,frame:b.p2.frame,hurtAge:b.p2.hurtAge,hurtHold:b.p2.hurtHold,active:b.p2.active,id:b.p2.id,qi:b.p2.qi,facing:b.p2.facing,teamActorKey:b.p2.teamActorKey},
       events:b.events,rows:b.rows.filter(r=>r.contact),cpuSamples:b.cpuSamples,cpuTrace:rebuild?b.rows.filter(r=>r.cpu).slice(-30):null,painted:b.painted,kon:b.kon,retainedKonBuff:b.retainedKonBuff,konPainted:b.konPainted,renjiDownU:b.renjiDownU,sasukeSuper:b.sasukeSuper,uryuuArrow:b.uryuuArrow,mirrorHitFx:b.mirrorHitFx,mapVisible:b.mapVisible,swap:b.swap,seriesExit:b.seriesExit,roster:b.roster,hud:b.hud,bgm:b.bgm,cpu:b.cpu,actual:b.actualBattleStarted};},actualCpuHandoff);
   const panel=async(id,seat)=>{const current=await read(),row=current.s.paint.panels.find(r=>r.role==="fighter"&&r.seat===seat&&r.id===id);assert(row);await tap(row.x+125,row.y+35);await p.clock.runFor(250);};
   await wait(w=>w.s?.teamOrder?.activeSeat===1&&w.s.inputReady,"P1 ordinary team first slot");
   await panel(firstPlayer,1);await panel(nativeLoss?"lee":fieldPlayer||shikaiPlayer?"chad":reverseBase?"rukia":openPlayerSasuke?"chad":firstPlayer!=="ichigo"?"ichigo":playerChad?"chad":"rukia",1);
   await wait(w=>w.s?.teamOrder?.activeSeat===2,"P2 ordinary team first slot");
   await panel(firstOpponent,2);await panel(arrowSwap?"sasuke":firstOpponent!=="naruto"?"naruto":leeRelay?"ichigo":fullSeries?"chad":"sasuke",2);
   async function fightWait(fn,label,max=1200){for(let i=0;i<max;i++){const b=await readFight();if(errors.length)throw Error(errors.join(";"));if(fn(b))return b;await p.clock.runFor(33);await sleep(2);}throw Error(label+" "+JSON.stringify({fight:await readFight(),select:await p.evaluate(()=>({notice:document.querySelector("#asset-status")?.textContent,order:window.bvnCharacterSelectEvidence?.teamOrder?.order,plan:window.bvnCharacterSelectEvidence?.teamPlan?.fighters,receipt:window.bvnCharacterSelectEvidence?.teamReadyReceipt?.teams?.map(t=>t.map(m=>m.id)),loading:window.bvnCharacterSelectEvidence?.teamLoading?.phase,teamStage:window.bvnCharacterSelectEvidence?.stage}))}));}
   if(konMissingCompanion){
     w=await wait(w=>blocked>0&&w.notice?.includes("首发声音或画面素材未通过校验"),"missing companion stops real team host");
     assert.equal(await readFight(),null);assert(w.s.teamReadyReceipt);assert(!w.battle);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
     await p.getByRole("button",{name:"返回标题"}).click();await wait(w=>w.t?.generation>generation&&w.t.titleInput,"return title");
     console.log(JSON.stringify({blocked,missing,readyMedia:true,battleStarted:false,returned:true}));
   }else{
   let b=await fightWait(b=>b?.phase==="active","actual Mode12 world");
   assert.equal(b.mode,12);assert.equal(b.round,1);assert.equal(b.p1.id,firstPlayer);assert.equal(b.p2.id,firstOpponent);assert.equal(b.p1.hp,renjiCharge?5000:500);assert.equal(b.p2.hp,renjiCharge?5000:500);assert(b.actual&&b.painted>0);
   assert(b.hud.gauges?.verified);assert.deepEqual(b.hud.gauges.actorKeys,["p1_"+b.p1.id,"p2_"+b.p2.id]);
   const pulse=async(code,ms)=>{await p.keyboard.down(code);await p.clock.runFor(ms);await p.keyboard.up(code);await p.clock.runFor(25);};
   if(battleMode==="kon-ko-swap"){
     const {verifyTeamKonKoRetirement}=await import("./helpers/team-kon-ko-retirement.mjs");
     await verifyTeamKonKoRetirement({p,readFight,fightWait,pulse});
     assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
   }else if(leeChad){
     assert.deepEqual(b.events.filter(v=>v.type==="team-intro-idle").map(v=>[v.seat,v.id,v.sourceFrame]),[[1,"lee",1139],[2,"chad",968]]);
     const seen=new Map();
     for(let i=0;i<290&&b.phase==="active"&&!(Array.from(seen.values()).some(h=>h.attacker==="p1")&&Array.from(seen.values()).some(h=>h.attacker==="p2"));i++){
       const dx=b.p2.x-b.p1.x,landed=Array.from(seen.values()).some(h=>h.attacker==="p1");
       if(b.p1.active!=="move")await p.clock.runFor(32);
       else if(!landed&&Math.abs(dx)<=40)await pulse("KeyJ",90);
       else if(Math.abs(dx)>32)await pulse(dx>0?"KeyD":"KeyA",Math.min(110,Math.max(30,(Math.abs(dx)-22)*2.5)));
       else await p.clock.runFor(80);
       b=await readFight();for(const row of b.rows)seen.set(row.tick+":"+row.contact.attacker,row.contact);
     }
     const hits=[...seen.values()],p1=hits.filter(v=>v.attacker==="p1"),p2=hits.filter(v=>v.attacker==="p2");
     assert(p1.length&&p2.length&&p1.every(v=>[150,151].includes(v.sourceFrame)&&v.hitType===2&&v.rawDamage===20)&&p2.every(v=>[165,166].includes(v.sourceFrame)&&v.hitType===2&&v.rawDamage===20));
     assert.equal(b.p1.hp,500-20*p2.length);assert.equal(b.p2.hp,500-20*p1.length);
     assert(Math.abs(b.p1.qi-p1.length*3.4-p2.length*1.6)<1e-6&&Math.abs(b.p2.qi-p1.length*1.6-p2.length*3.4)<1e-6);
     assert(b.cpu.bodyPushCount>0&&b.hud.gauges.actorKeys.join(":")==="p1_lee:p2_chad");
     const sounds=await p.evaluate(()=>window.teamSelectionMedia.samples);assert([13824,23040,8064].every(v=>sounds.includes(v)));
     const paintedFx=await p.evaluate(()=>window.teamSelectionMedia.type2Fx);assert(paintedFx>0&&b.painted>0);
     if(process.env.BVN_TEAM_SCREEN)await p.screenshot({path:process.env.BVN_TEAM_SCREEN});
     const out={p1:b.p1,p2:b.p2,hits:hits.map(v=>[v.attacker,v.sourceFrame,v.hpAfter]),push:b.cpu.bodyPushCount,painted:b.painted,paintedFx};
     await p.keyboard.press("Escape");await wait(w=>w.t?.generation>generation&&w.t.titleInput,"return title");assert((await readFight()).events.some(e=>e.type==="team-resource-release"&&e.hadOwnership&&e.mediaReleased));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({...out,returned:true}));
   }else if(mirrorBody){
     const seen=new Map();const collect=()=>{for(const r of b.rows)seen.set(r.tick+":"+r.contact.attacker,r.contact);};
     // Walk through the CPU's live range, then press actual neutral J and
     // pursue each original knockback. Do not write actor state or its AI.
     await p.keyboard.down("KeyD");
     for(let i=0;i<105;i++){await p.clock.runFor(25);b=await readFight();collect();
       if([...seen.values()].some(h=>h.attacker==="p2"&&h.targetFrame>=10&&h.targetFrame<=23))break;}
     await p.keyboard.up("KeyD");
     let held=null;
     async function hold(code){if(held===code)return;if(held)await p.keyboard.up(held);held=code;if(held)await p.keyboard.down(held);}
     // An ordinary directional J is catch-priority, not the neutral attack.
     // Keep neutral J through recovery, and close the gap on each pushback.
     for(let i=0;i<1300&&b.phase==="active";i++){
       const c=[...seen.values()];if(c.some(h=>h.attacker==="p1"&&h.targetFrame>=1034&&h.targetFrame<=1040))break;
       const d=b.p2.x-b.p1.x;
       await hold(Math.abs(d)<=50?"KeyJ":d>0?"KeyD":"KeyA");
       await p.clock.runFor(17);b=await readFight();collect();
     }
     await hold(null);
     const all=[...seen.values()],walk=all.find(h=>h.attacker==="p2"&&h.targetFrame>=10&&h.targetFrame<=23),warm=all.find(h=>h.attacker==="p1"&&h.targetFrame>=1034&&h.targetFrame<=1040);
     assert(walk&&warm,"walking and warm independent mirror contacts: "+JSON.stringify(all.map(h=>[h.attacker,h.sourceFrame,h.targetFrame,h.hpAfter])));
     assert([walk,warm].every(h=>h.rawDamage===20&&h.hitType===2&&[132,133].includes(h.sourceFrame)));
     assert(b.p1.hp<500&&b.p2.hp<500&&b.phase==="active");
     const out={walk,warm,all:all.map(h=>[h.attacker,h.sourceFrame,h.targetFrame,h.hpAfter]),painted:b.painted};
     if(process.env.BVN_TEAM_SCREEN)await p.screenshot({path:process.env.BVN_TEAM_SCREEN});
     await p.keyboard.press("Escape");await wait(w=>w.t?.generation>generation&&w.t.titleInput,"return title");assert((await readFight()).events.some(e=>e.type==="team-resource-release"&&e.hadOwnership&&e.mediaReleased));
     assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({...out,returned:true}));
   }else if(nativeLoss){
     const contacts=new Map();
     const oldStartCpu=cpuPreserve?b.cpu:null;
     for(let i=0;i<350&&b.phase==="active";i++){
       const d=b.p2.x-b.p1.x;
       if(b.p1.active==="move"&&Math.abs(d)>49)await pulse(d>0?"KeyD":"KeyA",Math.min(110,Math.max(33,(Math.abs(d)-32)*2.5)));
       else await p.clock.runFor(180);
       b=await readFight();for(const r of b.rows)if(r.round===1)contacts.set(r.tick+":"+r.contact.attacker,r.contact);
     }
     assert.equal(b.phase,"settlement");const e=b.events.find(v=>v.type==="team-round-outcome");
     assert(e.sourceOwned&&e.winner===2&&e.cause==="ko"&&e.raw.gameTime>0);
     const landed=[...contacts.values()];assert.equal(landed.length,13);
     assert(landed.every(h=>h.attacker==="p2"&&h.hitType===1&&h.rawDamage===40&&[131,132].includes(h.sourceFrame)));
     assert.deepEqual(landed.map(h=>h.hpAfter),Array.from({length:13},(_,i)=>Math.max(0,460-40*i)));
     assert(Math.abs(e.raw.frames[0].qi-38.4)<1e-6&&Math.abs(e.raw.frames[1].qi-88.4)<1e-6);
     const oldCpu=cpuPreserve?b.cpu:null;
     let newAtIntro=null;
     b=await fightWait(v=>{
       if(cpuPreserve&&v?.round===2&&v.phase!=="active"&&v.p1.id==="lee"&&!newAtIntro)
         newAtIntro={phase:v.phase,outerTick:v.outerTick,worldTick:v.worldTick,cpu:v.cpu,p1:v.p1,p2:v.p2,swap:v.swap};
       return v?.round===2&&v.phase==="active";
     },"genuine P1 Lee replaces fallen Naruto while Ichigo stays");
     const death=b.events.filter(v=>v.type==="team-death-source"&&v.id==="naruto");
     assert([1033,1040,1061,1070].every(f=>death.some(v=>v.actorFrame===f))&&death.some(v=>v.actionState===30));
     assert(b.events.some(v=>v.type==="team-winner-pose"&&v.id==="ichigo"&&v.seat===2));
     assert.deepEqual(b.events.filter(v=>v.type==="team-intro-idle").map(v=>[v.seat,v.id,v.sourceFrame]),[[1,"naruto",1179],[2,"ichigo",922],[1,"lee",1139]]);
     assert.deepEqual(b.swap.activeKeys,["p1_lee","p2_ichigo"]);assert.deepEqual(b.swap.retiredKeys,["p1_naruto"]);
     assert.equal(b.p1.qi,138);assert.equal(b.p1.hp,500);assert(Math.abs(b.p2.qi-88.4)<1e-6);
     assert(b.swap.actualSwap&&b.swap.retainedIdentity&&b.hud.gauges.verified);
     const sounds=await p.evaluate(()=>window.teamSelectionMedia.samples);assert([57152,19264,15296,10944,58204].every(n=>sounds.includes(n)));
     assert(b.events.some(v=>v.type==="team-ko-player-idle"&&v.id==="ichigo"&&v.frame===1));
     const atStart={p1:b.p1,p2:b.p2,swap:b.swap};
     // Lee starts with the inherited 138 Qi. Approach using actual game keys:
     // do not let a second free Ichigo hit lift the CPU past the verified low-Qi path.
     const rows=new Map(),cpuTrace=new Map();
     const collect=()=>{
       for(const r of b.rows)if(r.round===2)rows.set(r.tick+":"+r.contact.attacker,r.contact);
       if(cpuPreserve)for(const r of b.cpuTrace)if(r.p1.id==="lee"&&r.p2.id==="ichigo")cpuTrace.set(r.tick,r);
     };
     let handoff=null,mediaAtStart=null,firstNewDecision=null;
     if(cpuPreserve){
       assert.equal(oldStartCpu.id,"ichigo");assert.equal(oldStartCpu.sourceLevel,6);
       assert.equal(oldCpu.id,"ichigo");assert.equal(oldCpu.sourceLevel,6);assert.equal(oldCpu.controlledTape,false);
       const retainedBefore=oldCpu.sourcePursuit??oldCpu.lastDecision?.moves;
       assert(Number.isInteger(retainedBefore)&&retainedBefore>=0&&retainedBefore<=60);
       assert(newAtIntro&&newAtIntro.swap.retainedIdentity&&newAtIntro.p2.teamActorKey==="p2_ichigo");
       assert.equal(newAtIntro.cpu.id,"ichigo");assert.equal(newAtIntro.cpu.target,"lee");assert.equal(newAtIntro.cpu.sourceLevel,6);
       assert.equal(newAtIntro.cpu.lastDecision,null);assert.equal(newAtIntro.cpu.phase,"waiting");
       assert(!Object.values(newAtIntro.cpu.commandsUsed).some(Boolean));
       assert(b.cpu.id==="ichigo"&&b.cpu.target==="lee");
       mediaAtStart=await p.evaluate(()=>({type1:window.teamSelectionMedia.type1Fx,type2:window.teamSelectionMedia.type2Fx}));
       // Wait a single world interval at a time with physical keys neutral.
       // cpuSamples dedup is not a round boundary when the CPU id is retained;
       // read the new adapter's actual first receipt, not a cumulative sample.
       for(let i=0;i<30;i++){
         if(b.cpu.lastDecision){firstNewDecision={...b.cpu.lastDecision,sourcePursuit:b.cpu.sourcePursuit};break;}
         await p.clock.runFor(16);b=await readFight();collect();
       }
       assert(firstNewDecision,"New target Lee must produce a true first CPU source decision");
       assert(firstNewDecision.tick>newAtIntro.outerTick&&firstNewDecision.target==="lee"&&firstNewDecision.id==="ichigo");
       assert.equal(firstNewDecision.draws.find(d=>d.id==="attack")?.threshold,10);
       assert(firstNewDecision.draws.every(d=>d.value>=0&&d.value<1&&d.passed===(d.value*10<d.threshold)));
       const moveDraw=firstNewDecision.draws.find(d=>d.id==="move")??null;
       handoff={retainedBefore,oldCpu,newAtIntro,firstNewDecision,moveDraw};
       console.error("Mode12 retained CPU handoff",JSON.stringify(handoff));
       if(retainedBefore===0)throw Error("INCONCLUSIVE: old real pursuit counter was zero; this trial cannot distinguish a reset");
       assert.equal(Boolean(moveDraw),retainedBefore>=60,"Source samples move only when previous moveFrame reached 60");
       if(moveDraw)assert.equal(moveDraw.threshold,10);
       assert.equal(newAtIntro.cpu.sourcePursuit,retainedBefore,"Retained P2 must not reset its actual source pursuit state");
       assert.equal(firstNewDecision.moveFrameBefore,retainedBefore,"First actual sampler must receive the retained counter");
       assert.equal(newAtIntro.cpu.contacts,0,"New pair adapter must not copy stale diagnostic contacts");
     }
     await p.keyboard.down("KeyD");await p.keyboard.down("KeyK");await p.clock.runFor(50);await p.keyboard.up("KeyK");
     for(let i=0;i<74;i++){b=await readFight();collect();if(b.p2.x-b.p1.x<34)break;await p.clock.runFor(16);}
     await p.keyboard.up("KeyD");
     for(let i=0;i<240&&b.phase==="active"&&![...rows.values()].some(h=>h.attacker==="p1");i++){
       const d=b.p2.x-b.p1.x;
       if(b.p1.active!=="move")await p.clock.runFor(33);
       else if(Math.abs(d)<=40)await pulse("KeyJ",82);
       else await pulse(d>0?"KeyD":"KeyA",Math.min(105,Math.max(25,(Math.abs(d)-24)*2.4)));
       b=await readFight();collect();
     }
     console.error("Mode12 real Lee entry",b.phase,b.p1.hp,b.p2.hp,[...rows.values()].map(h=>[h.attacker,h.sourceFrame,h.hpAfter]));
     assert([...rows.values()].some(h=>h.attacker==="p1"&&h.hitType===2&&h.rawDamage===20&&[150,151].includes(h.sourceFrame)));
     if(cpuPreserve){
       // The historical H route stops at the first Lee hit. Stay only until
       // the retained CPU's first independent Ichigo J; <100 Qi then stays
       // inside this signed actor pair. Do not replace it with P2 keys.
       for(let i=0;i<160&&b.phase==="active"&&![...rows.values()].some(h=>h.attacker==="p2");i++){
         const d=b.p2.x-b.p1.x;
         if(b.p1.active==="move"&&Math.abs(d)>49)await pulse(d>0?"KeyD":"KeyA",Math.min(100,Math.max(25,(Math.abs(d)-35)*2.2)));
         else await p.clock.runFor(30);
         b=await readFight();collect();
       }
       const hit=[...rows.entries()].find(([k,h])=>h.attacker==="p2"&&h.hitType===1&&h.rawDamage===40&&[131,132].includes(h.sourceFrame));
       assert(hit,"Retained Ichigo really hit Lee from the new signed controller");
       const tick=Number(hit[0].split(":")[0]),contact=hit[1];
       const used=[...cpuTrace.values()].find(r=>r.tick<=tick&&tick-r.tick<=24&&r.cpu.attack===true&&r.p2.frame>=126&&r.p2.frame<=132);
       assert(used,"Actual autonomous retained CPU J consumed before F131/132 contact");
       assert.equal(contact.hpBefore-contact.hpAfter,40);
       const after=cpuTrace.get(tick),before=cpuTrace.get(tick-1);
       assert(before&&after);
       const sameTickDamage=[...rows.entries()].filter(([k,h])=>Number(k.split(":")[0])===tick&&h.attacker==="p1").reduce((n,[,h])=>n+h.rawDamage,0);
       assert(Math.abs(after.p2.qi-before.p2.qi-6.8-sameTickDamage*.08)<1e-6);
       const media=await p.evaluate(()=>window.teamSelectionMedia);
       assert.deepEqual(media.rebuildP2Inputs,[]);
       assert(media.rebuildAudio.some(a=>a.round===2&&a.p2==="ichigo"&&a.tick===tick&&a.samples===7423));
       assert(media.type1Fx>mediaAtStart.type1&&media.type2Fx>mediaAtStart.type2&&b.painted>0);
       Object.assign(handoff,{settings:rebuildSettings,consumed:used,contact:{tick,...contact},qi:{before:before.p2.qi,after:after.p2.qi},
         realDualHits:[...rows.values()].map(h=>[h.attacker,h.sourceFrame,h.hpAfter]),audio:media.rebuildAudio.filter(a=>a.round===2),
         fx:{before:mediaAtStart,after:{type1:media.type1Fx,type2:media.type2Fx}},p2Inputs:media.rebuildP2Inputs});
     }
     let reversal=null;
     if(leeReversal){
       for(let i=0;i<720&&b.phase==="active";i++){
         const dx=b.p2.x-b.p1.x,towards=dx>0?"KeyD":"KeyA",away=dx>0?"KeyA":"KeyD";
         if(b.p1.hp>b.p2.hp){
           if(Math.abs(dx)<170&&(dx>0?b.p1.x<168:b.p1.x>840)){
             await p.keyboard.down(towards);await p.keyboard.down("KeyK");await p.clock.runFor(48);await p.keyboard.up("KeyK");await p.clock.runFor(610);await p.keyboard.up(towards);
           }else if(Math.abs(dx)<197)await pulse(away,320);else await p.clock.runFor(420);
         }else if(b.p1.active!=="move")await p.clock.runFor(33);
         else if(Math.abs(dx)<=42)await pulse("KeyJ",85);else await pulse(towards,Math.min(100,Math.max(32,(Math.abs(dx)-24)*2.4)));
         b=await readFight();if(i%50===0)console.error("Mode12 Lee reversal",i,b.phase,b.p1.hp,b.p2.hp,b.p2.qi,b.clock.displayTime);
       }
       const result=b.events.filter(v=>v.type==="team-round-outcome").at(-1);
       assert(b.phase==="settlement"&&result?.sourceOwned&&result.winner===1&&result.cause==="time-over"&&result.raw.gameTime===0);
       b=await fightWait(v=>v?.round===3&&v.phase==="active","new CPU Naruto after Lee's actual reversal");
       assert.deepEqual(b.events.filter(v=>v.type==="team-intro-idle").map(v=>[v.seat,v.id,v.sourceFrame]),[[1,"naruto",1179],[2,"ichigo",922],[1,"lee",1139],[2,"naruto",1179]]);
       assert.deepEqual(b.swap.activeKeys,["p1_lee","p2_naruto"]);assert.deepEqual(b.swap.retiredKeys,["p1_naruto","p2_ichigo"]);
       assert(b.swap.actualSwap&&b.swap.retainedIdentity&&b.hud.gauges.verified);
       assert.equal(b.p1.hp,Math.min(500,result.raw.frames[0].hp+25));assert.equal(b.p1.qi,result.raw.frames[0].qi);
       assert.equal(b.p2.hp,500);assert.equal(b.p2.qi,0);assert.equal(b.swap.swaps[0].inheritance,"new-fighter-own-qi");
       const start={p1:b.p1,p2:b.p2,swap:b.swap},third=new Map();
       for(let i=0;!leeSafeThird&&i<220&&b.phase==="active"&&!(Array.from(third.values()).some(h=>h.attacker==="p1")&&Array.from(third.values()).some(h=>h.attacker==="p2"));i++){
         const dx=b.p2.x-b.p1.x;
         if(b.p1.active!=="move")await p.clock.runFor(33);
         else if(Math.abs(dx)>33)await pulse(dx>0?"KeyD":"KeyA",Math.min(110,Math.max(30,(Math.abs(dx)-24)*2.5)));
         else if(!Array.from(third.values()).some(h=>h.attacker==="p1"))await pulse("KeyJ",90);else await p.clock.runFor(80);
         b=await readFight();for(const row of b.rows)if(row.round===3)third.set(row.tick+":"+row.contact.attacker,row.contact);
       }
       if(!leeSafeThird){
         assert([...third.values()].some(h=>h.attacker==="p1"&&[150,151].includes(h.sourceFrame)&&h.rawDamage===20));
         assert([...third.values()].some(h=>h.attacker==="p2"&&[132,133].includes(h.sourceFrame)&&h.rawDamage===20));
       }
       reversal={result,start,third:[...third.values()].map(h=>[h.attacker,h.sourceFrame,h.hpAfter])};
       if(leeLateKo){
         for(let i=0;i<750&&b.phase==="active";i++){
           const dx=b.p2.x-b.p1.x;
           if(b.p1.active!=="move")await p.clock.runFor(45);
           else if(Math.abs(dx)>33)await pulse(dx>0?"KeyD":"KeyA",Math.min(110,Math.max(32,(Math.abs(dx)-24)*2.5)));
           else if(b.p2.active==="hurt")await p.clock.runFor(35);
           else await pulse("KeyJ",75);
           b=await readFight();for(const row of b.rows)if(row.round===3)third.set(row.tick+":"+row.contact.attacker,row.contact);
         }
         const terminal=b.events.filter(v=>v.type==="team-round-outcome").at(-1);
         assert(b.phase==="settlement"&&terminal?.sourceOwned&&terminal.winner===1&&terminal.cause==="ko"&&terminal.raw.gameTime>0);
         const strikes=[...third.values()].filter(h=>h.attacker==="p1");
         assert.deepEqual(strikes.map(h=>h.hpAfter),Array.from({length:25},(_,i)=>480-20*i));
         assert.equal(strikes.at(-1).kind,"ko");
         b=await fightWait(v=>v?.round===4&&v.phase==="active","actual fourth member, independent Qi and original intro");
         assert(b.events.some(v=>v.type==="team-ko-player-idle"&&v.round===3&&v.id==="lee"&&v.frame===1),"retained Lee must actually finish his third-round J before the victory callback");
         const finalDeath=b.events.filter(v=>v.type==="team-death-source"&&v.id==="naruto"&&v.round===3);
         assert([1033,1040,1061,1070].every(f=>finalDeath.some(v=>v.actorFrame===f)));
         assert.deepEqual(b.events.filter(v=>v.type==="team-intro-idle").map(v=>[v.seat,v.id,v.sourceFrame]),[[1,"naruto",1179],[2,"ichigo",922],[1,"lee",1139],[2,"naruto",1179],[2,leeComeback?"chad":"sasuke",leeComeback?968:950]]);
         assert.deepEqual(b.swap.retiredKeys,["p1_naruto","p2_ichigo","p2_naruto"]);assert.deepEqual(b.swap.activeKeys,["p1_lee",leeComeback?"p2_chad":"p2_sasuke"]);
         assert.equal(b.p2.qi,leeComeback?0:100+Math.trunc(terminal.raw.frames[1].qi));
         assert.equal(b.p1.qi,terminal.raw.frames[0].qi);assert.equal(b.p1.hp,b.swap.healing.nextClampedHP);
         assert.equal(b.clock.displayTime,30);assert.equal(b.round,4);
         reversal.thirdKO={terminal,hits:strikes.length,death:[...new Set(finalDeath.map(e=>e.actorFrame))],p1:b.p1,p2:b.p2,boundary:b.phase};
         if(leeHighQi){
           reversal.highQi=await playSasukeHighQi({p,initial:b,readFight,pulse});
           if(process.env.BVN_TEAM_HIGH_SERIES==="1")reversal.highSeries=await finishHighQiSeries({p,readFight,pulse,fightWait,wait,tap});
           if(process.env.BVN_TEAM_HIGH_RENJI==="1"){
             reversal.finalRenji=await reachFinalRenji({p,readFight,pulse,fightWait});
             if(process.env.BVN_TEAM_RENJI_REMOTE==="1")reversal.remote=await playFinalRenjiDownU({p,readFight,pulse});
             const finalWinner=Number(process.env.BVN_TEAM_HIGH_RENJI_RESULT);
             if([1,2].includes(finalWinner))reversal.lastSeries=await finishFinalRenji({p,readFight,pulse,fightWait,wait,tap,winner:finalWinner});
           }
         }
         if(leeComeback)reversal.final=await finishLeeComeback({p,initial:b,readFight,pulse,fightWait,wait,tap});
       }
     }
     if(process.env.BVN_TEAM_SCREEN)await p.screenshot({path:process.env.BVN_TEAM_SCREEN});
     const out={...(handoff?{cpuPreserve:handoff}:{}),...(reversal?{reversal}:{}),result:e,first:landed.map(h=>h.hpAfter),atStart,second:[...rows.values()].map(h=>[h.attacker,h.sourceFrame,h.hpAfter]),death:[...new Set(death.map(v=>v.actorFrame))],painted:b.painted};
     if(!leeComeback&&!reversal?.highSeries&&!reversal?.lastSeries){await p.keyboard.press("Escape");await wait(w=>w.t?.generation>generation&&w.t.titleInput,"return title");assert((await readFight()).events.some(e=>e.type==="team-resource-release"&&e.hadOwnership&&e.mediaReleased));}
     assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({...out,returned:true}));
   }else if(narutoWin){
     const startCpu=cpuRebuild?b.cpu:null;
     const {battle,first}=await playNarutoGroundKo(p,readFight,b);b=battle;
     assert.equal(b.phase,"settlement");const result=b.events.find(v=>v.type==="team-round-outcome");
     assert(result.sourceOwned&&result.winner===1&&result.cause==="ko"&&result.raw.gameTime>0);
     const dealt=[...first.values()].filter(h=>h.attacker==="p1"),received=[...first.values()].filter(h=>h.attacker==="p2");
     assert.deepEqual(dealt.map(h=>h.hpAfter),Array.from({length:25},(_,i)=>480-20*i));
     assert(dealt.every(h=>h.hitType===2&&[132,133].includes(h.sourceFrame))&&dealt.at(-1).kind==="ko");
     assert(Math.abs(result.raw.frames[0].qi-(25*3.4+received.length*3.2))<1e-6);
     assert(Math.abs(result.raw.frames[1].qi-(24*1.6+received.length*6.8))<1e-6);
     const oldCpu=cpuRebuild?b.cpu:null,oldSamples=cpuRebuild?b.cpuSamples:null;
     let retiredAtIntro=null;
     b=await fightWait(v=>{
       if(cpuRebuild&&v?.round===2&&v.phase!=="active"&&v.p2.id==="naruto"&&!retiredAtIntro)
         retiredAtIntro={phase:v.phase,outerTick:v.outerTick,worldTick:v.worldTick,cpu:v.cpu,p1:v.p1,p2:v.p2};
       return v?.round===2&&v.phase==="active";
     },"defeated Ichigo replaced with the genuine P2 Naruto");
     const death=b.events.filter(v=>v.type==="team-death-source"&&v.id==="ichigo");
     assert([777,784,805,814].every(f=>death.some(v=>v.actorFrame===f))&&death.some(v=>v.actionState===30));
     assert(b.events.some(v=>v.type==="team-winner-pose"&&v.id==="naruto"&&v.seat===1));
     assert(b.events.some(v=>v.type==="team-ko-player-idle"&&v.id==="naruto"&&v.frame===1));
     assert.deepEqual(b.events.filter(v=>v.type==="team-intro-idle").map(v=>[v.seat,v.id,v.sourceFrame]),[[1,"naruto",1179],[2,"ichigo",922],[2,"naruto",1179]]);
     assert.deepEqual(b.swap.activeKeys,["p1_naruto","p2_naruto"]);assert.deepEqual(b.swap.retiredKeys,["p2_ichigo"]);
     assert(b.hud.gauges.verified&&b.hud.gauges.actorKeys.join(":")==="p1_naruto:p2_naruto");
     assert(b.swap.actualSwap&&b.swap.retainedIdentity&&b.swap.swaps[0].inheritedQi===null&&b.p2.qi===0);
     assert.equal(b.p1.hp,b.swap.healing.nextClampedHP);assert.equal(b.p1.qi,result.raw.frames[0].qi);
     const start={p1:b.p1,p2:b.p2,healing:b.swap.healing};
     const sounds=await p.evaluate(()=>window.teamSelectionMedia.samples);assert([57152,19264,15296,70905,55532].every(n=>sounds.includes(n)));
     const mirror=new Map(),cpuTrace=new Map();let fx=false,firstNewDecision=null;
     const originalDraws=(decision)=>{
       assert(decision.draws?.length>=12);
       assert.equal(decision.draws.find(d=>d.id==="attack")?.threshold,10);
       assert(decision.draws.every(d=>d.value>=0&&d.value<1&&d.passed===(d.value*10<d.threshold)));
     };
     function collectRebuild(){
       if(!cpuRebuild)return;
       assert.equal(b.cpu.id,"naruto");assert.equal(b.cpu.sourceLevel,6);assert.equal(b.cpu.controlledTape,false);
       assert(!b.cpu.lastDecision||b.cpu.lastDecision.id==="naruto");
       for(const r of b.cpuTrace)if(r.p2.id==="naruto")cpuTrace.set(r.tick,r);
       const d=b.cpuSamples.find(s=>s.id==="naruto");
       if(!firstNewDecision&&d){assert.equal(d.sourceLevel,6);originalDraws(d);firstNewDecision={...d,lastDecision:b.cpu.lastDecision};}
     }
     if(cpuRebuild){
       assert.equal(startCpu.id,"ichigo");assert.equal(startCpu.sourceLevel,6);
       assert.equal(oldCpu.id,"ichigo");assert.equal(oldCpu.controlledTape,false);
       const lastOld=oldSamples.filter(s=>s.id==="ichigo").at(-1);assert(lastOld);
       originalDraws(lastOld);
       assert(retiredAtIntro,"Must observe an actual round-two transition, not post-hoc actor replacement");
       assert.equal(retiredAtIntro.cpu.id,"naruto");assert.equal(retiredAtIntro.cpu.sourceLevel,6);
       assert.equal(retiredAtIntro.cpu.lastDecision,null);assert.equal(retiredAtIntro.cpu.contacts,0);
       assert.equal(retiredAtIntro.cpu.phase,"waiting");
       assert(!Object.values(retiredAtIntro.cpu.commandsUsed).some(Boolean));
       assert.equal(retiredAtIntro.p2.teamActorKey,"p2_naruto");
       collectRebuild();
     }
     for(let i=0;i<180&&b.phase==="active"&&!(fx&&[...mirror.values()].some(h=>h.attacker==="p1")&&[...mirror.values()].some(h=>h.attacker==="p2"));i++){
       const d=b.p2.x-b.p1.x,got=[...mirror.values()].some(h=>h.attacker==="p1");
       if(b.p1.active!=="move")await p.clock.runFor(33);
       else if(Math.abs(d)>44)await pulse(d>0?"KeyD":"KeyA",Math.min(95,Math.max(32,(Math.abs(d)-31)*2)));
       else if(!got)await pulse("KeyJ",105);else await p.clock.runFor(36);
       b=await readFight();for(const r of b.rows)if(r.round===2)mirror.set(r.tick+":"+r.contact.attacker,r.contact);fx||=b.mirrorHitFx?.source===662;
       collectRebuild();
     }
     assert(b.phase==="active"&&fx&&new Set([...mirror.values()].map(h=>h.attacker)).size===2);
     assert([...mirror.values()].every(h=>h.hitType===2&&h.rawDamage===20&&[132,133].includes(h.sourceFrame)));
     let rebuild=null;
     if(cpuRebuild){
       assert(firstNewDecision&&firstNewDecision.tick>retiredAtIntro.outerTick,
         "First new source sample must be generated after the real transition");
       const entries=[...cpuTrace.values()].filter(r=>r.cpu.attack===true&&r.p2.frame>=128&&r.p2.frame<=133);
       const incoming=[...mirror.entries()].find(([key,h])=>h.attacker==="p2"&&h.rawDamage===20);
       assert(incoming,"Require true new P2 Naruto contact, not just a portrait or CPU intention");
       const tick=Number(incoming[0].split(":")[0]),contact=incoming[1];
       const consumed=entries.find(r=>r.tick<=tick&&tick-r.tick<=24);
       assert(consumed,"A consumed autonomous new-P2 J must lead to the signed F132/133 hit");
       assert.equal(contact.hpBefore-contact.hpAfter,20);
       // A simultaneous real P1 J also awards the incoming CPU 1.6; keep
       // the source attacker +3.4 and victim +1.6 components separate.
       const before=cpuTrace.get(tick-1),after=cpuTrace.get(tick);
       assert(before&&after,"Capture real immediately adjacent world callbacks for Qi");
       const sameTickDamage=[...mirror.entries()].filter(([k,h])=>Number(k.split(":")[0])===tick&&h.attacker==="p1")
         .reduce((sum,[,h])=>sum+h.rawDamage,0);
       assert(Math.abs(after.p2.qi-before.p2.qi-3.4-sameTickDamage*.08)<1e-6);
       const qi={before:before.p2.qi,after:after.p2.qi,attackerGain:3.4,simultaneousVictimGain:sameTickDamage*.08};
       const metric=await p.evaluate(()=>window.teamSelectionMedia);
       assert.deepEqual(metric.rebuildP2Inputs,[],"No trusted P2 keyboard input in this real CPU match");
       assert(metric.rebuildAudio.some(a=>a.round===2&&a.p2==="naruto"&&a.tick===tick&&a.samples===16128),
         "Original Naruto #3 hit PCM16128 must actually play on the new P2 hit callback");
       assert(metric.type2Fx>0&&fx&&b.painted>0);
       rebuild={settings:rebuildSettings,oldCpu,oldSample:oldSamples.filter(s=>s.id==="ichigo").at(-1),
         retiredAtIntro,firstNewDecision,consumed,contact:{tick,...contact},qi,newCpu:b.cpu,
         roundTwoAudio:metric.rebuildAudio.filter(a=>a.round===2),p2Inputs:metric.rebuildP2Inputs,paintedFx:metric.type2Fx};
       if(process.env.BVN_TEAM_SCREEN)await p.screenshot({path:process.env.BVN_TEAM_SCREEN});
     }
     const out={...(rebuild?{cpuRebuild:rebuild}:{}),result,firstHits:dealt.length,firstCounters:received.length,start,death:[...new Set(death.map(v=>v.actorFrame))],p1:b.p1,p2:b.p2,mirror:[...mirror.values()].map(h=>[h.attacker,h.sourceFrame,h.hpAfter]),painted:b.painted,fx};
     await p.keyboard.press("Escape");await wait(w=>w.t?.generation>generation&&w.t.titleInput,"return title");assert((await readFight()).events.some(e=>e.type==="team-resource-release"&&e.hadOwnership&&e.mediaReleased));
     assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({...out,returned:true}));
   }else if(openZeroLethal){
     const hits=[];
     for(let i=0;i<240&&b.phase==="active";i++){
       const delta=b.p2.x-b.p1.x;
       if(Math.abs(delta)>65&&b.p1.active==="move")await pulse(delta>0?"KeyD":"KeyA",Math.min(180,Math.max(50,(Math.abs(delta)-42)*3)));
       else await p.clock.runFor(150);
       b=await readFight();for(const r of b.rows)if(!hits.some(c=>c.tick===r.tick&&c.contact.attacker===r.contact.attacker))hits.push(r);
     }
     assert.equal(b.phase,"player-lethal-boundary");assert.equal(b.p1.hp,20);assert.equal(b.p2.hp,500);
     assert.equal(hits.length,12);assert(hits.every(r=>r.contact.attacker==="p2"&&[102,103].includes(r.contact.sourceFrame)&&r.contact.rawDamage!==0&&r.contact.hpBefore-r.contact.hpAfter===40));
     assert(!b.events.some(e=>e.type==="team-round-outcome"));assert.deepEqual(b.roster.wins,[0,0]);
     const fx=await p.evaluate(()=>window.teamSelectionMedia.type1Fx);assert(fx>0);
     const evidence={boundary:b.phase,p1:b.p1,p2:b.p2,type1Fx:fx,hits:hits.map(r=>[r.contact.sourceFrame,r.contact.hpBefore,r.contact.hpAfter]),clock:b.clock};
     await p.keyboard.press("Escape");await wait(w=>w.t?.generation>generation&&w.t.titleInput,"return title");
     evidence.disposed=(await readFight()).events.some(e=>e.type==="team-resource-release"&&e.hadOwnership&&e.mediaReleased);assert(evidence.disposed);
     assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify(evidence));
   }else if(fieldDefeat){
     const [hurt,bounce,down,voices]=({lee:[987,1015,1024,[12744]],neji:[962,990,999,[16632,14868]],kakashi:[1164,1193,1200,[]]})[fieldDefeat];
     const hits=new Map();
     for(let i=0;i<180&&b.phase==="active";i++){
       const dx=b.p2.x-b.p1.x;
       if(Math.abs(dx)>47)await pulse(dx>0?"KeyD":"KeyA",Math.min(230,Math.max(50,(Math.abs(dx)-32)*3)));
       else await p.clock.runFor(350);
       b=await readFight();for(const row of b.rows)if(row.round===1)hits.set(row.tick,row.contact);
     }
     b=await fightWait(b=>b?.events.some(e=>e.type==="team-round-outcome"),"real first-player "+fieldDefeat+" defeat");
     const e=b.events.find(e=>e.type==="team-round-outcome");
     assert.equal(e.cause,"ko");assert.equal(e.winner,2);assert(e.sourceOwned&&e.raw.gameTime>0);
     assert.deepEqual([...hits.values()].map(h=>[h.attacker,h.target,h.hpAfter]),Array.from({length:25},(_,i)=>["p2","p1",480-i*20]));
     assert([...hits.values()].every(h=>[132,133].includes(h.sourceFrame)&&h.hitType===2));
     assert.deepEqual(e.raw.frames.map(a=>[a.id,a.hp]),[[fieldDefeat,0],["naruto",500]]);
     assert(Math.abs(e.raw.frames[0].qi-24*1.6)<1e-6&&Math.abs(e.raw.frames[1].qi-25*3.4)<1e-6);
     assert(Math.abs(b.p1.qi-25*1.6)<1e-6&&Math.abs(b.p2.qi-85)<1e-6);
     b=await fightWait(b=>b?.round===2&&b.phase==="active","authentic P1 "+fieldDefeat+" → Chad swap");
     const death=b.events.filter(ev=>ev.type==="team-death-source"&&ev.id===fieldDefeat),frames=death.map(ev=>ev.actorFrame);
     assert([hurt,bounce,down].every(n=>frames.includes(n))&&death.some(d=>d.actionState===30));
     assert(b.swap.actualSwap&&b.swap.retainedIdentity);assert.deepEqual(b.swap.activeKeys,["p1_chad","p2_naruto"]);assert.deepEqual(b.swap.retiredKeys,["p1_"+fieldDefeat]);
     assert.equal(b.p1.qi,0);assert.equal(b.p1.hp,500);assert.equal(b.p2.qi,e.raw.frames[1].qi);assert.equal(b.p2.hp,b.swap.healing.nextClampedHP);
     assert(b.events.some(ev=>ev.type==="team-intro-idle"&&ev.seat===1&&ev.id==="chad"&&ev.sourceFrame===968));assert.equal(b.clock.displayTime,30);
     const audio=await p.evaluate(()=>window.teamSelectionMedia.samples);
     const spoken=b.events.filter(e=>e.type==="team-candidate-death-voice"&&e.id===fieldDefeat).map(e=>e.samples);
     assert.equal(spoken.length,voices.length?1:0);assert(spoken.every(n=>voices.includes(n)&&audio.includes(n)));assert(audio.includes(23040));
     const x={outcome:e,swapped:b.swap.activeKeys,retired:b.swap.retiredKeys,death:[...new Set(frames)],p1:b.p1,p2:b.p2,painted:b.painted,deathVoice:spoken,contacts:hits.size};
     await p.keyboard.press("Escape");await wait(w=>w.t?.generation>generation&&w.t.titleInput,"return title");
     assert((await readFight()).events.some(e=>e.type==="team-resource-release"&&e.hadOwnership&&e.mediaReleased));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({...x,returned:true}));
   }else if(leeWin){
     const hits=new Map(),jumpAway=async(dir,ms)=>{await p.keyboard.down(dir);await p.keyboard.down("KeyK");await p.clock.runFor(42);await p.keyboard.up("KeyK");await p.clock.runFor(ms);await p.keyboard.up(dir);};
     let bounces=0;
     for(let i=0;i<480&&b.phase==="active";i++){
       const d=b.p2.x-b.p1.x,forward=d>0?"KeyD":"KeyA",back=d>0?"KeyA":"KeyD";
       if(!leeKo&&b.p1.hp>b.p2.hp){
         // The map and original input remain live. Retreat or jump over the
         // opponent at a wall; don't stop the CPU clock or inject winner HP.
         if(Math.abs(d)<180&&(d>0?b.p1.x<158:b.p1.x>850)){await jumpAway(forward,580);bounces++;}
         else if(Math.abs(d)<190)await pulse(back,340);
         else await p.clock.runFor(460);
       }else if(b.p1.active!=="move")await p.clock.runFor(45);
       else if(Math.abs(d)>(leeKo?33:52))await pulse(forward,Math.min(110,Math.max(32,(Math.abs(d)-(leeKo?24:37))*2.5)));
       else if(leeKo&&b.p2.active==="hurt")await p.clock.runFor(35);
       else await pulse("KeyJ",leeKo?75:162);
       b=await readFight();for(const r of b.rows)if(r.round===1)hits.set(r.tick+":"+r.contact.attacker,r.contact);
       if(i%55===0)console.error(leeKo?"Mode12 original Lee KO":"Mode12 original Lee time win",b.p1.hp,b.p2.hp,b.clock.displayTime,b.p1.x,b.p2.x,b.phase);
     }
     assert.equal(b.phase,"settlement");const e=b.events.find(e=>e.type==="team-round-outcome");
     assert(e.sourceOwned&&e.winner===1&&e.raw.frames[0].hp>e.raw.frames[1].hp);
     const strikes=[...hits.values()].filter(h=>h.attacker==="p1"),counters=[...hits.values()].filter(h=>h.attacker==="p2");
     if(leeKo){
       assert.equal(e.cause,"ko");assert(e.raw.gameTime>0);
       assert.deepEqual(strikes.map(h=>[h.hpAfter,h.hitType]),Array.from({length:25},(_,i)=>[480-20*i,2]));
       assert(strikes.every(h=>[150,151].includes(h.sourceFrame))&&strikes.at(-1).kind==="ko");assert.equal(e.raw.frames[1].hp,0);
       assert(Math.abs(e.raw.frames[0].qi-(25*3.4+counters.length*1.6))<1e-6);
       assert(Math.abs(e.raw.frames[1].qi-(24*1.6+counters.length*3.4))<1e-6);
     }else assert(e.cause==="time-over"&&e.raw.gameTime===0);
     if(process.env.BVN_TEAM_WIN_CAPTURE){await fightWait(b=>b?.events.some(v=>v.type==="team-player-victory-frame"&&v.frame===1161),"verified Lee victory painting");await p.locator("#duel").screenshot({path:process.env.BVN_TEAM_WIN_CAPTURE});}
     b=await fightWait(b=>b?.round===2&&b.phase===(leeRelay?"active":"next-member-boundary"),"owned successor and original Qi boundary");
     const frames=b.events.filter(e=>e.type==="team-player-victory-frame"),sound=frames.filter(e=>e.samples);
     assert.deepEqual(frames.map(e=>e.frame),Array.from({length:22},(_,i)=>1159+i));
     assert.deepEqual(sound.map(e=>[e.frame,e.samples]),[[1161,20000]]);
     assert(b.events.some(e=>e.type==="team-winner-pose"&&e.id==="lee"&&e.seat===1));
     assert(b.events.some(e=>e.type==="team-intro-idle"&&e.id===(leeRelay?"ichigo":"sasuke")&&e.seat===2&&e.sourceFrame===(leeRelay?922:950)));
     assert(b.swap.owned!==false&&b.swap.actualSwap&&b.swap.retainedIdentity&&b.events.some(e=>e.type==="team-swap"&&e.owned));
     assert.deepEqual(b.swap.activeKeys,["p1_lee",leeRelay?"p2_ichigo":"p2_sasuke"]);assert.deepEqual(b.swap.retiredKeys,["p2_naruto"]);
     assert.equal(b.p1.hp,b.swap.healing.nextClampedHP);assert.equal(b.p1.qi,e.raw.frames[0].qi);assert.equal(b.p2.qi,leeRelay?0:Math.min(300,Math.trunc(e.raw.frames[1].qi)+100));
     assert((leeRelay||b.p2.qi>=100)&&b.clock.displayTime===30);assert((await p.evaluate(()=>window.teamSelectionMedia.samples)).includes(20000));
     const death=b.events.filter(ev=>ev.type==="team-death-source"&&ev.id==="naruto");
     const recovered=b.events.find(ev=>ev.type==="team-ko-player-idle");
     if(leeKo){
       assert([1033,1040,1061,1070].every(f=>death.some(v=>v.actorFrame===f))&&death.some(v=>v.actionState===30));
       assert(recovered?.frame===1&&Math.abs(recovered.loserQiNow-e.raw.frames[1].qi-1.6)<1e-6);
       const played=await p.evaluate(()=>window.teamSelectionMedia.samples);
       assert([57152,19264,15296,10944].every(n=>played.includes(n)),"original impact, KO, floor and native Naruto death voice must all play");
     }
     const result={outcome:e,recovered,death:[...new Set(death.map(v=>v.actorFrame))],healing:b.swap.healing,held:b.p1,swapped:b.p2,phase:b.phase,frames:frames.map(e=>e.frame),sourceVoice:sound[0],contacts:hits.size,bounces,painted:b.painted};
     if(leeRelay){
       assert(b.swap.swaps[0].inheritedQi===null&&b.swap.swaps[0].inheritance==="new-fighter-own-qi");
       assert.deepEqual(b.events.filter(v=>v.type==="team-intro-idle").map(v=>[v.seat,v.id]),[[1,"lee"],[2,"naruto"],[2,"ichigo"]]);
       const next=new Map();
       for(let i=0;i<160&&b.phase==="active"&&!(Array.from(next.values()).some(h=>h.attacker==="p1")&&Array.from(next.values()).some(h=>h.attacker==="p2"));i++){
         const dx=b.p2.x-b.p1.x,got=Array.from(next.values()).some(h=>h.attacker==="p1");
         if(b.p1.active!=="move")await p.clock.runFor(33);
         else if(!got&&Math.abs(dx)<=46)await pulse("KeyJ",90);
         else if(Math.abs(dx)>33)await pulse(dx>0?"KeyD":"KeyA",Math.min(110,Math.max(32,(Math.abs(dx)-27)*2.5)));
         else await p.clock.runFor(76);
         b=await readFight();for(const r of b.rows)if(r.round===2)next.set(r.tick+":"+r.contact.attacker,r.contact);
       }
       assert(b.phase==="active"&&b.p1.hp<500&&b.p2.hp<500);
       assert([...next.values()].some(h=>h.attacker==="p2"&&[131,132].includes(h.sourceFrame)&&h.hitType===1&&h.rawDamage===40));
       assert([...next.values()].some(h=>h.attacker==="p1"&&[150,151].includes(h.sourceFrame)&&h.hitType===2&&h.rawDamage===20));
       assert(b.hud.gauges.verified&&b.hud.gauges.actorKeys.join(":")==="p1_lee:p2_ichigo");
       Object.assign(result,{relay:{p1:b.p1,p2:b.p2,hits:[...next.values()].map(h=>[h.attacker,h.sourceFrame,h.hpAfter]),clock:b.clock},painted:b.painted});
     }
     if(leeSeries){
       const initialSelect=w.s.generation;
       const rounds=[e];let leaps=0;
       for(const [round,id] of [[2,"ichigo"],[3,"sasuke"]]){
         assert.equal(b.round,round);assert.equal(b.p2.id,id);
         const roundHits=new Map();
         for(let i=0;i<800&&b.phase==="active";i++){
           const d=b.p2.x-b.p1.x,fw=d>0?"KeyD":"KeyA",back=d>0?"KeyA":"KeyD";
           if(b.p1.hp>b.p2.hp){
             if(Math.abs(d)<185&&(d>0?b.p1.x<158:b.p1.x>850)){await jumpAway(fw,580);leaps++;}
             else if(Math.abs(d)<195)await pulse(back,340);else await p.clock.runFor(490);
           }else if(b.p1.active!=="move")await p.clock.runFor(33);
           else if(Math.abs(d)>36)await pulse(fw,Math.min(128,Math.max(32,(Math.abs(d)-23)*2.5)));
           else if(["hurt","candidate-hurt"].includes(b.p2.active))await p.clock.runFor(33);else await pulse("KeyJ",75);
           b=await readFight();for(const row of b.rows)if(row.round===round)roundHits.set(row.tick+":"+row.contact.attacker,row.contact);
           if(i%100===0)console.error("Mode12 Lee player series",round,b.clock.displayTime,b.p1.hp,b.p2.hp,b.phase);
         }
         const res=b.events.filter(v=>v.type==="team-round-outcome").at(-1);
         assert(b.phase==="settlement"&&res?.sourceOwned&&res.winner===1&&res.cause==="time-over"&&res.raw.gameTime===0&&res.raw.frames[0].hp>res.raw.frames[1].hp);
         assert([...roundHits.values()].some(h=>h.attacker==="p1"&&h.hitType===2&&h.rawDamage===20));rounds.push(res);
         if(round===2){
           b=await fightWait(v=>v?.round===3&&v.phase==="active","retained Lee, original incoming Sasuke");
           assert.deepEqual(b.swap.retiredKeys,["p2_naruto","p2_ichigo"]);assert(b.swap.actualSwap&&b.swap.retainedIdentity);
           assert.deepEqual(b.swap.activeKeys,["p1_lee","p2_sasuke"]);assert.equal(b.p2.qi,0);
           assert.equal(b.p1.hp,Math.min(500,res.raw.frames[0].hp+25));assert.equal(b.p1.qi,res.raw.frames[0].qi);
           assert(b.events.some(v=>v.type==="team-intro-idle"&&v.seat===2&&v.id==="sasuke"&&v.sourceFrame===950));
         }
       }
       const end=await fightWait(v=>v?.phase==="return-select"&&v.seriesExit,"actual candidate P1 whole-team victory");
       const exit=end.events.find(v=>v.type==="team-series-exit");assert(exit?.owned&&exit.winnerTeam===1);assert.deepEqual(exit.wins,[3,0]);
       assert.deepEqual(exit.finalActive,["p1_lee","p2_sasuke"]);assert.equal(exit.round,4);
       assert(end.events.some(v=>v.type==="team-selector-return"&&v.returned&&v.oldMediaReleased));
       assert.equal(end.events.filter(v=>v.type==="team-intro-idle"&&v.seat===1).length,1);
       assert.equal(end.events.filter(v=>v.type==="team-player-victory-frame"&&v.frame===1161&&v.samples===20000).length,3);
       w=await wait(w=>w.s?.generation>initialSelect&&w.s.mode===12&&w.s.stage==="fighter"&&w.s.inputReady,"original selector after 3:0");
       assert.equal(w.t.generation,generation);assert.deepEqual(w.s.seats.map(v=>v.teamPicks),[[],[]]);
       await tap(40,125);await wait(w=>w.s?.generation>initialSelect&&w.s.seats[0].teamPicks.length===1,"next real fighter selection");
       Object.assign(result,{rounds,exit,leaps,painted:end.painted,selectorGeneration:w.s.generation});
     }else{
     await p.keyboard.press("Escape");await wait(w=>w.t?.generation>generation&&w.t.titleInput,"return title");assert((await readFight()).events.some(e=>e.type==="team-resource-release"&&e.hadOwnership&&e.mediaReleased));
     }
     assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({...result,returned:true}));
   }else if(process.env.BVN_TEAM_RENJI_J_DIRECTION){
     assert(b.p1.id==="renji"&&b.p2.id==="sasuke");
     const [from,dir]=process.env.BVN_TEAM_RENJI_J_DIRECTION.split("-"),down=dir==="down",grant=from==="j1"?137:from==="j2"?156:185,release=grant-2,preDamage=from==="j1"?20:from==="j2"?50:110;
     let complete=null;
     for(let trial=0;trial<10&&b.phase==="active"&&!complete;trial++){
       for(let i=0;i<240&&b.phase==="active";i++){
         const dx=b.p2.x-b.p1.x;
         if(b.p1.active==="move"&&b.p1.y===570&&b.p2.y===570&&Math.abs(dx)<=67&&b.p1.facing===Math.sign(dx))break;
         if(b.p1.active==="move"&&b.p1.y===570)await pulse(dx>0?"KeyD":"KeyA",Math.min(45,Math.max(18,(Math.abs(dx)-35)*2)));
         else await p.clock.runFor(25);b=await readFight();
       }
       const start=b.worldTick,startHp=b.p2.hp,startQi=b.p1.qi,startEvents=b.events.length,hits=new Map(),frames=[];
       await p.keyboard.down("KeyJ");let released=false,entered=false,cancel=null;
       for(let i=0;i<300&&b.phase==="active";i++){
         b=await readFight();frames.push(b.p1.frame);
         for(const r of b.rows)if(r.tick>start&&r.contact.attacker==="p1")hits.set(r.tick,r.contact);
         if(!released&&b.p1.frame>=release&&b.p1.frame<grant){await p.keyboard.up("KeyJ");released=true;}
         if(released&&cancel===null&&b.p1.frame===grant){cancel={frame:b.p1.frame,x:b.p1.x};await p.keyboard.down(down?"KeyS":"KeyW");await p.keyboard.down("KeyJ");}
         if(b.p1.active==="renji-direction-j"&&!entered){entered=true;await p.keyboard.up("KeyJ");await p.keyboard.up(down?"KeyS":"KeyW");}
         if(entered&&b.p1.active==="move"&&b.p2.active==="move"||b.p1.active==="candidate-hurt")break;
         await p.clock.runFor(16);
       }
       await p.keyboard.up("KeyJ");await p.keyboard.up("KeyS");await p.keyboard.up("KeyW");
       const seq=[...hits.values()],pre=seq.filter(h=>h.id.startsWith("k")&&!h.id.startsWith("kj")),special=seq.filter(h=>h.id===(down?"kj1":"kj2"));
       console.error("Mode12 Renji J direction cancel",JSON.stringify({from,dir,cancel,entered,frames:[...new Set(frames)],hits:seq.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter]),p1:b.p1,p2:b.p2}));
       if(entered&&cancel&&pre.reduce((n,h)=>n+h.rawDamage,0)===preDamage&&special.length>0&&b.p1.frame===1&&b.p2.frame===1){
        assert(special.every(h=>h.rawDamage===(down?150:50)&&h.hitType===(down?5:1)));
        assert.equal(special[0].sourceFrame,down?217:259);
        const damage=preDamage+special.reduce((n,h)=>n+h.rawDamage,0);assert.equal(b.p2.hp,startHp-damage);assert(Math.abs(b.p1.qi-(startQi+10+damage*.17))<1e-7);
        const cues=b.events.slice(startEvents).filter(e=>e.type==="team-renji-up-j-source");assert.deepEqual(cues.map(e=>e.frame),down?[208,216]:[252,254]);assert(cues.every(e=>e.samples>0));
        complete={cancel,seq:seq.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter]),cues,painted:b.painted};
       }
     }
     assert(complete,"native Renji J direction cancel");
     await p.keyboard.press("Escape");await wait(w=>w.t?.generation>generation&&w.t.titleInput,"return title");assert((await readFight()).events.some(e=>e.type==="team-resource-release"&&e.mediaReleased));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({complete,returned:true}));
   }else if(process.env.BVN_TEAM_RENJI_J3_DOWN_U==="1"){
     assert(b.p1.id==="renji"&&b.p2.id==="sasuke");
     let complete=null;
     for(let trial=0;trial<10&&b.phase==="active"&&!complete;trial++){
       for(let i=0;i<240&&b.phase==="active";i++){
         const dx=b.p2.x-b.p1.x;
         if(b.p1.active==="move"&&b.p1.y===570&&b.p2.y===570&&Math.abs(dx)<=67&&b.p1.facing===Math.sign(dx))break;
         if(b.p1.active==="move"&&b.p1.y===570)await pulse(dx>0?"KeyD":"KeyA",Math.min(45,Math.max(18,(Math.abs(dx)-35)*2)));
         else await p.clock.runFor(25);b=await readFight();
       }
       const start=b.worldTick,startHp=b.p2.hp,startQi=b.p1.qi,startEvents=b.events.length,hits=new Map();
       await p.keyboard.down("KeyJ");let released=false,entered=false,cancel=null,xAfter=null;
       for(let i=0;i<340&&b.phase==="active";i++){
         b=await readFight();
         for(const r of b.rows)if(r.tick>start&&r.contact.attacker==="p1")hits.set(r.tick,r.contact);
         if(!released&&b.p1.frame===183){await p.keyboard.up("KeyJ");released=true;}
         if(released&&cancel===null&&b.p1.frame===185){cancel={frame:b.p1.frame,x:b.p1.x,vecX:b.p1.vecX};await p.keyboard.down("KeyS");await p.keyboard.down("KeyU");}
         if(b.p1.active==="renji-down-u"&&!entered){entered=true;xAfter=b.p1.x;await p.keyboard.up("KeyU");await p.keyboard.up("KeyS");}
         if(entered&&b.p1.active==="move"&&b.p2.active==="move"&&!b.renjiDownU.shots.length||b.p1.active==="candidate-hurt")break;
         await p.clock.runFor(16);
       }
       await p.keyboard.up("KeyJ");await p.keyboard.up("KeyS");await p.keyboard.up("KeyU");
       const seq=[...hits.values()];console.error("Mode12 Renji J3 down U cancel",JSON.stringify({cancel,xAfter,entered,hits:seq.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter]),p1:b.p1,p2:b.p2}));
       if(entered&&cancel&&seq.length===5&&seq.slice(0,4).map(h=>h.sourceFrame).join()==="135,154,177,183"&&seq[4].id==="zh2"&&b.p1.frame===1&&b.p2.frame===1){
        assert.equal(seq[4].detachedSymbol,283);assert([5,6,7].includes(seq[4].sourceFrame));assert.equal(seq[4].rawDamage,110);assert.equal(b.p2.hp,startHp-220);
        assert(Math.abs(b.p1.qi-(startQi+110*.17+10+110*.13))<1e-7);assert(Math.abs(xAfter-cancel.x-cancel.vecX*.5)<1e-7);
        const events=b.events.slice(startEvents),cues=events.filter(e=>e.type==="team-renji-down-u-source");assert.deepEqual(cues.map(e=>e.frame),[333,336]);assert(events.some(e=>e.type==="team-renji-down-u-spawn")&&events.some(e=>e.type==="team-renji-down-u-remove"));
        complete={cancel,xAfter,seq:seq.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter]),cues,painted:b.painted};
       }
     }
     assert(complete,"native J3 down U cancel");
     await p.keyboard.press("Escape");await wait(w=>w.t?.generation>generation&&w.t.titleInput,"return title");assert((await readFight()).events.some(e=>e.type==="team-resource-release"&&e.mediaReleased));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({complete,returned:true}));
   }else if(process.env.BVN_TEAM_RENJI_J2_U){
     assert(b.p1.id==="renji"&&b.p2.id==="sasuke");const up=process.env.BVN_TEAM_RENJI_J2_U==="up",late=process.env.BVN_TEAM_RENJI_J2_U==="late";
     let complete=null;
     for(let trial=0;trial<12&&b.phase==="active"&&!complete;trial++){
       for(let i=0;i<240&&b.phase==="active";i++){
         const dx=b.p2.x-b.p1.x;
         if(b.p1.active==="move"&&b.p1.y===570&&b.p2.y===570&&Math.abs(dx)<=67&&b.p1.facing===Math.sign(dx))break;
         if(b.p1.active==="move"&&b.p1.y===570)await pulse(dx>0?"KeyD":"KeyA",Math.min(45,Math.max(18,(Math.abs(dx)-35)*2)));
         else await p.clock.runFor(25);b=await readFight();
       }
       const start=b.worldTick,startHp=b.p2.hp,startQi=b.p1.qi,startEvents=b.events.length,hits=new Map(),frames=[];
       await p.keyboard.down("KeyJ");let released=false,entered=false,cancel=null;
       for(let i=0;i<300&&b.phase==="active";i++){
         b=await readFight();frames.push(b.p1.frame);
         for(const r of b.rows)if(r.tick>start&&r.contact.attacker==="p1")hits.set(r.tick,r.contact);
         if(!released&&b.p1.frame>=153&&b.p1.frame<=155){await p.keyboard.up("KeyJ");released=true;}
         if(released&&cancel===null&&b.p1.frame===(late?162:156)){cancel={frame:b.p1.frame,x:b.p1.x};if(up)await p.keyboard.down("KeyW");await p.keyboard.down("KeyU");}
         if(late&&cancel&&!entered&&b.p1.frame>=164)await p.keyboard.up("KeyU");
         if(b.p1.active==="renji-ground-u"&&!entered){entered=true;await p.keyboard.up("KeyU");if(up)await p.keyboard.up("KeyW");}
         if((entered||late&&cancel)&&b.p1.active==="move"&&b.p2.active==="move"||b.p1.active==="candidate-hurt")break;
         await p.clock.runFor(16);
       }
       await p.keyboard.up("KeyJ");await p.keyboard.up("KeyU");await p.keyboard.up("KeyW");
       const seq=[...hits.values()];console.error("Mode12 Renji J2 cancel",JSON.stringify({cancel,entered,frames:[...new Set(frames)],hits:seq.map(h=>[h.sourceFrame,h.hpBefore,h.hpAfter]),p1:b.p1,p2:b.p2}));
       const expected=late?[135,154]:up?[135,154,383,387,391,395,399,403,407]:[135,154,301];
       if(late&&cancel&&seq.map(h=>h.sourceFrame).join()===expected.join()&&b.p1.frame===1&&b.p2.frame===1){
        assert(!entered&&cancel.frame===162&&b.p2.hp===startHp-50&&Math.abs(b.p1.qi-(startQi+50*.17))<1e-7);
        assert(!frames.some(f=>f>=294&&f<=419));assert(!b.events.slice(startEvents).some(e=>e.type==="team-renji-ground-u-source"));
        complete={cancel,seq:seq.map(h=>[h.sourceFrame,h.hpBefore,h.hpAfter]),rejected:true,painted:b.painted};break;
       }
       if(entered&&cancel&&seq.map(h=>h.sourceFrame).join()===expected.join()&&b.p1.frame===1&&b.p2.frame===1){
        const damage=up?190:130;assert.equal(b.p2.hp,startHp-damage);assert(Math.abs(b.p1.qi-(startQi+5+damage*.17))<1e-7);
        const cues=b.events.slice(startEvents).filter(e=>e.type==="team-renji-ground-u-source");
        assert.deepEqual(cues.map(e=>e.frame),up?[381,383,391,397,405]:[297,299]);assert(cues.every(e=>e.samples>0));
        complete={cancel,seq:seq.map(h=>[h.sourceFrame,h.hpBefore,h.hpAfter]),cues,painted:b.painted};
       }
     }
     assert(complete,"native Renji J2 U cancel");
     await p.keyboard.press("Escape");await wait(w=>w.t?.generation>generation&&w.t.titleInput,"return title");assert((await readFight()).events.some(e=>e.type==="team-resource-release"&&e.mediaReleased));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({complete,returned:true}));
   }else if(process.env.BVN_TEAM_RENJI_UP_J==="1"||process.env.BVN_TEAM_RENJI_DOWN_J==="1"){
     assert(b.p1.id==="renji"&&b.p2.id==="sasuke");
     const down=process.env.BVN_TEAM_RENJI_DOWN_J==="1";let complete=null;
     for(let trial=0;trial<10&&b.phase==="active"&&!complete;trial++){
       for(let i=0;i<240&&b.phase==="active";i++){
         const dx=b.p2.x-b.p1.x;
         if(b.p1.active==="move"&&b.p1.y===570&&b.p2.y===570&&Math.abs(dx)<=(down?120:75)&&Math.abs(dx)>=(down?75:55)&&b.p1.pose==="idle"&&b.p1.facing===Math.sign(dx))break;
         if(b.p1.active==="move"&&b.p1.y===570&&Math.abs(dx)>=(down?75:55)&&Math.abs(dx)<=(down?120:75))await p.clock.runFor(33);
         else if(b.p1.active==="move"&&b.p1.y===570)await pulse(dx>0?"KeyD":"KeyA",Math.min(45,Math.max(18,(Math.abs(dx)-(down?105:65))*2)));
         else await p.clock.runFor(25);b=await readFight();
       }
       const start=b.worldTick,baseHp=b.p2.hp,startQi=b.p1.qi,startEvents=b.events.length,hits=new Map(),positions=[],frames=new Set();
       const dir=down?"KeyS":"KeyW";await p.keyboard.down(dir);await pulse("KeyJ",45);await p.keyboard.up(dir);
       let started=false;
       for(let i=0;i<240&&b.phase==="active";i++){
         b=await readFight();frames.add(b.p2.frame);positions.push(b.p2.y);
         for(const r of b.rows)if(r.tick>start&&r.contact.attacker==="p1")hits.set(r.tick,r.contact);
         started||=b.p1.active==="renji-direction-j";
         if(started&&b.p1.active==="move"&&b.p2.active==="move"||b.p1.active==="candidate-hurt")break;
         await p.clock.runFor(16);
       }
       const seq=[...hits.values()];console.error("Mode12 native Renji W+J",JSON.stringify({trial,frames:[...frames],minY:Math.min(...positions),hits:seq,p1:b.p1,p2:b.p2}));
       if(seq.length===(down?1:2)&&seq.every(h=>h.id===(down?"kj1":"kj2"))&&b.p1.frame===1&&b.p2.frame===1){
         assert.equal(seq[0].sourceFrame,down?217:259);assert.equal(seq[0].rawDamage,down?150:50);assert.equal(seq[0].hitType,down?5:1);assert.equal(seq[0].hurtVelocity.y,down?-8:-13);assert.equal(Math.abs(seq[0].hurtVelocity.x),down?8:0);
         if(!down){assert.equal(seq[1].sourceFrame,263);assert.equal(seq[1].rawDamage,50);assert.equal(seq[1].hitType,1);assert.deepEqual(seq[1].hurtVelocity,{x:0,y:-10});assert.equal(seq[1].hpBefore,seq[0].hpAfter);}
         assert.equal(b.p2.hp,baseHp-(down?150:100));assert(Math.min(...positions)<570&&b.p2.y===570);assert(Math.abs(b.p1.qi-(startQi+10+(down?150:100)*.17))<1e-7);
         assert([...frames].some(f=>f>=798&&f<=805));const events=b.events.slice(startEvents);
         const cues=events.filter(e=>e.type==="team-renji-up-j-source");assert.deepEqual(cues.map(e=>e.frame),down?[208,216]:[252,254]);assert(cues.every(e=>e.samples>0));assert(events.some(e=>e.type==="team-renji-up-j-shine"&&e.frame===(down?216:259)&&e.color===(down?8444152:11382189)));
         if(down){assert([811,816,826,835,844,1].every(f=>frames.has(f)));assert(events.some(e=>e.type==="team-renji-down-j-impact"&&e.source===679));assert.deepEqual(events.filter(e=>e.type==="team-renji-down-j-floor").map(e=>e.source),[543,261]);}
         complete={hits:seq,frames:[...frames],minY:Math.min(...positions),cues,painted:b.painted};
       }
     }
     assert(complete,"native W+J expected");
     await p.keyboard.press("Escape");await wait(w=>w.t?.generation>generation&&w.t.titleInput,"return title");
     assert((await readFight()).events.some(e=>e.type==="team-resource-release"&&e.mediaReleased));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
     console.log(JSON.stringify({complete,returned:true}));
   }else if(process.env.BVN_TEAM_RENJI_GROUND_U){
     assert(b.p1.id==="renji"&&b.p2.id==="sasuke");
     const up=process.env.BVN_TEAM_RENJI_GROUND_U==="up",expected=up?[383,387,391,395,399,403,407]:[301];
     let complete=null;
     for(let trial=0;trial<12&&b.phase==="active"&&!complete;trial++){
       for(let i=0;i<240&&b.phase==="active";i++){
         const dx=b.p2.x-b.p1.x;
         if(b.p1.active==="move"&&b.p1.y===570&&b.p2.y===570&&Math.abs(dx)<=67&&b.p1.facing===Math.sign(dx))break;
         if(b.p1.active==="move"&&b.p1.y===570)await pulse(dx>0?"KeyD":"KeyA",Math.min(45,Math.max(18,(Math.abs(dx)-35)*2)));
         else await p.clock.runFor(25);b=await readFight();
       }
       const start=b.worldTick,baseHp=b.p2.hp,startQi=b.p1.qi,startEvents=b.events.length,frames=new Set(),hurtFrames=new Set(),hits=new Map(),beforeFx=(await read()).media.type1Fx;
       if(up)await p.keyboard.down("KeyW");
       await pulse("KeyU",45);if(up)await p.keyboard.up("KeyW");
       let started=false;
       for(let i=0;i<260&&b.phase==="active";i++){
         b=await readFight();frames.add(b.p1.frame);if(b.p2.active==="candidate-hurt")hurtFrames.add(b.p2.frame);
         for(const r of b.rows)if(r.tick>start&&r.contact.attacker==="p1")hits.set(r.tick,r.contact);
         started||=b.p1.active==="renji-ground-u";
         if(started&&b.p1.active==="move"&&b.p2.active==="move"||b.p1.active==="candidate-hurt")break;
         await p.clock.runFor(16);
       }
       const seq=[...hits.values()];console.error("Mode12 native Renji ground U",JSON.stringify({trial,frames:[...frames],seq:seq.map(h=>[h.sourceFrame,h.hpBefore,h.hpAfter]),p1:b.p1,p2:b.p2}));
       if(seq.map(h=>h.sourceFrame).join()===expected.join()&&b.p1.frame===1&&b.p2.frame===1){
         const damage=up?140:80,cues=b.events.slice(startEvents).filter(e=>e.type==="team-renji-ground-u-source");
         assert(seq.every(h=>h.hitType===(up?1:6)&&h.hitVO.hurtType===0&&h.hurtVelocity.y===0));
         assert.equal(b.p2.hp,baseHp-damage);assert(Math.abs(b.p1.qi-(startQi+5+damage*.17))<1e-7);
         assert.deepEqual(cues.map(e=>e.frame),up?[381,383,391,397,405]:[297,299]);
         assert.deepEqual(cues.map(e=>e.samples),up?[59904,2778,2778,2778,2778]:[36864,8261]);
         assert(hurtFrames.size>0&&[...hurtFrames].every(f=>f>=798&&f<=805));
         const impact=b.events.slice(startEvents).filter(e=>e.type==="team-renji-down-u-impact"&&e.frame===301);
         if(!up)assert(impact.some(e=>e.source===507&&e.samples===9024));else assert((await read()).media.type1Fx>beforeFx);
         complete={seq:seq.map(h=>[h.sourceFrame,h.hpBefore,h.hpAfter]),cues,painted:b.painted,qi:[b.p1.qi,b.p2.qi]};
       }
     }
     assert(complete,"Expected native ground U sequence");
     await p.keyboard.press("Escape");await wait(w=>w.t?.generation>generation&&w.t.titleInput,"return title");
     assert((await readFight()).events.some(e=>e.type==="team-resource-release"&&e.mediaReleased));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
     console.log(JSON.stringify({complete,returned:true}));
   }else if(process.env.BVN_TEAM_RENJI_CHAIN==="1"){
     assert(b.p1.id==="renji"&&b.p2.id==="sasuke");
     let complete=null;const attempts=[];
     for(let trial=0;trial<12&&b.phase==="active"&&!complete;trial++){
       for(let i=0;i<240&&b.phase==="active";i++){
         const dx=b.p2.x-b.p1.x;
         if(b.p1.active==="move"&&b.p1.y===570&&b.p2.y===570&&Math.abs(dx)<=67&&b.p1.facing===Math.sign(dx))break;
         if(b.p1.active==="move"&&b.p1.y===570)await pulse(dx>0?"KeyD":"KeyA",Math.min(45,Math.max(18,(Math.abs(dx)-35)*2)));
         else await p.clock.runFor(25);
         b=await readFight();
       }
       const start=b.worldTick,baseHp=b.p2.hp,frames=new Set(),hits=new Map(),startQi=b.p1.qi;
       await p.keyboard.down("KeyJ");let started=false;
       for(let i=0;i<200&&b.phase==="active";i++){
         await p.clock.runFor(16);b=await readFight();frames.add(b.p1.frame);
         for(const r of b.rows)if(r.tick>start&&r.contact.attacker==="p1")hits.set(r.tick,r.contact);
         started||=b.p1.active==="candidate-j";
         if(b.p1.active==="candidate-hurt"||started&&b.p1.active==="move")break;
         if(b.p1.frame>=193&&b.p1.frame<=198)await p.keyboard.up("KeyJ");
       }
       await p.keyboard.up("KeyJ");const seq=[...hits.values()];
       const summary={trial,start,baseHp,hits:seq.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter]),frames:[...frames],p1:b.p1,p2:b.p2};
       attempts.push(summary);console.error("Mode12 native Renji J chain",JSON.stringify(summary));
       if(seq.length===4&&seq.map(h=>h.id).join(",")==="k1,k2,k3,k3"&&b.p1.frame===1){
         assert.deepEqual(seq.map(h=>h.rawDamage),[20,30,30,30]);assert(seq.every(h=>h.hitType===1));
         assert((frames.has(131)||frames.has(132))&&[137,150,156,173,175,186,193,1].every(f=>frames.has(f)));
         assert(seq[0].hpBefore-seq[3].hpAfter===110&&b.p2.hp===seq[3].hpAfter);
         assert(Math.abs(b.p1.qi-(startQi+110*.17))<1e-7);
         const cues=b.events.filter(e=>e.type==="team-renji-chain-sound").slice(-5);
         assert.deepEqual(cues.map(e=>e.frame),[135,154,175,176,182]);assert(cues.every(e=>e.samples>0));
         complete={...summary,cues,painted:b.painted};
       }
     }
     assert(complete,JSON.stringify(attempts));
     if(process.env.BVN_TEAM_HIGH_CAPTURE)await p.locator("#duel").screenshot({path:process.env.BVN_TEAM_HIGH_CAPTURE});
     await p.keyboard.press("Escape");await wait(w=>w.t?.generation>generation&&w.t.titleInput,"return title");
     assert((await readFight()).events.some(e=>e.type==="team-resource-release"&&e.hadOwnership&&e.mediaReleased));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
     console.log(JSON.stringify({complete,returned:true}));
   }else if(renjiCharge){
     const maximum=process.env.BVN_TEAM_RENJI_CHARGE==="300",upper=!maximum&&process.env.BVN_TEAM_HIGH_WI==="1";let charge=await chargeSasukeWithRenji({p,readFight,pulse,targetQi:maximum?300:upper?96:100});
     if(upper)charge=await closeRenjiCharge({p,readFight,pulse,charge});b=await readFight();
     const hit=maximum?await playSasukeMaximumQi({p,readFight,pulse}):await playSasukeHighQi({p,initial:b,readFight,pulse});
     await p.keyboard.press("Escape");await wait(w=>w.t?.generation>generation&&w.t.titleInput,"return title");
     assert((await readFight()).events.some(e=>e.type==="team-resource-release"&&e.hadOwnership&&e.mediaReleased));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
     console.log(JSON.stringify({charge,hit,returned:true}));
   }else if(arrowSwap){
     // Real explicit roster: Ichigo/Rukia/Renji vs Uryuu/Sasuke/Naruto.
     // Original level6 Uryuu is the only producer: the fixture never presses
     // any P2 key or inserts a projectile. Retire him on a genuine TIME OVER.
     assert.deepEqual([b.p1.id,b.p2.id],["ichigo","uryuu"]);
     assert.deepEqual(b.events.filter(e=>e.type==="team-intro-idle").map(v=>[v.seat,v.id,v.sourceFrame]),
       [[1,"ichigo",922],[2,"uryuu",1139]]);
     assert.equal(b.p1.hp,500);assert.equal(b.p2.hp,500);assert.equal(b.clock.gameTimeMax,30);
     assert.equal(b.cpu.id,"uryuu");assert.equal(b.cpu.sourceLevel,6);
     const hits=new Map(),late=[],launches=[],first={p1:b.p1,p2:b.p2,clock:b.clock};
     const save=async value=>{
       if(process.env.BVN_TEAM_ARROW_SWAP_REPORT)await writeFile(process.env.BVN_TEAM_ARROW_SWAP_REPORT,JSON.stringify(value,null,2)+"\n");
       console.error("Mode12 live-arrow swap evidence",JSON.stringify(value));
     };
     const readStamp=x=>({phase:x.phase,round:x.round,clock:x.clock,worldTick:x.worldTick,outerTick:x.outerTick,p1:x.p1,p2:x.p2,
       cpu:x.cpu,arrows:x.uryuuArrow?.arrows??[],swap:x.swap});
     let held=null,priorActive=null,lateArrow=null,finalArrow=null,lateApproach=null;
     const hold=async code=>{
       if(held===code)return;
       if(held)await p.keyboard.up(held);held=code;
       if(held)await p.keyboard.down(held);
     };
     const collect=()=>{
       for(const r of b.rows)if(r.round===1)hits.set(r.tick+":"+r.contact.attacker+":"+r.contact.id,r);
       if(b.phase==="active"){
         if(b.clock.displayTime<=3)late.push(readStamp(b));
         if(b.p2.frame===149&&b.uryuuArrow?.arrows?.some(a=>a.phase==="flight")&&launches.at(-1)?.worldTick!==b.worldTick)launches.push(readStamp(b));
         const live=b.uryuuArrow?.arrows?.filter(a=>a.phase==="flight"&&a.hitTimes>0&&a.hold>0)??[];
         if(b.clock.displayTime===1&&live.length)lateArrow=readStamp(b);
         priorActive=readStamp(b);
       }
     };
     const step=async(ms=16)=>{await p.clock.runFor(ms);b=await readFight();collect();};
     const releaseJ=async()=>{await hold("KeyJ");await step(50);await hold(null);await step(40);};
     try{
       collect();
       // Build a real HP advantage against true Uryuu arrows first. Keep
       // P2 Qi below the unrelated high-Qi boundary, not a preset outcome.
       for(let i=0;i<1600&&b.phase==="active";i++){
         const dx=b.p2.x-b.p1.x,gap=Math.abs(dx),toward=dx>0?"KeyD":"KeyA",away=dx>0?"KeyA":"KeyD";
         const now=b.clock.displayTime,frame=b.clock.renderTimeFrame,lead=b.p1.hp-b.p2.hp;
         const neutral=b.p1.active==="move"&&b.p1.y===570,needLead=lead<60&&b.p2.hp>40;
         const ownHits=[...hits.values()].filter(r=>r.contact.attacker==="p1");
         if(now<=5&&b.p1.active==="move"&&b.p1.y<569.99){
           // A lawful previous escape can land on an actual Xianshi roof.
           // Walk off toward the middle floor rather than remaining forever
           // at a different height where the source ground AI cannot sample.
           await hold(b.p1.x<340?"KeyD":b.p1.x>670?"KeyA":null);
           await step(33);
         }else if(now<=3){
           // Original source neutral marker spans x11.95–139.15. Bring the
           // real pair to its edge during the final two seconds, instead
           // of leaving a dead 150–180px band until after the last window.
           if(arrowSwap==="live"){
             // Actual red2/3/4 all launched too early (divider9/15/16);
             // ordinary arrow life is 18 world callbacks, only 9 animation
             // ticks. Stage outside the real source marker until a timed
             // physical approach can first admit F144 around divider23–24.
             // F149 follows five source animation callbacks, around 28–29.
             if(now===1&&!lateApproach&&neutral&&b.p2.active==="move"){
               const leadFrames=Math.ceil(Math.max(0,gap-142)/16)+1;
               const trigger=Math.max(9,23-leadFrames);
               if(frame>=trigger)lateApproach={...readStamp(b),gap,trigger,leadFrames};
             }
             if(!lateApproach){
               // Retreat turns P1 by its real direction key; then both
               // source facings/ground positions remain physically valid.
               if(neutral&&gap<182)await hold(away);else await hold(null);
             }else if(b.p2.frame>=144&&b.p2.frame<=166||frame>=28){
               await hold(null);
             }else if(neutral&&(gap>131||b.p1.facing!==Math.sign(dx))){
               await hold(toward);
             }else await hold(null);
           }else if(neutral&&gap<153)await hold(away);
           else await hold(null);
           // Real native callback polling, without timer assignments.
           await step(16);
         }else if(neutral&&needLead&&gap<=49&&b.p1.facing===Math.sign(dx)&&b.p2.active!=="candidate-j"){
           await releaseJ();
         }else if(neutral&&needLead&&gap>39){
           await hold(toward);await step(Math.min(95,Math.max(28,(gap-29)*2)));
         }else if(b.p1.active!=="move"){
           await hold(null);await step(38);
         }else if(neutral&&gap<250&&((dx>0&&b.p1.x<165)||(dx<0&&b.p1.x>850))){
           // Reuse the existing lawful physical jump crossing at the real
           // main-floor wall. No actor or x-position state is written.
           await hold(toward);await p.keyboard.down("KeyK");await step(45);await p.keyboard.up("KeyK");await step(450);await hold(null);
         }else if(neutral&&gap<230){
           await hold(away);await step(100);
         }else{
           await hold(null);await step(120);
         }
         if(i%70===0)console.error("Mode12 genuine Uryuu TIME OVER preparation",i,now,frame,b.phase,b.p1.hp,b.p2.hp,b.p2.qi,gap,ownHits.length,b.uryuuArrow?.arrows?.length??0);
       }
     }finally{await hold(null);}
     const outcome=b.events.find(e=>e.type==="team-round-outcome");
     const atZeroArrows=b.uryuuArrow?.arrows??[];
     // GameCtrl processes TIME OVER first, then the same world callback
     // can legally transform an already-flying source arrow into F5/hit.
     // The actual pre-zero flight is the admission witness, not the post-
     // collision phase. This is also decisive for the true no-arrow control.
     const priorArrows=priorActive?.arrows??[],priorFlight=priorArrows.filter(a=>a.phase==="flight"&&a.hold>0&&a.hitTimes>0);
     finalArrow=atZeroArrows.filter(a=>a.phase==="flight"&&a.hold>0&&a.hitTimes>0);
     const media=await p.evaluate(()=>window.teamSelectionMedia);
     const base={mode:12,focus:arrowSwap,settings:rebuildSettings,first,hits:[...hits.values()],launches:launches.slice(-12),late,lateArrow,lateApproach,priorActive,
       result:outcome??null,settlement:readStamp(b),priorArrows,priorFlight,atZeroArrows,finalArrow,
       media:{arrowPaint:media.arrowPaint,arrowImpact:media.arrowImpact,samples:media.samples,p2Inputs:media.rebuildP2Inputs}};
     // Preserve every authentic last-frame observation before any assertion.
     // A later evidence mismatch is not allowed to erase the real trial.
     if(process.env.BVN_TEAM_ARROW_SWAP_REPORT)await writeFile(process.env.BVN_TEAM_ARROW_SWAP_REPORT,JSON.stringify({...base,status:"TRIAL_CAPTURED"},null,2)+"\n");
     if(b.phase!=="settlement"||!outcome?.sourceOwned||outcome.cause!=="time-over"||outcome.winner!==1||outcome.raw.gameTime!==0){
       await save({...base,status:"INCONCLUSIVE",reason:"No actual P1-owned TIME OVER on this legal natural trial"});
       if(process.env.BVN_TEAM_SCREEN)await p.screenshot({path:process.env.BVN_TEAM_SCREEN});
       throw Error("INCONCLUSIVE: no lawful Uryuu defeat on TIME OVER");
     }
     assert(outcome.raw.frames[0].hp>outcome.raw.frames[1].hp);
     assert([...hits.values()].some(r=>r.contact.attacker==="p1"&&[131,132].includes(r.contact.sourceFrame??r.contact.frame)&&
       (r.contact.rawDamage??(r.contact.hpBefore-r.contact.hpAfter))===40&&r.contact.hpBefore-r.contact.hpAfter===40));
     assert.deepEqual(media.rebuildP2Inputs,[]);
     if(arrowSwap==="live"?!priorFlight.length:Boolean(priorArrows.length||atZeroArrows.length)){
       await save({...base,status:"INCONCLUSIVE",reason:arrowSwap==="live"?"No naturally live flight arrow immediately before actual timeout":"Unexpected naturally live/fading arrow in the no-arrow control"});
       if(process.env.BVN_TEAM_SCREEN)await p.screenshot({path:process.env.BVN_TEAM_SCREEN});
       throw Error("INCONCLUSIVE: actual lifetime did not match requested trial");
     }
     if(arrowSwap==="live")assert(lateArrow&&priorFlight.every(a=>a.hp>0&&a.hitTimes===1)&&media.arrowPaint>0,
       "Live old signed projectile and actual source draw before zero must both be observed");
     const atTimeout=readStamp(b),settlementTrace=[atTimeout];
     let lastOld=atTimeout,firstIntro=null;
     // Each physical browser interval runs genuine result/intro callbacks.
     // Capture old owner and target until real retirement; use engine's
     // actual per-world witness, never assign any actor or projectile field.
     b=await fightWait(v=>{
       if(v?.round===1&&v.p2.id==="uryuu"){
         const r=readStamp(v),prior=settlementTrace.at(-1);
         if(r.outerTick!==prior.outerTick||JSON.stringify(r.arrows)!==JSON.stringify(prior.arrows)||
            r.p1.qi!==prior.p1.qi||r.p2.qi!==prior.p2.qi)settlementTrace.push(r);
         lastOld=r;
       }
       if(v?.round===2&&v.p2.id==="sasuke"&&v.phase!=="active"&&!firstIntro)firstIntro=readStamp(v);
       return v?.phase==="projectile-settlement-boundary"||v?.phase?.includes("boundary")||v?.round===2&&v.phase==="active";
     },"genuine source settlement advances into owned member handoff",1800);
     const settlementEvents=b.events.filter(e=>e.type==="team-uryuu-settlement-world"),settlementHits=b.events.filter(e=>e.type==="team-uryuu-settlement-hit");
     const postMedia=await p.evaluate(()=>window.teamSelectionMedia);
     const next={...base,atTimeout,lastOld,firstIntro,settlementTrace,settlementEvents,settlementHits,after:readStamp(b),
       events:b.events.filter(e=>["team-round-outcome","team-winner-pose","team-swap","team-intro-idle","team-uryuu-settlement-world","team-uryuu-settlement-hit"].includes(e.type)),
       sourceAudio:postMedia.samples.filter(n=>[9868,16128,8064,7423,57152].includes(n)),arrowPaint:postMedia.arrowPaint,
       settlementMedia:{paint:postMedia.arrowSettlementPaint,impact:postMedia.arrowSettlementImpact,audio:postMedia.arrowSettlementAudio}};
     if(process.env.BVN_TEAM_ARROW_SWAP_REPORT)await writeFile(process.env.BVN_TEAM_ARROW_SWAP_REPORT,JSON.stringify({...next,status:"HANDOFF_CAPTURED"},null,2)+"\n");
     if(b.phase==="projectile-settlement-boundary"){
       await save({...next,status:"RED_LIVE_ARROW",reason:"Actual original P1 time-over winner presented; live old Uryuu arrow triggers explicit swap rejection"});
       if(process.env.BVN_TEAM_SCREEN)await p.screenshot({path:process.env.BVN_TEAM_SCREEN});
       assert.fail("RED_LIVE_ARROW: real owned TIME OVER with original arrow cannot swap");
     }
     assert.equal(b.phase,"active");assert.equal(b.round,2);assert.deepEqual([b.p1.id,b.p2.id],["ichigo","sasuke"]);
     assert.deepEqual(b.swap.activeKeys,["p1_ichigo","p2_sasuke"]);assert.deepEqual(b.swap.retiredKeys,["p2_uryuu"]);
     assert(b.swap.actualSwap&&b.swap.retainedIdentity&&b.hud.gauges.verified);
     assert(firstIntro,"Actual incoming round intro must be observed");
     assert.equal(firstIntro.cpu.id,"sasuke");assert.equal(firstIntro.cpu.sourceLevel,6);
     assert.equal(firstIntro.cpu.lastDecision,null);assert.equal(firstIntro.cpu.contacts,0);
     assert.equal(firstIntro.cpu.sourcePursuit,0);assert(!Object.values(firstIntro.cpu.commandsUsed).some(Boolean));
     assert.equal(firstIntro.p2.qi,0);assert.equal(b.p2.qi,0);
     assert.equal(firstIntro.p2.hp,500);assert.equal(b.p2.hp,500);
     assert.equal(firstIntro.p1.teamActorKey,"p1_ichigo");assert.equal(firstIntro.p2.teamActorKey,"p2_sasuke");
     assert.equal(b.swap.swaps[0].inheritedQi,null);
     assert.equal(b.swap.swaps[0].inheritance,"new-fighter-own-qi");
     const outcomeAfter=b.events.find(e=>e.type==="team-round-outcome");
     assert.deepEqual(outcomeAfter,outcome,"Original owned timeout result cannot be recomputed after late projectile contact");
     const [oldTarget,oldOwner]=outcome.raw.frames;
     assert(settlementTrace.every(r=>r.clock.isTimerOver&&r.clock.displayTime===0&&r.p1.hp===oldTarget.hp&&r.p2.hp===oldOwner.hp&&
       r.p1.teamActorKey==="p1_ichigo"&&r.p2.teamActorKey==="p2_uryuu"));
     assert.deepEqual(lastOld.arrows,[],"Old signed arrow must reach own natural terminal, not silently vanish in reset");
     const resultQis={oldTarget:oldTarget.qi,oldOwner:oldOwner.qi,settledTarget:lastOld.p1.qi,settledOwner:lastOld.p2.qi,
       retainedTarget:firstIntro.p1.qi,newOwner:firstIntro.p2.qi};
     if(arrowSwap==="live"){
       assert.equal(priorFlight.length,1,"Representative original first-J arrow, no extra source projectiles");
       assert.equal(priorArrows.length,1);
       assert(settlementEvents.length>0&&postMedia.arrowSettlementPaint.length>0,"Actual live detached arrow advances and draws after time-over");
       // The source callback event includes a complete before/after receipt;
       // further checks below intentionally use that real event rather than
       // interpolating frame state from browser wall time.
       const worldSteps=settlementEvents.filter(e=>e.worldRan);
       assert(worldSteps.length>0);
       const arrowSignature=a=>a&&[a.x,a.y,a.hold,a.frame,a.phase,a.hitTimes];
       const zero=settlementEvents.find(e=>e.outerTick===atTimeout.outerTick);
       assert(zero&&zero.clock===0&&zero.before.length===1,
         "Actual timeOver callback must advance already-owned arrow once before the result presentation");
       assert.deepEqual(arrowSignature(zero.before[0]),arrowSignature(priorFlight[0]));
       assert.deepEqual(arrowSignature(zero.after[0]??null),arrowSignature(atZeroArrows[0]??null));
       const vecX=priorFlight[0].vecX;assert(Math.abs(vecX)===15);
       if(zero.after[0]?.phase==="hit"){
         assert(settlementHits.some(e=>e.tick===zero.tick&&e.contact.hpLocked));
         assert(Math.abs(atTimeout.p2.qi-oldOwner.qi-2)<1e-6);
         assert(Math.abs(atTimeout.p1.qi-oldTarget.qi-1.6)<1e-6);
       }
       let prior=settlementEvents[0].before[0],retired=false,flightWorld=0,hitWorld=0;
       for(const e of settlementEvents){
         const before=e.before[0]??null,after=e.after[0]??null;
         assert(e.clock===0&&e.p1.key==="p1_ichigo"&&e.p2.key==="p2_uryuu"&&e.p1.hp===oldTarget.hp&&e.p2.hp===oldOwner.hp);
         if(!prior&&!before){assert(!after);continue;}
         assert(prior&&before,"Owned projectile before each callback must be explicit");
         assert.deepEqual(arrowSignature(before),arrowSignature(prior));
         if(!e.worldRan){
           assert.deepEqual(after,before,"Freeze callback must not advance old arrow");
         }else if(before.phase==="flight"){
           flightWorld++;
           if(after){
             assert.equal(after.hold,before.hold-1);assert(Math.abs(after.x-before.x-vecX*.5)<1e-6);
             assert.equal(after.y,before.y);
             if(after.phase==="hit"){assert.equal(after.frame,5);assert.equal(after.hitTimes,0);}
             else{assert.equal(after.phase,"flight");assert.equal(after.hitTimes,1);assert.equal(after.frame,e.animation?(before.frame===3?1:before.frame+1):before.frame);}
           }else{assert.equal(before.hold,1,"Flight ends only at natural TTL on this in-bounds representative");retired=true;}
         }else{
           assert.equal(before.phase,"hit");hitWorld++;
           if(after){assert.equal(after.x,before.x);assert.equal(after.hold,before.hold);assert.equal(after.frame,before.frame+Number(e.animation));}
           else{assert.equal(before.frame,8);assert(e.animation);retired=true;}
         }
         prior=after;
       }
       assert(retired&&!prior,"Observed literal expiry/removal callback before member swap");
       Object.assign(next,{flightWorld,hitWorld,resultQis});
       if(!settlementHits.length&&arrowContact==="required"||settlementHits.length&&arrowContact==="none"){
         await save({...next,status:"INCONCLUSIVE_CONTACT",reason:"Real arrow retired, but this natural run did not exercise requested positive/negative locked contact"});
         throw Error("INCONCLUSIVE_CONTACT: signed lifetime observed; required owner-contact cohort not reached");
       }
       if(settlementHits.length){
         assert.equal(settlementHits.length,1,"Original arrow has just one hit authorization");
         const r=settlementHits[0],h=r.contact;
         assert.equal(r.ownerKey,"p2_uryuu");assert.equal(r.targetKey,"p1_ichigo");
         assert(h.detachedArrow&&h.hpLocked&&h.hitType===4&&h.hitVO.power===20&&h.sourceFrame===149);
         assert.equal(h.hpBefore,oldTarget.hp);assert.equal(h.hpAfter,oldTarget.hp);assert.equal(h.hpLost,0);
         assert(Math.abs(lastOld.p2.qi-oldOwner.qi-2)<1e-6);assert(Math.abs(lastOld.p1.qi-oldTarget.qi-1.6)<1e-6);
         assert(Math.abs(firstIntro.p1.qi-(oldTarget.qi+1.6))<1e-6);
         assert(postMedia.arrowSettlementImpact.length>0);
         assert(postMedia.arrowSettlementAudio.some(a=>a.samples===16128&&a.rate===22050&&a.channels===1&&a.running));
       }else{
         assert.equal(lastOld.p2.qi,oldOwner.qi);assert.equal(lastOld.p1.qi,oldTarget.qi);
         assert.equal(firstIntro.p1.qi,oldTarget.qi);
         assert.deepEqual(postMedia.arrowSettlementImpact,[]);assert.deepEqual(postMedia.arrowSettlementAudio,[]);
       }
     }else{
       assert.deepEqual(atTimeout.arrows,[]);assert.deepEqual(settlementHits,[]);
       assert(settlementTrace.every(r=>!r.arrows.length));
       assert.equal(lastOld.p1.qi,oldTarget.qi);assert.equal(lastOld.p2.qi,oldOwner.qi);
       assert.equal(firstIntro.p1.qi,oldTarget.qi);
       assert.deepEqual(postMedia.arrowSettlementPaint,[]);assert.deepEqual(postMedia.arrowSettlementAudio,[]);
       Object.assign(next,{resultQis});
     }
     // Actual new member's first ordinary contact: a portrait/zero Qi alone
     // cannot prove the retired arrow is absent from the subsequent fight.
     const freshAtStart=readStamp(b),freshRows=new Map(),freshBeforeMedia=await p.evaluate(()=>({
       type1Fx:window.teamSelectionMedia.type1Fx,samples:window.teamSelectionMedia.samples.length
     }));
     const collectFresh=()=>{
       assert.equal(b.round,2);assert.equal(b.p1.teamActorKey,"p1_ichigo");assert.equal(b.p2.teamActorKey,"p2_sasuke");
       assert(!b.uryuuArrow?.arrows?.length,"No old Uryuu projectile in the genuine new pair");
       assert.equal(b.events.filter(e=>e.type==="team-uryuu-settlement-hit").length,settlementHits.length);
       for(const r of b.rows)if(r.round===2)freshRows.set(r.tick+":"+r.contact.attacker+":"+r.contact.id,r);
     };
     collectFresh();
     for(let i=0;i<230&&b.phase==="active"&&![...freshRows.values()].some(r=>r.contact.attacker==="p1");i++){
       const dx=b.p2.x-b.p1.x,gap=Math.abs(dx);
       if(b.p1.active!=="move"||b.p1.y!==570)await p.clock.runFor(33);
       else if(gap>49||b.p1.facing!==Math.sign(dx))await pulse(dx>0?"KeyD":"KeyA",Math.min(110,Math.max(30,(gap-32)*2.2)));
       else await pulse("KeyJ",55);
       b=await readFight();collectFresh();
     }
     const newContacts=[...freshRows.values()],newHit=newContacts.find(r=>r.contact.attacker==="p1"),newMedia=await p.evaluate(()=>window.teamSelectionMedia);
     const newMemberCombat={start:freshAtStart,after:readStamp(b),contacts:newContacts,hit:newHit??null,
       oldArrowContacts:0,newType1Paint:newMedia.type1Fx-freshBeforeMedia.type1Fx,
       newAudio:newMedia.samples.slice(freshBeforeMedia.samples)};
     if(process.env.BVN_TEAM_ARROW_SWAP_REPORT)await writeFile(process.env.BVN_TEAM_ARROW_SWAP_REPORT,JSON.stringify({...next,newMemberCombat,status:"NEW_MEMBER_COMBAT_CAPTURED"},null,2)+"\n");
     assert(b.phase==="active"&&newHit,"Representative first real P1 J against independent new Sasuke");
     const newH=newHit.contact;
     assert(newH.id==="k1"&&newH.target==="p2"&&[131,132].includes(newH.sourceFrame??newH.frame)&&newH.hitVO.power===40&&newH.hpBefore===500&&newH.hpAfter===460);
     assert(newContacts.every(r=>!r.contact.detachedArrow&&r.contact.sourceAction!=="uryuu-arrow"&&!r.contact.hpLocked));
     const newQi=newContacts.reduce((q,r)=>q+(r.contact.attacker==="p1"?r.contact.hitVO.power*.08:r.contact.hitVO.power*.17),0);
     const newHp=500-newContacts.filter(r=>r.contact.attacker==="p1").reduce((n,r)=>n+r.contact.hpBefore-r.contact.hpAfter,0);
     assert(Math.abs(b.p2.qi-newQi)<1e-6,"New Sasuke owns only its own actual received/inflicted Qi");
     assert.equal(b.p2.hp,newHp);assert(newMemberCombat.newType1Paint>0&&newMemberCombat.newAudio.includes(7423));
     assert.deepEqual(newMedia.rebuildP2Inputs,[]);
     await save({...next,newMemberCombat,status:"PASS",scope:arrowSwap==="live"?"Source-signed old #72 flight/locked contact/retirement, real P2 swap and fresh Sasuke hit":"Real no-arrow TIME OVER, independent P2 member swap and fresh Sasuke hit"});

     if(process.env.BVN_TEAM_SCREEN)await p.screenshot({path:process.env.BVN_TEAM_SCREEN});
     await p.keyboard.press("Escape");await wait(w=>w.t?.generation>generation&&w.t.titleInput,"return title");
     assert((await readFight()).events.some(e=>e.type==="team-resource-release"&&e.hadOwnership&&e.mediaReleased));
     assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
   }else if(openPair){
     const ids=[b.p1.id,b.p2.id],opens=b.events.filter(e=>e.type==="team-intro-idle");
     assert.deepEqual(opens.map(e=>[e.seat,e.id,e.sourceFrame]),[[1,ids[0],fieldPlayer?playerFixture.intro:playerRukia?(shikaiPlayer?1096:997):reverseBase?1179:openPlayerSasuke?950:openRenji?1186:openChad?968:922],[2,ids[1],cpuFixture?.intro??(openIchigoChad?968:openSasuke?950:1179)]]);
     assert.equal(b.kon,null);const assistControl=p.locator('#local-duel-controls [data-key="KeyO"]');assert.equal(await assistControl.count(),1);assert.equal(await assistControl.isVisible(),false);
     assert.equal(b.p1.qi,0);assert.equal(b.p2.qi,0);assert.equal(b.clock.displayTime,30);
     if(reverseBase){
       // Move under a real jump to approach a longer-ranged CPU without taking
       // repeated grounded hits. Release the direction in range, then use J.
       await p.keyboard.down("KeyD");await p.keyboard.down("KeyK");await p.clock.runFor(55);await p.keyboard.up("KeyK");
       for(let t=0;t<80;t++){b=await readFight();if(b.p2.x-b.p1.x<32)break;await p.clock.runFor(16);}
       await p.keyboard.up("KeyD");await p.keyboard.down("KeyJ");
       await p.clock.runFor(600);await p.keyboard.up("KeyJ");b=await readFight();
     }
     const hits=[];let cpuType1Paint=0,uryuuFar=false,uryuuOwned=false,mirrorFxSeen=false;
     for(let i=0;i<220&&b.phase==="active";i++){
       const delta=b.p2.x-b.p1.x,playerHit=hits.some(r=>r.contact.attacker==="p1"),cpuHit=hits.some(r=>r.contact.attacker==="p2");
       if(playerHit&&cpuHit&&(!narutoMirror||mirrorFxSeen)&&(!(fieldPlayer||openChad||openRenji||openPlayerSasuke)||b.cpu.bodyPushCount>0))break;
       const enemyAttack=["attack","candidate-j"].includes(b.p2.active),late=cpuFixture?.late??(ids[1]==="naruto"?137:ids[1]==="sasuke"?175:173);
       if(b.p1.active!=="move")await p.clock.runFor(33);
       else if((leafDual||leeIchigo||["kakashi","killerbee","ichigo_zero"].includes(fieldPlayer))&&!playerHit&&Math.abs(delta)<=53)await pulse("KeyJ",175);
       else if((fieldPlayer||openChad||openRenji||openPlayerSasuke)&&!b.cpu.bodyPushCount)await pulse(delta>0?"KeyD":"KeyA",Math.min(180,Math.max(50,(Math.abs(delta)-12)*3)));
       else if(cpuFixture?.id==="uryuu"&&!cpuHit&&Math.abs(delta)<100)await pulse(delta>0?"KeyA":"KeyD",150);
       else if(cpuFixture?.id==="uryuu"&&!cpuHit&&Math.abs(delta)>130)await pulse(delta>0?"KeyD":"KeyA",100);
       else if(cpuFixture?.id==="uryuu"&&!cpuHit)await p.clock.runFor(80);
       else if(fieldPlayer&&!playerHit&&Math.abs(delta)>34)await pulse(delta>0?"KeyD":"KeyA",Math.min(125,Math.max(45,(Math.abs(delta)-25)*2.5)));
       else if(fieldPlayer&&!playerHit&&(!enemyAttack||b.p2.frame>=135))await pulse("KeyJ",165);
       else if(playerRukia&&!playerHit&&Math.abs(delta)>(shikaiPlayer?55:34))await pulse(delta>0?"KeyD":"KeyA",Math.min(125,Math.max(45,(Math.abs(delta)-(shikaiPlayer?40:25))*2.5)));
       else if(playerRukia&&!playerHit)await pulse("KeyJ",170);
       else if(reverseBase&&!playerHit&&Math.abs(delta)>48)await pulse(delta>0?"KeyD":"KeyA",Math.min(150,Math.max(33,(Math.abs(delta)-35)*2)));
       else if(cpuFixture?.id==="ichigo"&&!playerHit&&Math.abs(delta)>74)await pulse(delta>0?"KeyD":"KeyA",Math.min(90,Math.max(33,(Math.abs(delta)-69)*2)));
       else if((narutoMirror||cpuFixture?.id==="ichigo")&&!playerHit)await pulse("KeyJ",160);
       else if(Math.abs(delta)>60)await pulse(delta>0?"KeyD":"KeyA",Math.min(180,Math.max(50,(Math.abs(delta)-46)*3)));
       // Let the real CPU land first, then choose its late recovery. Avoid
       // synchronized ordinary trades (not admitted by this narrow lane).
       else if((cpuFixture?.id==="uryuu"&&cpuHit&&!playerHit||cpuFixture?.earlyStrike&&!playerHit)&&(!enemyAttack||b.p2.frame>=late||cpuFixture?.id==="uryuu"))await pulse("KeyJ",180);
       else if(!cpuHit||playerHit||enemyAttack&&b.p2.frame<late)await p.clock.runFor(33);
       else await pulse("KeyJ",190);
       b=await readFight();for(const row of b.rows)if(!hits.some(c=>c.tick===row.tick&&c.contact.attacker===row.contact.attacker))hits.push(row);
       if(cpuFixture?.id==="uryuu"){uryuuOwned ||= Boolean(b.uryuuArrow?.arrows?.length); uryuuFar ||= hits.some(r=>r.contact.attacker==="p2"&&r.contact.detachedArrow&&r.contact.hitType===4&&r.contact.sourceDistance>70);}
       if(narutoMirror&&b.mirrorHitFx?.source===662)mirrorFxSeen=true;
       if(cpuFixture?.id==="ichigo"&&b.mirrorHitFx?.source===519){mirrorFxSeen=true;cpuType1Paint=await p.evaluate(()=>window.teamSelectionMedia.type1Fx);}
       else if(cpuFixture?.hitType===1&&!hits.some(r=>r.contact.attacker==="p1"))cpuType1Paint=await p.evaluate(()=>window.teamSelectionMedia.type1Fx);
       if(i%20===0)console.error("Mode12 admitted first pair",ids,b.clock.displayTime,b.p1.hp,b.p2.hp,b.p1.frame,b.p2.frame,b.cpu.bodyPushCount??null,...(reverseBase||fieldPlayer?[b.p1.x,b.p2.x,b.p1.facing,b.p2.facing]:[]));
     }
     if(playerFixture&&!hits.some(r=>r.contact.attacker==="p1"))console.error("Player source-window placements",await p.evaluate(frames=>window.bvnStockTeamBattleEvidence.rows.filter(r=>r.p1&&frames.includes(r.p1.frame)).slice(-20).map(r=>[r.p1.frame,r.p1.x,r.p2.frame,r.p2.x]),playerFixture.hitFrames));
     assert(b.phase==="active"&&b.clock.displayTime<30);
     assert(hits.some(r=>r.contact.attacker==="p1"&&(fieldPlayer?playerFixture.hitFrames:playerRukia?(shikaiPlayer?[155,156]:[151,152,153]):reverseBase?[132,133]:openPlayerSasuke?[167,168,169]:openRenji?[135,136]:openChad?[165,166]:[131,132]).includes(r.contact.sourceFrame)&&r.contact.hpBefore-r.contact.hpAfter===(fieldPlayer?playerFixture.damage:playerRukia?30:reverseBase||openChad||openRenji||openPlayerSasuke?20:40)));
     assert(hits.some(r=>r.contact.attacker==="p2"&&(cpuFixture?.hitFrames??(openIchigoChad?[165,166]:openSasuke?[167,168,169]:[132,133])).includes(r.contact.sourceFrame)&&r.contact.hpBefore-r.contact.hpAfter===(cpuFixture?.damage??20)));
     assert(b.cpuSamples.some(s=>s.id===ids[1]&&s.sourceLevel===6&&s.draws.length>=12));
     if(fieldPlayer||openChad||openRenji||openPlayerSasuke)assert(b.cpu.bodyPushCount>0&&b.cpu.lastBodyPush.actors.join()===ids.join());
     const audio=await p.evaluate(()=>window.teamSelectionMedia.samples);
     if(openSasuke||openPlayerSasuke)assert([11520,8064].every(n=>audio.includes(n)));
     if(openPlayerSasuke){assert(audio.includes(23040));assert(hits.some(r=>r.contact.attacker==="p1"&&r.contact.hitType===2&&Math.abs(r.contact.hurtVelocity.x)===4));}
     if(openChad)assert([23040,8064,13824].every(n=>audio.includes(n)));
     if(openIchigoChad)assert([23040,8064].every(n=>audio.includes(n)));
     if(openRenji)assert([8064,18432].every(n=>audio.includes(n)));
     if(playerFixture){
       assert(playerFixture.samples.every(n=>audio.includes(n)));
       if(leafDual)assert(hits.some(r=>r.contact.attacker==="p2"&&r.contact.hitType===2&&Math.abs(r.contact.hurtVelocity.x)===4));
       for(const seat of ["p1","p2"]){
         const spent=hits.filter(r=>r.contact.target===seat).reduce((sum,r)=>sum+r.contact.hpBefore-r.contact.hpAfter,0);
         const qi=hits.reduce((sum,r)=>sum+(r.contact.hpBefore-r.contact.hpAfter)*(r.contact.attacker===seat ? 0.17 : 0.08),0);
         assert.equal(b[seat].hp,500-spent);assert(Math.abs(b[seat].qi-qi)<1e-7);
       }
       const steps=b.events.filter(e=>e.type==="team-player-footstep");
       assert(steps.length>0&&steps.every(e=>e.id===fieldPlayer&&e.seat===1&&({kakashi:[12,21],temari:[14,20],killerbee:[13],ichigo_zero:[12,20]}[fieldPlayer]??[12,18]).includes(e.sourceFrame)&&[13824,16128].includes(e.samples)&&audio.includes(e.samples)));
       if(fieldPlayer==="ichigo_zero"){
         assert(await p.evaluate(()=>window.teamSelectionMedia.type1Fx)>0);
         assert([15868,11635].every(n=>audio.includes(n)),"original Zero hurt voices must both play");
       }
       if(playerFixture.adjacent)assert.equal(audio[audio.indexOf(playerFixture.adjacent[0])+1],playerFixture.adjacent[1]);
       assert(hits.some(r=>r.contact.attacker==="p1"&&r.contact.hitType===playerFixture.hitType&&Math.abs(r.contact.hurtVelocity.x)===playerFixture.hitx));
       assert.deepEqual([b.p1.teamActorKey,b.p2.teamActorKey],["p1_"+fieldPlayer,leafDual?"p2_sasuke":leeIchigo?"p2_ichigo":"p2_naruto"]);
     }
     if(playerRukia){
       const m=await p.evaluate(()=>window.teamSelectionMedia);
       assert(m.rukiaDraw>=(shikaiPlayer?77:61)&&m.samples.includes(8064)&&m.samples.includes(16128));assert.deepEqual(m.rukiaVoices,shikaiPlayer?[[107893,32192/44100,(129271-32192)/44100],[13205,0,null]]:[]);
       assert(hits.some(r=>r.contact.attacker==="p1"&&r.contact.hitType===(shikaiPlayer?1:2)&&Math.abs(r.contact.hurtVelocity.x)===3));
       assert.equal(b.p1.teamActorKey,"p1_"+firstPlayer);assert.equal(b.p2.teamActorKey,"p2_naruto");
     }
     if(narutoMirror){
       assert.deepEqual([b.p1.teamActorKey,b.p2.teamActorKey],["p1_naruto","p2_naruto"]);
       assert(mirrorFxSeen&&audio.includes(16128)&&hits.every(r=>r.contact.hitType===2&&r.contact.hpBefore-r.contact.hpAfter===20));
       for(const seat of ["p1","p2"])assert(Math.abs(b[seat].qi-hits.reduce((v,r)=>v+(r.contact.attacker===seat?3.4:1.6),0))<1e-7);
     }
     if(cpuFixture){
       assert(b.cpu.contacts>=1&&cpuFixture.samples.every(n=>audio.includes(n)));
       if(["rukia","rukia_shijie"].includes(cpuFixture.id)){
         const media=await p.evaluate(()=>window.teamSelectionMedia),sh=cpuFixture.id==="rukia_shijie";
         assert(media.rukiaDraw>=(sh?77:61));assert.deepEqual(media.rukiaVoices,sh?[[107893,32192/44100,(129271-32192)/44100],[13205,0,null]]:[]);
       }
       if(reverseBase){assert(hits.some(r=>r.contact.attacker==="p1"&&r.contact.hitType===2&&Math.abs(r.contact.hurtVelocity.x)===2));assert(audio.includes(16128));}
       if(cpuFixture.hitType===1)assert(cpuType1Paint>0);
       assert(hits.some(r=>r.contact.attacker==="p2"&&r.contact.hitType===cpuFixture.hitType&&Math.abs(r.contact.hurtVelocity.x)===cpuFixture.hitx));
       if(cpuFixture.id==="ichigo"){assert(mirrorFxSeen);assert.deepEqual([b.p1.teamActorKey,b.p2.teamActorKey],[reverseBase?"p1_naruto":leeIchigo?"p1_lee":"p1_ichigo","p2_ichigo"]);assert(b.p1.hp<500&&b.p2.hp<500);assert(Math.abs(b.p2.qi-hits.reduce((qi,r)=>qi+(r.contact.attacker==="p2"?6.8:reverseBase||leeIchigo?1.6:3.2),0))<1e-8);}
       if(cpuFixture.id==="uryuu"){const m=await p.evaluate(()=>window.teamSelectionMedia);assert(uryuuOwned&&uryuuFar&&m.arrowPaint>0&&m.arrowImpact>0&&hits.some(r=>r.contact.detachedArrow));}
       if(cpuFixture.adjacent){const [a,c]=cpuFixture.adjacent;assert.equal(audio[audio.indexOf(a)+1],c);}
       if(cpuFixture.id==="kakashi_sw"){const cues=b.events.filter(e=>e.type==="team-candidate-source-sound");assert(cues.some(e=>e.sourceFrame===145&&e.samples===10944)&&cues.some(e=>e.sourceFrame===149&&e.samples===8064));}
     }
     if(process.env.BVN_TEAM_FIRST_PAIR_CAPTURE)await p.locator("#duel").screenshot({path:process.env.BVN_TEAM_FIRST_PAIR_CAPTURE});
     const remote=renjiRemoteDirect?await playFinalRenjiDownU({p,readFight,pulse}):null;
     const evidence={...(remote?{remote}:{}),opening:opens,actors:ids,...(playerFixture?{footsteps:b.events.filter(e=>e.type==="team-player-footstep").map(e=>[e.sourceFrame,e.samples]),targetFrames:hits.map(r=>[r.contact.attacker,r.contact.sourceFrame,r.contact.targetFrame]),trades:hits.filter((r,i)=>i&&hits[i-1].tick===r.tick).length}:{}),...(cpuFixture?.hitType===1?{cpuType1Paint}:{}),...(cpuFixture?.id==="ichigo"?{mirrorFxSeen}:{}),...(cpuFixture?.id==="uryuu"?{uryuuFar,uryuuOwned,arrowMedia:await p.evaluate(()=>{const m=window.teamSelectionMedia;return {arrowPaint:m.arrowPaint,arrowImpact:m.arrowImpact};})}:{}),...(cpuFixture?.id==="kakashi_sw"?{sourceCues:b.events.filter(e=>e.type==="team-candidate-source-sound")}:{}),contacts:hits.map(r=>[r.contact.attacker,r.contact.sourceFrame,r.contact.hpBefore,r.contact.hpAfter]),clock:b.clock,painted:b.painted,cpu:b.cpu,p1:b.p1,p2:b.p2,sourceAudio:audio.filter(n=>[23040,11520,8064,13824,18432,16128,2048,3304,5088,2778,29191,10944,9868,7423,15868,11635].includes(n))};
     await p.keyboard.press("Escape");await wait(w=>w.t?.generation>generation&&w.t.titleInput,"return title");
     evidence.disposed=(await readFight()).events.some(e=>e.type==="team-resource-release"&&e.hadOwnership&&e.mediaReleased);assert(evidence.disposed);
     assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify(evidence));
   }else if(konMode){
     assert.equal(b.kon.fzqi,100);assert.equal(b.p1.fzqi,100);assert.equal(b.hud.assist.id,"kon");assert.equal(b.hud.assist.fzqi,100);
     const allContacts=[];
     const collect=b=>{for(const row of b.rows)if(!allContacts.some(c=>c.tick===row.tick&&c.contact.attacker===row.contact.attacker))allContacts.push(row);};
     for(let i=0;i<50&&!b.kon?.visible;i++){
       const d=b.p2.x-b.p1.x;
       if(Math.abs(d)>48)await pulse(d>0?"KeyD":"KeyA",Math.min(220,Math.max(50,(Math.abs(d)-40)*3)));
       else if(b.p1.active==="move")await pulse("KeyO",100);
       else await p.clock.runFor(100);
       b=await readFight();collect(b);
       if(i%10===0)console.error("Mode12 Kon approach",b.p1.x,b.p2.x,b.p1.active,b.kon?.fzqi,b.kon?.frame);
     }
     b=await fightWait(b=>b?.kon?.visible,"original team Kon summon");
     const summon=b.events.find(e=>e.type==="team-kon-source"&&e.sourceType==="kon-summon");
     assert(summon&&summon.ownerKey==="p1_ichigo"&&summon.fzqiBefore===100&&summon.fzqiAfter===0);
     assert(b.p1.fzqi<10&&b.kon.fzqi===b.p1.fzqi&&b.kon.sourceAlive===false);
     b=await fightWait(b=>b?.kon?.black&&b?.mapVisible===false,"original Kon F15 cinematic");collect(b);
     const frozen=b.clock.displayTime;assert(b.hud.assist.fzqi<10&&!b.hud.assist.readyVisible);
     if(process.env.BVN_TEAM_KON_CAPTURE)await p.locator("#duel").screenshot({path:process.env.BVN_TEAM_KON_CAPTURE});
     b=await fightWait(b=>b?.events.some(e=>e.type==="team-kon-source"&&e.sourceType==="kon-scene-restore"),"original Kon F30 restore");collect(b);
     assert.equal(b.clock.displayTime,frozen);assert.equal(b.mapVisible,true);
     for(let i=0;i<100&&b.kon?.visible;i++){await p.clock.runFor(80);b=await readFight();collect(b);}
     b=await fightWait(b=>b?.events.some(e=>e.type==="team-kon-source"&&e.sourceType==="kon-remove"),"original Kon F101 removal");collect(b);
     const source=b.events.filter(e=>e.type==="team-kon-source");assert(source.some(e=>e.sourceType==="kon-cinematic-start"&&e.frame===15));
     assert(source.some(e=>e.sourceType==="kon-scene-restore"&&e.frame===30));assert(source.some(e=>e.sourceType==="kon-owner-power"&&e.frame===69));
     assert(source.some(e=>e.sourceType==="kon-remove"&&e.frame===101));assert(b.konPainted>0&&!b.kon.visible&&b.kon.buff?.attackRate===1.3&&!b.kon.buff.finished);
     assert(allContacts.some(r=>r.contact.attacker==="kon"&&r.contact.hpBefore-r.contact.hpAfter===10&&[37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64].includes(r.contact.sourceFrame)),"no actual Kon ordinary contact");
     console.error("Mode12 Kon buff",JSON.stringify({p1:b.p1,p2:b.p2,buff:b.kon.buff,contacts:allContacts.map(r=>[r.contact.attacker,r.contact.sourceFrame,r.contact.hpBefore,r.contact.hpAfter])}));
     for(let i=0;i<45&&!allContacts.some(r=>r.contact.ownerAttackRate===1.3);i++){
       const d=b.p2.x-b.p1.x;
       if(Math.abs(d)>65)await pulse(d>0?"KeyD":"KeyA",Math.min(220,Math.max(50,(Math.abs(d)-50)*3)));
       else await pulse("KeyJ",230);
       b=await readFight();collect(b);if(i%4===0)console.error("Mode12 Kon boosted attempt",i,JSON.stringify({p1:b.p1,p2:b.p2,buff:b.kon?.buff,contacts:allContacts.map(r=>[r.contact.attacker,r.contact.sourceFrame,r.contact.hpBefore,r.contact.hpAfter,r.contact.ownerAttackRate??null])}));if(b.kon?.buff?.finished)break;
     }
     assert(allContacts.some(r=>r.contact.ownerAttackRate===1.3&&[52,65].includes(r.contact.rawDamage)&&r.contact.hpBefore-r.contact.hpAfter===r.contact.rawDamage),"no actual original boosted J: "+JSON.stringify(allContacts.map(r=>[r.contact.attacker,r.contact.sourceFrame,r.contact.rawDamage,r.contact.ownerAttackRate??null])));
     b=await fightWait(b=>b?.kon?.buff?.finished===true,"original Kon buff expiry",900);collect(b);
     assert.equal(b.kon.buff.remaining,0);assert.equal(b.kon.buff.attackRate,1);
     const expiryMark=Math.max(0,...allContacts.map(r=>r.tick));
     for(let i=0;i<50&&!allContacts.some(r=>r.tick>expiryMark&&r.contact.attacker==="p1"&&r.contact.rawDamage===40);i++){
       const d=b.p2.x-b.p1.x;
       if(Math.abs(d)>65)await pulse(d>0?"KeyD":"KeyA",Math.min(200,Math.max(50,(Math.abs(d)-50)*3)));
       else await pulse("KeyJ",230);
       b=await readFight();collect(b);
     }
     assert(allContacts.some(r=>r.tick>expiryMark&&r.contact.attacker==="p1"&&r.contact.rawDamage===40&&r.contact.ownerAttackRate===undefined&&r.contact.hpBefore-r.contact.hpAfter===40),"actual buff-expired ordinary J1 missing");
     const audio=await p.evaluate(()=>window.teamSelectionMedia.samples);
     assert([4130,35210,17952,13248].every(n=>audio.includes(n)));assert(audio.filter(n=>n===17952).length>=2);
     const black=source.find(e=>e.sourceType==="kon-cinematic-start"),restore=source.find(e=>e.sourceType==="kon-scene-restore");
     assert(restore.worldTick-black.worldTick<=1&&restore.clock===black.clock);
     assert(source.some(e=>e.sourceType==="kon-source-sound"&&e.frame===37)&&source.some(e=>e.sourceType==="kon-source-sound"&&e.frame===62));
     const evidence={konPainted:b.konPainted,kon:b.kon,source,contacts:allContacts.map(r=>({attacker:r.contact.attacker,frame:r.contact.sourceFrame,before:r.contact.hpBefore,after:r.contact.hpAfter,power:r.contact.ownerAttackRate??null})),clock:b.clock,audio};
     await p.keyboard.press("Escape");await wait(w=>w.t?.generation>generation&&w.t.titleInput,"return title");
     evidence.disposed=(await readFight()).events.some(e=>e.type==="team-resource-release"&&e.hadOwnership&&e.mediaReleased);assert(evidence.disposed);
     assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify(evidence));
   }else if(drawMode){
     const contacts=[],initialSelect=(await read()).s.generation;
     for(let i=0;i<125&&b.phase==="active";i++){
       const delta=b.p2.x-b.p1.x;
       if(b.p1.hp!==b.p2.hp)throw Error("Evade route lost equal HP before DRAW: "+JSON.stringify({b:b.p1.hp,c:b.p2.hp}));
       if(Math.abs(delta)<140){
         const againstWall=delta>0?b.p1.x<170:b.p1.x>830;
         if(againstWall){const key=delta>0?"KeyD":"KeyA";await p.keyboard.down(key);await p.keyboard.down("KeyK");await p.clock.runFor(520);await p.keyboard.up("KeyK");await p.keyboard.up(key);await p.clock.runFor(25);}
         else await pulse(delta>0?"KeyA":"KeyD",350);
       }else await p.clock.runFor(550);
       b=await readFight();for(const row of b.rows)if(!contacts.some(c=>c.tick===row.tick&&c.contact.attacker===row.contact.attacker))contacts.push(row);
       if(i%15===0)console.error("Mode12 real DRAW",b.clock.displayTime,b.p1.hp,b.p2.hp,b.p1.x,b.p2.x,b.phase);
     }
     b=await fightWait(b=>b?.events.some(e=>e.type==="team-round-outcome"),"real equal HP TIME OVER draw");
     const outcome=b.events.find(e=>e.type==="team-round-outcome");
     assert(outcome?.sourceOwned&&outcome.cause==="time-over"&&outcome.winner===null&&outcome.raw.gameTime===0);
     assert.equal(outcome.raw.frames[0].hp,outcome.raw.frames[1].hp);
     b=await fightWait(b=>b?.phase==="active"&&b.round===2,"actual two-sided source intro and battle");
     assert.deepEqual([b.p1.id,b.p2.id],["chad","sasuke"]);assert.equal(b.p1.hp,500);assert.equal(b.p2.hp,500);assert.equal(b.p1.qi,0);assert.equal(b.p2.qi,0);
     assert.deepEqual(b.swap.retiredKeys,["p1_ichigo","p2_naruto"]);assert.deepEqual(b.swap.activeKeys,["p1_chad","p2_sasuke"]);
     assert.equal(b.swap.healing,null);assert(b.swap.actualSwap);assert.equal(b.swap.swaps.length,2);assert(b.swap.swaps.every(s=>s.inheritedQi===null));
     assert.deepEqual(b.roster.wins,[0,0]);assert.equal(b.clock.displayTime,30);assert(b.hud.gauges.verified);
     assert(b.events.some(e=>e.type==="team-swap"&&e.owned));assert(b.events.some(e=>e.type==="team-draw-card-start"&&e.frame===267));
     assert(b.events.some(e=>e.type==="team-draw-card-complete"&&e.frame===309));assert(b.events.some(e=>e.type==="team-draw-next-intro"&&e.incomingTransition===false));
     const intros=b.events.filter(e=>e.type==="team-intro-idle");
     assert.deepEqual(intros.map(e=>[e.seat,e.id,e.sourceFrame]),[[1,"ichigo",922],[2,"naruto",1179],[1,"chad",968],[2,"sasuke",950]]);
     assert(!b.events.some(e=>e.type==="team-winner-pose"));
     assert(b.events.some(e=>e.type==="team-bgm-request"&&e.seat===2&&e.id==="sasuke"));
     const media=await p.evaluate(()=>window.teamSelectionMedia.samples);assert(media.filter(x=>x===12960).length>=2);assert(media.includes(23040));
     assert.equal((await read()).s.generation,initialSelect);
     if(process.env.BVN_TEAM_DRAW_CAPTURE)await p.locator("#duel").screenshot({path:process.env.BVN_TEAM_DRAW_CAPTURE});
     const evidence={outcome,swap:b.swap,roster:b.roster,p1:b.p1,p2:b.p2,clock:b.clock,painted:b.painted,contacts,draw:b.events.filter(e=>e.type.startsWith("team-draw")),intros,bgm:b.bgm,audio:media.filter(n=>[12960,23040].includes(n))};
     if(dualCombat){
       const hits=[];
       for(let i=0;i<100&&b.phase==="active";i++){
         const delta=b.p2.x-b.p1.x,playerHit=hits.some(r=>r.contact.attacker==="p1"),cpuHit=hits.some(r=>r.contact.attacker==="p2");
         if(playerHit&&cpuHit&&b.cpu.bodyPushCount>0)break;
         if(!b.cpu.bodyPushCount&&b.p1.active==="move")await pulse(delta>0?"KeyD":"KeyA",Math.min(200,Math.max(50,(Math.abs(delta)-12)*3)));
         else if(Math.abs(delta)>65)await pulse(delta>0?"KeyD":"KeyA",Math.min(250,Math.max(80,(Math.abs(delta)-50)*3)));
         else if(!playerHit)await pulse("KeyJ",220);
         else await p.clock.runFor(220);
         b=await readFight();for(const row of b.rows)if(row.round===2&&!hits.some(r=>r.tick===row.tick&&r.contact.attacker===row.contact.attacker))hits.push(row);
         if(i%10===0)console.error("Mode12 dual candidate",b.clock.displayTime,b.p1.hp,b.p2.hp,b.p1.frame,b.p2.frame,b.cpu.bodyPushCount);
       }
       if(playerFixture&&!hits.some(r=>r.contact.attacker==="p1"))console.error("Player source-window placements",await p.evaluate(frames=>window.bvnStockTeamBattleEvidence.rows.filter(r=>r.p1&&frames.includes(r.p1.frame)).slice(-20).map(r=>[r.p1.frame,r.p1.x,r.p2.frame,r.p2.x]),playerFixture.hitFrames));
     assert(b.phase==="active"&&b.clock.displayTime<30);
       assert(hits.some(r=>r.contact.attacker==="p1"&&[165,166].includes(r.contact.sourceFrame)&&r.contact.hitVO.hitx===2&&r.contact.hpBefore-r.contact.hpAfter===20));
       assert(hits.some(r=>r.contact.attacker==="p2"&&[167,168,169].includes(r.contact.sourceFrame)&&r.contact.hitVO.hitx===4&&r.contact.hpBefore-r.contact.hpAfter===20));
       assert(b.cpu.bodyPushCount>0&&b.cpu.lastBodyPush.actors.join()==="chad,sasuke"&&Math.abs(b.cpu.lastBodyPush.dxA)+Math.abs(b.cpu.lastBodyPush.dxB)>0);
       assert(b.cpuSamples.some(s=>s.id==="sasuke"&&s.sourceLevel===6&&s.draws.length>=12));
       const frames=await p.evaluate(()=>window.bvnStockTeamBattleEvidence.rows.filter(r=>r.p1?.id==="chad"&&r.p2?.id==="sasuke").map(r=>[r.p1.frame,r.p2.frame]));
       assert(frames.some(r=>r[0]>=859&&r[0]<=866));assert(frames.some(r=>r[1]>=798&&r[1]<=805));
       const sounds=await p.evaluate(()=>window.teamSelectionMedia.samples);assert([11520,8064,13824].every(n=>sounds.includes(n)));
       evidence.dualCombat={contacts:hits.map(r=>[r.contact.attacker,r.contact.sourceFrame,r.contact.hpBefore,r.contact.hpAfter]),p1:b.p1,p2:b.p2,clock:b.clock,cpu:b.cpu,frames:frames.filter((r,i,a)=>!i||r.join()!==a[i-1].join()),audio:sounds.filter(n=>[8064,11520,13824].includes(n))};
     }
     await p.keyboard.press("Escape");await wait(w=>w.t?.generation>generation&&w.t.titleInput,"return title");
     assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify(evidence));
   }else if(playerLoss){
     const contacts=[];
     for(let i=0;i<130&&b.phase==="active";i++){
       const delta=b.p2.x-b.p1.x;
       if(b.p1.hp===b.p2.hp&&Math.abs(delta)>65)await pulse(delta>0?"KeyD":"KeyA",Math.min(250,Math.max(80,(Math.abs(delta)-50)*3)));
       else if(b.p1.hp<b.p2.hp&&Math.abs(delta)<130)await pulse(delta>0?"KeyA":"KeyD",350);
       else await p.clock.runFor(550);
       b=await readFight();for(const row of b.rows)if(row.round===1&&!contacts.some(c=>c.tick===row.tick&&c.contact.attacker===row.contact.attacker))contacts.push(row);
       if(i%15===0)console.error("Mode12 player loss",b.clock.displayTime,b.p1.hp,b.p2.hp,b.phase);
     }
     assert(contacts.some(r=>r.contact.attacker==="p2"&&r.contact.hpAfter<r.contact.hpBefore),"actual CPU damage missing");
     b=await fightWait(b=>b?.events.some(e=>e.type==="team-round-outcome"),"original player defeat");
     const outcome=b.events.find(e=>e.type==="team-round-outcome");assert(outcome.sourceOwned);assert.equal(outcome.winner,2);
     b=await fightWait(b=>b?.round===2&&b?.phase==="active","actual replaced player intro boundary");
     assert.equal(b.round,2);assert.deepEqual([b.p1.id,b.p2.id],["chad","naruto"]);
     assert.deepEqual(b.swap.activeKeys,["p1_chad","p2_naruto"]);assert.deepEqual(b.swap.retiredKeys,["p1_ichigo"]);
     assert(b.swap.retainedIdentity&&b.swap.actualSwap&&b.events.some(e=>e.type==="team-swap"&&e.owned));
     assert.equal(b.p1.hp,500);assert.equal(b.p1.qi,Math.min(300,Math.trunc(outcome.raw.frames[0].qi)+100));assert.equal(b.p2.hp,b.swap.healing.nextClampedHP);
     assert.equal(b.p2.qi,outcome.raw.frames[1].qi);assert.equal(b.clock.displayTime,30);
     assert(b.events.some(e=>e.type==="team-intro-idle"&&e.seat===1&&e.id==="chad"&&e.drained));
     assert.equal(b.events.filter(e=>e.type==="actor-intro"&&e.seat===2).length,1);
     assert(b.events.some(e=>e.type==="team-bgm-request"&&e.seat===1&&e.id==="chad"));
     assert.equal(b.hud.p1Hp,500);assert(b.painted>0);
     assert((await p.evaluate(()=>window.teamSelectionMedia.samples)).includes(23040),"actual Chad opening PCM missing");
     const evidence={outcome,swap:b.swap,p1:b.p1,p2:b.p2,clock:b.clock,painted:b.painted,contacts:contacts.map(r=>[r.contact.attacker,r.contact.sourceFrame,r.contact.hpBefore,r.contact.hpAfter]),bgm:b.bgm,intro:b.events.filter(e=>e.type==="team-intro-idle")};
     if(playerSeries){
       const series=[{outcome,swap:b.swap,contacts:evidence.contacts}];
       const initialSelect=(await read()).s.generation;
       for(let round=2;round<=3;round++){
         const player=round===2?"chad":"renji",hits=[];
         b=await fightWait(b=>b?.round===round&&b.phase==="active","real player round "+round);
         assert.equal(b.p1.id,player);assert.equal(b.p2.id,"naruto");assert.equal(b.p1.hp,500);assert.equal(b.clock.displayTime,30);
         assert(b.p1.qi>=100);
         const gauge=b.hud.gauges;assert(gauge?.verified&&gauge.actorKeys[0]==="p1_"+player);
         assert.equal(Math.trunc(gauge.seats[0].qi/100)+1,round);
         assert.equal(gauge.seats[0].qiCaptionFrame,round);assert.equal(gauge.seats[0].energy,100);
         assert(gauge.draws.some(d=>d.seat===1&&d.id==="qi-label-"+round));
         assert(gauge.draws.some(d=>d.seat===1&&d.id==="qi-segment-"+(round===2?2:3)));
         assert(gauge.draws.some(d=>d.seat===1&&d.id==="energy-caption-1")&&gauge.draws.some(d=>d.seat===2&&d.id==="energy-caption-2"&&d.scaleX===1));
         if(round===3&&process.env.BVN_TEAM_GAUGE_CAPTURE)await p.locator("#duel").screenshot({path:process.env.BVN_TEAM_GAUGE_CAPTURE});
         series.at(-1).nextGauge=gauge;
         for(let i=0;i<145&&b.phase==="active";i++){
           const delta=b.p2.x-b.p1.x,playerHit=hits.some(r=>r.contact.attacker==="p1");
           if(playerLastKo&&round===3||playerSecondKo&&round===2){
             if(Math.abs(delta)>65)await pulse(delta>0?"KeyD":"KeyA",Math.min(250,Math.max(80,(Math.abs(delta)-50)*3)));
             else await p.clock.runFor(550);
           }else if(round===3&&!playerSecondKo&&!playerHit){
             if(Math.abs(delta)>65)await pulse(delta>0?"KeyD":"KeyA",Math.min(250,Math.max(80,(Math.abs(delta)-50)*3)));
             else await pulse("KeyJ",230);
           }else if(b.p1.hp>=b.p2.hp&&Math.abs(delta)>65)await pulse(delta>0?"KeyD":"KeyA",Math.min(250,Math.max(80,(Math.abs(delta)-50)*3)));
           else if(b.p1.hp<b.p2.hp&&Math.abs(delta)<130)await pulse(delta>0?"KeyA":"KeyD",350);
           else await p.clock.runFor(550);
           b=await readFight();for(const row of b.rows)if(row.round===round&&!hits.some(c=>c.tick===row.tick&&c.contact.attacker===row.contact.attacker))hits.push(row);
           if(i%15===0)console.error("Mode12 player series",round,b.clock.displayTime,b.p1.hp,b.p2.hp,b.phase);
         }
         assert(hits.some(r=>r.contact.attacker==="p2"&&[132,133].includes(r.contact.sourceFrame)&&r.contact.hpBefore-r.contact.hpAfter===20));
         if(round===3&&!playerLastKo&&!playerSecondKo)assert(hits.some(r=>r.contact.attacker==="p1"&&[135,136].includes(r.contact.sourceFrame)&&r.contact.hpBefore-r.contact.hpAfter===20));
         b=await fightWait(b=>b?.events.some(e=>e.type==="team-round-outcome"&&e.raw.frames[0].id===player),"real player timeout "+round);
         const e=b.events.find(e=>e.type==="team-round-outcome"&&e.raw.frames[0].id===player);
         assert(e.sourceOwned&&e.winner===2&&e.raw.frames[0].hp<e.raw.frames[1].hp);
         if(playerLastKo&&round===3||playerSecondKo&&round===2){assert.equal(e.cause,"ko");assert.equal(e.raw.frames[0].hp,0);assert(e.raw.gameTime>0);}else{assert.equal(e.cause,"time-over");assert.equal(e.raw.gameTime,0);}
         series.push({outcome:e,contacts:hits.map(r=>[r.contact.attacker,r.contact.sourceFrame,r.contact.hpBefore,r.contact.hpAfter])});
         if(round===2){
           b=await fightWait(b=>b?.round===3&&b.phase==="active","actual third player swap and intro");
           assert(b.swap.actualSwap&&b.swap.retainedIdentity);assert.equal(b.p1.id,"renji");
           assert.equal(b.p1.qi,Math.min(300,Math.trunc(e.raw.frames[0].qi)+100));assert.equal(b.p2.qi,e.raw.frames[1].qi);
           assert.equal(b.p2.hp,b.swap.healing.nextClampedHP);assert.deepEqual(b.swap.retiredKeys,["p1_ichigo","p1_chad"]);
           assert(b.events.some(e=>e.type==="team-intro-idle"&&e.seat===1&&e.id==="renji"&&e.sourceFrame===1186));
           series.at(-1).swap=b.swap;
         }
       }
       const end=await fightWait(b=>b?.phase==="return-select"&&b.seriesExit,"actual player team defeat");
       const exit=end.events.find(e=>e.type==="team-series-exit");
       assert(exit?.owned&&exit.winnerTeam===2);assert.deepEqual(exit.wins,[0,3]);assert.equal(exit.round,4);
       assert.deepEqual(exit.retiredKeys,["p1_ichigo","p1_chad"]);
       w=await wait(w=>w.s?.generation>initialSelect&&w.s.mode===12&&w.s.stage==="fighter"&&w.s.inputReady,"direct normal selector");
       assert.equal(w.t.generation,generation);assert.deepEqual(w.s.seats.map(x=>x.teamPicks),[[],[]]);
       assert(end.events.some(e=>e.type==="team-selector-return"&&e.returned&&e.oldMediaReleased));
       await tap(40,125);await wait(w=>w.s?.generation>initialSelect&&w.s.seats[0].teamPicks.length===1,"actual next selector");
       const samples=await p.evaluate(()=>window.teamSelectionMedia.samples);assert(samples.includes(8064)&&samples.includes(18432));
       if(playerLastKo||playerSecondKo){
         const [id,hurt,bounce,down,voice]=playerLastKo?["renji",1035,1063,1072,18432]:["chad",859,887,896,13824];
         const death=end.events.filter(e=>e.type==="team-death-source"&&e.id===id);
         assert(death.some(e=>e.phase==="beaten"&&e.actorFrame===hurt));assert(death.some(e=>e.phase==="bounce"&&e.actorFrame===bounce));
         assert(death.some(e=>e.phase==="dead"&&e.actorFrame===down&&e.actionState===30));
         assert([57152,19264,15296,voice].every(n=>samples.includes(n)));evidence.death=death.map(e=>[e.phase,e.actorFrame,e.actionState]).filter((x,i,a)=>!i||x.join()!==a[i-1].join());
       }
       Object.assign(evidence,{series,exit,painted:end.painted,returned:true,selectorGeneration:w.s.generation,audio:samples.filter(n=>[8064,13824,18432,23040,12960,57152,19264,15296].includes(n)),intro:end.events.filter(e=>e.type==="team-intro-idle")});
     }else if(playerCombat){
       const combat=[],actorFrames=[],started=b.clock.displayTime;
       let paint=b.painted;
       for(let i=0;i<80&&b.phase==="active";i++){
         const delta=b.p2.x-b.p1.x,playerHit=combat.some(r=>r.contact.attacker==="p1"),cpuHit=combat.some(r=>r.contact.attacker==="p2");
         if(!b.cpu.bodyPushCount&&b.p1.active==="move")await pulse(delta>0?"KeyD":"KeyA",Math.min(200,Math.max(50,(Math.abs(delta)-12)*3)));
         else if(Math.abs(delta)>65)await pulse(delta>0?"KeyD":"KeyA",Math.min(250,Math.max(80,(Math.abs(delta)-50)*3)));
         else if(!playerHit)await pulse("KeyJ",230);
         else await p.clock.runFor(300);
         b=await readFight();for(const row of b.rows)if(row.round===2&&!combat.some(c=>c.tick===row.tick&&c.contact.attacker===row.contact.attacker))combat.push(row);
         const frameBatch=await p.evaluate(()=>window.bvnStockTeamBattleEvidence.rows.filter(r=>r.p1?.id==="chad").map(r=>[r.p1.frame,r.p2.frame]));
         for(const frame of frameBatch)if(!actorFrames.some(r=>r[0]===frame[0]&&r[1]===frame[1]))actorFrames.push(frame);
         if(i%10===0)console.error("Mode12 Chad controlled",b.clock.displayTime,b.p1.hp,b.p2.hp,b.phase,b.p1.frame,b.p2.frame);
         if(combat.some(r=>r.contact.attacker==="p1")&&combat.some(r=>r.contact.attacker==="p2")&&
           actorFrames.some(r=>r[0]>=859&&r[0]<=866)&&actorFrames.some(r=>r[1]>=1033&&r[1]<=1040))break;
       }
       assert(b.phase==="active");assert(b.clock.displayTime<started);assert(b.painted>paint);
       assert(b.cpu.bodyPushCount>0&&b.cpu.lastBodyPush.actors.join()==="chad,naruto");
       assert(combat.some(r=>r.contact.attacker==="p1"&&[165,166].includes(r.contact.sourceFrame)&&r.contact.hitVO.hitx===2&&r.contact.hpBefore-r.contact.hpAfter===20));
       assert(combat.some(r=>r.contact.attacker==="p2"&&[132,133].includes(r.contact.sourceFrame)&&r.contact.hpBefore-r.contact.hpAfter===20));
       assert(b.p1.hp<500&&b.p2.hp<500&&b.p1.qi>101);
       const combatAudio=await p.evaluate(()=>window.teamSelectionMedia.samples);
       assert(combatAudio.includes(8064)&&combatAudio.includes(13824),"actual original Chad J/hurt PCM missing");
       assert(actorFrames.some(r=>r[0]===165));assert(actorFrames.some(r=>r[0]>=859&&r[0]<=866));assert(actorFrames.some(r=>r[1]>=1033&&r[1]<=1040));
       assert(b.cpuSamples.some(s=>s.id==="naruto"&&s.sourceLevel===6&&s.draws.length>=12));
       evidence.combat=combat.map(r=>[r.contact.attacker,r.contact.sourceFrame,r.contact.hpBefore,r.contact.hpAfter]);evidence.combatP1=b.p1;evidence.combatP2=b.p2;evidence.combatClock=b.clock;evidence.cpu=b.cpu;evidence.actorFrames=actorFrames.filter((r,i,a)=>!i||r.join()!==a[i-1].join());evidence.combatAudio=combatAudio.filter(n=>[8064,13824,23040].includes(n));
     }
     if(!playerSeries){await p.keyboard.press("Escape");await wait(w=>w.t?.generation>generation&&w.t.titleInput,"return title");}
     assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify(evidence));
   }else if(fullSeries){
     const opponents=["naruto","chad","sasuke"],evidence=[];
     const initialSelect=(await read()).s.generation;
     async function fightOne(round){
       const contacts=[];
       let x=await fightWait(b=>b?.phase==="active"&&b.round===round,"original round "+round);
       const startQi=x.p1.qi;assert.equal(x.p2.id,opponents[round-1]);assert.equal(x.p2.hp,500);assert.equal(x.p2.qi,0);assert.equal(x.clock.displayTime,30);
       for(let i=0;i<160&&x.phase==="active";i++){
         const delta=x.p2.x-x.p1.x,lead=x.p1.hp>x.p2.hp;
         if(!lead||battleMode==="series-ko"){
           if(Math.abs(delta)>67)await pulse(delta>0?"KeyD":"KeyA",Math.min(280,Math.max(80,(Math.abs(delta)-55)*3)));
           else await pulse("KeyJ",250);
         }else if(Math.abs(delta)<130)await pulse(delta>0?"KeyA":"KeyD",350);
         else await p.clock.runFor(550);
         x=await readFight();
         for(const row of x.rows)if(row.round===round&&!contacts.some(c=>c.tick===row.tick&&c.contact.attacker===row.contact.attacker))contacts.push(row);
         if(i%15===0)console.error("Mode12 series",round,x.clock.displayTime,x.p1.hp,x.p2.hp,x.phase,x.cpu?.phase);
       }
       x=await fightWait(b=>b?.events.some(e=>e.type==="team-round-outcome"&&e.raw.frames[1].id===opponents[round-1]),"real outcome "+round);
       const e=x.events.find(e=>e.type==="team-round-outcome"&&e.raw.frames[1].id===opponents[round-1]);
       assert(e.sourceOwned&&e.cause===(battleMode==="series-ko"?"ko":"time-over"));assert.equal(e.winner,1);if(battleMode==="series")assert.equal(e.raw.gameTime,0);else assert.equal(e.raw.frames[1].hp,0);
       assert(contacts.some(r=>r.contact.attacker==="p1"&&r.contact.hpAfter<r.contact.hpBefore),opponents[round-1]+" not hit by real key");
       if(battleMode==="series-ko"){
         const lethal=contacts.filter(r=>r.contact.kind==="ko");assert.equal(lethal.length,1);assert.equal(lethal[0].contact.attacker,"p1");
         let winQi=startQi,loseQi=0;
         for(const {contact:h} of contacts){
           const p=h.hitVO.power;
           winQi=Math.min(300,winQi+(h.attacker==="p1"?Math.min(15,p*.17):Math.min(20,p*.08)));
           if(h.kind!=="ko")loseQi=Math.min(300,loseQi+(h.attacker==="p2"?Math.min(15,p*.17):Math.min(20,p*.08)));
         }
         assert(Math.abs(e.raw.frames[0].qi-winQi)<1e-6&&Math.abs(e.raw.frames[1].qi-loseQi)<1e-6);
         assert(Math.abs(x.p2.qi-Math.min(300,loseQi+lethal[0].contact.hitVO.power*.08))<1e-6);
       }
       evidence.push({round,opponent:opponents[round-1],outcome:e,contacts:contacts.filter(r=>r.contact.attacker==="p1").map(r=>[r.contact.sourceFrame,r.contact.hpBefore,r.contact.hpAfter])});
       if(round<3){
         x=await fightWait(b=>b?.phase==="active"&&b.round===round+1,"true next actor "+(round+1));
         assert.equal(x.p2.id,opponents[round]);assert.equal(x.swap.swaps[0].removed,opponents[round-1]);assert.equal(x.swap.swaps[0].added,opponents[round]);
         assert.equal(x.swap.swaps[0].inheritedQi,null);assert.equal(x.p2.qi,0);assert(x.swap.actualSwap&&x.swap.retainedIdentity);
         assert.equal(x.p1.hp,x.swap.healing.nextClampedHP);evidence.at(-1).swap=x.swap;
       }
     }
     for(let round=1;round<=3;round++)await fightOne(round);
     const end=await fightWait(b=>b?.phase==="return-select"&&b.seriesExit,"owned three-loser full-team exit");
     const exit=end.events.find(e=>e.type==="team-series-exit");assert(exit?.owned);assert.deepEqual(exit.wins,[3,0]);assert.equal(exit.winnerTeam,1);
     assert.deepEqual(exit.retiredKeys,["p2_naruto","p2_chad"]);assert.equal(exit.sourceRound,3);assert.equal(exit.round,4);
     w=await wait(w=>w.s?.generation>initialSelect&&w.s.mode===12&&w.s.stage==="fighter"&&w.s.inputReady,"normal Mode12 selector return");
     assert.equal(w.t.generation,generation);assert.deepEqual(w.s.seats.map(x=>x.teamPicks),[[],[]]);
     assert(end.events.some(e=>e.type==="team-selector-return"&&e.returned&&e.oldMediaReleased));
     for(const id of ["chad","sasuke"])assert(end.cpuSamples.some(s=>s.id===id&&s.sourceLevel===6&&s.draws.length>=12));
     await tap(40,125);await wait(w=>w.s?.generation>initialSelect&&w.s.seats[0].teamPicks.length===1,"new selector actual input");
     assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
     if(battleMode==="series-ko"){
       const media=await p.evaluate(()=>window.teamSelectionMedia);
       assert([10944,13824,23040].every(n=>media.samples.includes(n)));
       assert([57152,19264,15296].every(n=>media.samples.filter(x=>x===n).length>=3));
       for(const [id,hurt,bounce,down] of [["naruto",1033,1061,1070],["chad",859,887,896],["sasuke",798,826,835]]){
         const death=end.events.filter(e=>e.type==="team-death-source"&&e.id===id);
         assert(death.some(e=>e.actorFrame===hurt&&e.phase==="beaten"));assert(death.some(e=>e.actorFrame===bounce));assert(death.some(e=>e.actorFrame===down&&e.actionState===30));
       }
     }
     console.log(JSON.stringify({evidence,exit,deathAudio:battleMode==="series-ko"?(await p.evaluate(()=>window.teamSelectionMedia.samples.filter(n=>[57152,19264,15296,10944,13824,23040].includes(n)))):[],death:end.events.filter(e=>e.type==="team-death-source").map(e=>[e.id,e.phase,e.actorFrame]).filter((x,i,a)=>!i||x[1]!==a[i-1][1]),selectorGeneration:w.s.generation,titleRebuilt:false,returned:true,painted:end.painted,cpuSamples:end.cpuSamples.map(s=>[s.id,s.sourceLevel,s.boundary,s.commandsUsed])}));
   }else{
   const realContacts=[];for(let i=0;i<45&&b.phase==="active";i++){
     const delta=b.p2.x-b.p1.x;
     if(Math.abs(delta)>67)await pulse(delta>0?"KeyD":"KeyA",Math.min(280,Math.max(80,(Math.abs(delta)-55)*3)));
     else await pulse("KeyJ",250);
     b=await readFight();for(const r of b.rows)if(!realContacts.some(x=>x.tick===r.tick&&x.contact.attacker===r.contact.attacker))realContacts.push(r);
     if(battleMode==="timeout"&&b.p2.hp<b.p1.hp&&realContacts.some(r=>r.contact.attacker==="p1"&&r.contact.hpAfter<r.contact.hpBefore))break;
   }
   assert(realContacts.some(r=>r.contact.attacker==="p1"&&r.contact.hpAfter<r.contact.hpBefore),"real keyboard first J never landed");
   console.error("Mode12 actual ordinary contact",JSON.stringify({p1:b.p1,p2:b.p2,phase:b.phase,clock:b.clock.displayTime,count:realContacts.length}));
   if(battleMode==="timeout"&&b.phase==="active"){
     const delta=b.p2.x-b.p1.x;await pulse(delta>0?"KeyA":"KeyD",700);
     for(let i=0;i<100&&b.phase==="active";i++){
       // Keep the earned HP lead while the source CPU/clock continue.
       if(Math.abs(b.p2.x-b.p1.x)<130)await pulse(b.p2.x>b.p1.x?"KeyA":"KeyD",350);
       else await p.clock.runFor(550);
       b=await readFight();if(i%10===0) console.error("Mode12 clock",b.clock.displayTime,b.p1.hp,b.p2.hp,b.phase);
     }
   }
   b=await fightWait(b=>b?.phase==="settlement"||b?.swap,"real round settlement");
   const outcome=b.events.find(e=>e.type==="team-round-outcome");assert(outcome?.sourceOwned);assert.equal(outcome.winner,1);assert.equal(outcome.cause,battleMode==="ko"?"ko":"time-over");
   b=await fightWait(b=>b?.phase==="next-member-boundary"||b?.phase==="unsupported-next-actor-boundary","actual losing member replaced",1300);
   assert.equal(b.phase,"next-member-boundary");assert.equal(b.round,2);assert.deepEqual([b.p1.id,b.p2.id],["ichigo","sasuke"]);assert.equal(b.swap.swaps[0].removed,"naruto");assert.equal(b.swap.swaps[0].added,"sasuke");
   assert.equal(b.p2.qi,b.swap.swaps[0].inheritedQi);assert.equal(b.p1.hp,b.swap.healing.nextClampedHP);assert.equal(b.p2.hp,500);assert(b.events.some(e=>e.type==="team-swap"&&e.owned));
   assert.equal(b.clock.displayTime,30);assert(b.painted>0);
   assert(b.swap.retainedIdentity);assert.deepEqual(b.swap.retiredKeys,["p2_naruto"]);assert.deepEqual(b.swap.activeKeys,["p1_ichigo","p2_sasuke"]);
   assert(b.events.some(e=>e.type==="team-intro-idle"&&e.seat===2&&e.id==="sasuke"&&e.sourceFrame===950));
   const actualMedia=await p.evaluate(()=>window.teamSelectionMedia);
   if(battleMode==="ko"){
     const death=b.events.filter(e=>e.type==="team-death-source");
     for(const phase of ["beaten","bounce","down","dead"])assert(death.some(e=>e.phase===phase),phase+" "+JSON.stringify(death.map(e=>[e.phase,e.actorFrame,e.sourceFrame,e.actionState])));
     assert(death.some(e=>e.actorFrame===1061));assert(death.some(e=>e.actorFrame===1070&&e.actionState===30));
     assert([57152,19264,15296,10944].every(n=>actualMedia.samples.includes(n)));
   }else assert(actualMedia.samples.includes(12960));
assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
   const evidence={outcome,swap:b.swap,p1:b.p1,p2:b.p2,clock:b.clock,painted:b.painted,contacts:realContacts.filter(r=>r.contact.attacker==="p1").map(r=>[r.contact.sourceFrame,r.contact.hpBefore,r.contact.hpAfter]),bgm:b.bgm,death:b.events.filter(e=>e.type==="team-death-source").map(e=>[e.phase,e.actorFrame,e.sourceFrame]).filter((x,i,a)=>i===0||x[0]!==a[i-1][0]),audio:actualMedia.samples.filter(n=>[57152,19264,15296,10944,12960].includes(n))};
   await p.keyboard.press("Escape");await wait(w=>w.t?.generation>generation&&w.t.titleInput,"return title");
   console.log(JSON.stringify(evidence));
 }
 }
 }else{

 assert.deepEqual(plan.jobs.map(j=>j.id),["ichigo","rukia","renji","ichigo","sasuke","naruto","kon","garra","xianshi",null]);
 assert.deepEqual(plan.jobs.slice(0,6).map(j=>j.cacheKey),["p1_ichigo","p1_rukia","p1_renji","p2_ichigo","p2_sasuke","p2_naruto"]);
 assert.equal(plan.completed,0);assert.equal(plan.battleReady,false);assert.equal(plan.orderSelected,false);assert.equal(w.battle,false);
 assert(w.media.stacks>0&&w.media.sfx>=8);
 const orderMode=process.env.BVN_TEAM_ORDER;
 async function finishOrder(){
   const panel=async(id,seat)=>{
     const current=await read(),row=current.s.paint.panels.find(r=>r.role==="fighter"&&r.seat===seat&&r.id===id);
     assert(row);await tap(row.x+125,row.y+35);
   };
   const key=async(code)=>{await p.keyboard.down(code);await p.clock.runFor(45);await p.keyboard.up(code);await p.clock.runFor(45);};
   let r=await wait(w=>w.s?.teamOrder?.activeSeat===1&&w.s.inputReady,"P1 order");
   const sfx=r.media.sfx;
   await panel("rukia",1);r=await wait(w=>w.s.teamOrder.groups[0].items[0].index===1,"P1 non-default first");
   assert.equal(r.s.teamOrder.groups[0].items[0].id,"rukia");
   await p.clock.runFor(220);await panel("rukia",1);assert.equal((await read()).s.teamOrder.groups[0].items.filter(i=>i.index!==null).length,1);
   await key("KeyS");await key("KeyJ");r=await wait(w=>w.s.teamOrder.activeSeat===2,"P1 automatic last and P2 turn");
   assert.deepEqual(r.s.teamOrder.groups[0].items.map(i=>[i.id,i.index]),[["rukia",1],["renji",2],["ichigo",3]]);
   await key("Numpad1");assert.equal((await read()).s.teamOrder.groups[1].items.filter(i=>i.index!==null).length,0);
   await panel("sasuke",2);r=await wait(w=>w.s.teamOrder.groups[1].items[0].index===1,"P2 first");
   await p.clock.runFor(220);await panel("naruto",2);
   r=await wait(w=>w.s.teamOrder.order,"both teams ordered");
   assert.deepEqual(r.s.teamOrder.order,[["rukia","renji","ichigo"],["sasuke","naruto","ichigo"]]);assert(r.media.sfx>=sfx+4);
   return r.s.teamOrder.finishedAt;
 }
 let finishedAt=null;
 if(orderMode==="early")finishedAt=await finishOrder();

 w=await wait(w=>w.s?.teamLoading?.phase==="awaiting-team-order"&&w.notice.includes("尚未接入")||w.s?.teamLoading?.phase==="failed"&&w.notice.includes("加载失败"),"actual team queue");
 if(orderMode==="late")finishedAt=await finishOrder();
 if(orderMode&&!missing){
   w=await wait(w=>w.s?.teamOrder?.readyAt!==null&&w.s?.teamOrder?.readyAt!==undefined,"both source gates");
   const o=w.s.teamOrder,gate=o.events.find(e=>e.type==="team-order-resource-boundary")??w.s.teamOrderEvents.find(e=>e.type==="team-order-resource-boundary");
   assert(gate&&o.readyAt>=gate.loadAt);assert(gate.orderAt===finishedAt);
   if(orderMode==="late"){assert(gate.loadAt<gate.orderAt);assert(o.readyAt-finishedAt>=1000);}
   else{assert(gate.loadAt>=gate.orderAt);assert(o.readyAt-gate.loadAt<100);}
   assert.deepEqual(o.order,[["rukia","renji","ichigo"],["sasuke","naruto","ichigo"]]);
   assert.deepEqual(w.s.paint.panels.filter(r=>r.role==="fighter").map(r=>r.id),o.order.flat());
   const proof=await p.evaluate(async()=>{
     const api=await import("./core/stock-team-order.mjs");
     const {teamOrder,teamPlan,teamLoading}=window.bvnCharacterSelectEvidence;
     return {ready:api.isStockTeamOrderReady(teamOrder,teamPlan,teamLoading),
       orderClone:api.isStockTeamOrderReady({...teamOrder},teamPlan,teamLoading),
       snapshotClone:api.isStockTeamOrderReady(teamOrder,teamPlan,{...teamLoading})};
   });
   assert.deepEqual(proof,{ready:true,orderClone:false,snapshotClone:false});
   const handoff=await p.evaluate(async()=>{
     const api=await import("./core/stock-team-loading.mjs"),rules=await import("./core/stock-team-round-rules.mjs");
     const {teamReadyReceipt,teamPlan,teamOrder,teamLoading}=window.bvnCharacterSelectEvidence;
     if(!teamReadyReceipt)return null;
     window.oldTeamMediaProof=teamReadyReceipt;
     const roster=rules.createStockTeamRosterProjection(teamReadyReceipt);
     const reflection=api.createStockTeamLoading(teamPlan,{now:0,loadMap:()=>null});
     const earlyRejected=reflection.takeReady(teamOrder)===null;reflection.dispose();
     return {live:api.isStockTeamReadyReceipt(teamReadyReceipt),copyRejected:!api.isStockTeamReadyReceipt({...teamReadyReceipt}),
       earlyRejected, transferred:teamLoading.transferred,roster,receipt:teamReadyReceipt,
       handoffCount:teamLoading.events.filter(e=>e.type==="team-media-handoff").length};
   });
   assert(handoff&&handoff.live&&handoff.copyRejected&&handoff.earlyRejected&&handoff.transferred);
   assert.equal(handoff.handoffCount,1);assert.equal(handoff.receipt.distinctPackInstances,39);
   assert.deepEqual(handoff.receipt.teams.map(t=>t.map(m=>[m.id,m.cacheKey,m.comicType,m.selectionIndex])),[
      [["rukia","p1_rukia",0,1],["renji","p1_renji",0,2],["ichigo","p1_ichigo",0,0]],
      [["sasuke","p2_sasuke",1,1],["naruto","p2_naruto",1,2],["ichigo","p2_ichigo",0,0]]]);
   assert.deepEqual(handoff.roster.groups.map(g=>[g.members[g.active].id,g.removed]),[["rukia",[]],["sasuke",[]]]);
   assert.equal(handoff.roster.battleReady,false);

 }
 const load=w.s.teamLoading;
 const receiptProof=await p.evaluate(async()=>{
   const api=await import("./core/stock-team-loading.mjs");
   const {teamPlan,teamLoading}=window.bvnCharacterSelectEvidence;
   let rejected=false;
   try{api.createStockTeamLoading({...teamPlan},{now:0,loadMap:()=>null});}catch{rejected=true;}
   return {owned:teamLoading.receipts.every(r=>api.isStockTeamLoadingReceipt(r,teamPlan)),
     clonesRejected:teamLoading.receipts.every(r=>!api.isStockTeamLoadingReceipt({...r},teamPlan)),rejected};
 });
 assert.deepEqual(receiptProof,{owned:true,clonesRejected:true,rejected:true});

 if(missing){
   assert(blocked>0);assert.equal(load.phase,"failed");assert.equal(load.battleReady,false);assert(load.completed<10);
   assert(load.error);assert(!load.resourcesReady);assert(w.notice.includes("加载失败"));
   if(orderMode){assert(w.s.teamOrder.orderSelected);assert.equal(w.s.teamOrder.readyAt,null);assert.equal(w.s.teamOrder.battleReady,false);assert(!w.s.teamReadyReceipt);assert.equal(load.transferred,false);}

   const expected={ "stock-renji-motion/actor.png":["renji",2], "fight-bgm/bleach.mp3":[null,9],"walk/ichigo.png":["ichigo",3],"kon-audio/kon-root-37.wav":["kon",6]}[missing];
   if(expected)assert.deepEqual([load.error.job.id,load.completed],expected);
   assert.equal(load.events.filter(e=>e.type==="team-load-job").length,load.completed+1);
 }else{
   assert.equal(load.phase,"awaiting-team-order");assert.equal(load.completed,10);assert.equal(load.dispatched,10);
   assert.deepEqual(load.receipts.map(r=>r.id),plan.jobs.map(j=>j.id));
   assert.deepEqual(load.cacheKeys,[...plan.jobs.slice(0,8).map(j=>j.cacheKey)]);
   assert(load.receipts.every(r=>r.sourceVerified&&r.parts>0));
   assert.equal(load.events.filter(e=>e.type==="team-bgm-track").length,7);
   assert(load.events.find(e=>e.type==="team-load-job").at-load.entered>=1000);
   assert(load.events.find(e=>e.type==="team-loading-ready").at-load.events.find(e=>e.type==="team-panel-in").at>=3000);
   assert.equal(load.panelY,80);assert.equal(load.resourcesReady,true);assert.equal(load.orderSelected,false);assert.equal(load.battleReady,false);
   assert.equal(w.s.paint.panels.length,8);assert(w.notice.includes("尚未接入"));
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 await p.getByRole("button",{name:"返回标题"}).click();await wait(w=>w.t?.generation>generation&&w.t.titleInput,"return title");
 if(orderMode&&!missing){
   const disposed=await p.evaluate(async()=>!(await import("./core/stock-team-loading.mjs")).isStockTeamReadyReceipt(window.oldTeamMediaProof));
   assert(disposed);
 }
 console.log(JSON.stringify({fighters:plan.fighters,assists:plan.assists,map:plan.mapId,jobs:plan.jobs.length,loading:{phase:load.phase,completed:load.completed,receipts:load.receipts.map(r=>[r.id,r.cacheKey,r.parts]),bgm:load.events.filter(e=>e.type==="team-bgm-track").map(e=>[e.id,e.frames]),error:load.error},blocked,media:w.media,battleReady:plan.battleReady,order:w.s.teamOrder?.order,orderReady:w.s.teamOrder?.readyAt??null,mediaReceipt:w.s.teamReadyReceipt?{cacheKeys:w.s.teamReadyReceipt.teams.map(t=>t.map(m=>m.cacheKey)),distinctPackInstances:w.s.teamReadyReceipt.distinctPackInstances}:null,orderGate:w.s.teamOrderEvents?.find(e=>e.type==="team-order-resource-boundary")??null,returned:true}));
 }
}
try{await run();}finally{await browser.close();}


