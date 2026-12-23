// Isolated component integration, not the default game. Contacts use real strike frames
// against a fixed in-range standing pair. Life starts at 1000 and every decrement consumes
// a signed hit. World/animation steps are driven deterministically; the 500ms UI timer is real.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{const page=await browser.newPage();await page.goto(new URL("assets/stock-arcade/mission.json",url).href);
const results=await page.evaluate(async root=>{
 const load=n=>import(new URL("core/"+n+".mjs",root)),ok=(v,msg)=>{if(!v)throw Error(msg);};
 const [m,e,k,h,death,rr,local,koApi,fxApi,cardApi,settle,flow,pose,stageApi,paint]=await Promise.all([
 "stock-arcade-mission","original-arcade-candidate-entry","stock-arcade-candidate-strike","stock-arcade-candidate-hurt","stock-normal-j-ko",
 "stock-rematch-time-result-runtime","local-duel-state","local-duel-ko-runtime","original-ground-ko-fx","original-ground-ko-art","stock-settlement-stage",
 "local-duel-result-flow","stock-winner-pose","original-mode40-muyecun-resources","stock-arcade-candidate-round-actors"].map(load));
 const [catalog,map,fx,cardArt]=await Promise.all([m.loadOriginalArcadeMission(),stageApi.loadOriginalMode40MuyecunPack({id:"muyecun"}),fxApi.loadOriginalGroundKoFx(),cardApi.loadOriginalGroundKoArt()]);
 ok(map&&cardApi.isVerifiedOriginalGroundKoArt(cardArt)&&fxApi.isVerifiedOriginalGroundKoFx(fx),"media");
 const ac=new AudioContext(),canvas=document.createElement("canvas");canvas.width=800;canvas.height=600;const ctx=canvas.getContext("2d",{willReadFrequently:true}),rows=[];
 const emit=b=>{ok(b instanceof AudioBuffer,"sound");const s=ac.createBufferSource();s.buffer=b;s.connect(ac.destination);s.start();};
 for(const [id,roll] of [["sakura",.5],["sasuke",.95]]){
  const entry=await e.loadOriginalArcadeCandidateEntry({id,seat:2,includeReactions:true});ok(entry,"entry");
  const getMission=()=>m.createStockSingleArcade(catalog,{comicType:0,p1:"ichigo",assist:"kon"},()=>roll);
  const actor=(id,pos)=>({id,actorSymbol:({ichigo:642,sakura:629,sasuke:548})[id],heavy:id==="sasuke"?3:2,...pos,hp:1000,hpMax:1000,qi:7,energy:87,
    grounded:true,alive:true,pose:"idle",frame:1,actionState:0,vecX:0,vecY:0,child:3,cachedBodyFrame:1,hitGap:0,isTouchSide:false,isTouchBottom:true,
    isAllowBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0});
  for(const seat of [1,2]){
   const mission=getMission(),other=getMission(),sounds=[],visited=new Set(),children=new Set(),winnerPixels=new Map(),wins=[],cards=new Set();
   const candidateAudio=(b,role)=>{sounds.push([role??"win",b.length]);emit(b);};
   const ko=koApi.createLocalKoRuntime({fx,cardArt,audio:{play:n=>{sounds.push(["global",n]);emit(fx.audio[n]);}},
    candidateEntry:entry,playCandidateBuffer:candidateAudio});
   const host=rr.createStockRematchTimeResult({mode:20,mission,candidateEntry:entry,arcadeActors:actor,playCandidateBuffer:candidateAudio,ko,
    ending:{core:flow,play:()=>{},paint:()=>null},victory:{pose,camera:settle,play:()=>{}},transition:{core:settle,paint:()=>{}},
    roundUi:{play:()=>{},paint:()=>null},paintWinMarks:m=>m});
   let battle={...local.createLocalDuel({mode:20,stage:map.stage,candidateEntry:entry,createActor:actor}),arcadeMission:mission},receipt=null,oldDeath=null,score=mission.score;
   for(let round=1;round<=2;round++){
    ok(battle.p2.id===id&&battle.p2.hp===1000&&battle.clock.snapshot().round===round,"round spawn");
    if(round===2)ok(battle.p2.x===map.stage.p2pos.x&&battle.p2.y===map.stage.p2pos.y&&battle.p2.energy===87,"authored reset");
    for(let t=0;round===2&&t<250&&!host.read().nextRound?.actionEnabled;t++){
      const w={animation:t%2===1};host.beforeWorld(w,battle);battle=host.afterWorld(battle,w,true,battle);
    }
    ok(round===1||host.read().nextRound?.actionEnabled,"Round 2 F88");
    if(round===2){
      const last=oldDeath.result.loser===1?"p1":"p2",fake={...battle,[last]:{...battle[last],hp:0,alive:false},phase:"ko-result",ko:oldDeath};
      const count=host.read().p1Wins+host.read().p2Wins;
      host.afterWorld(fake,{animation:true},true,battle);
      ok(host.read().p1Wins+host.read().p2Wins===count&&!ko.witness(),"previous round KO replay");
    }
    const aKey=seat===1?"p1":"p2",vKey=seat===1?"p2":"p1";
    let d=null,hits=0;
    while(!d){
      ok(++hits<52,"too many hits");
      const a={...battle[aKey],x:400,y:570,facing:1},v={...battle[vKey],x:422,y:570,facing:-1};
      const attack=k.openArcadeCandidateStrike({mission,entry,seat,attacker:a,input:{attack:true},enabled:true,preempted:false});let hit;
      for(let i=0;i<30&&!hit;i++){attack.step({animationTick:i%2===1,worldRan:true});hit=attack.contact(v,{hitEnabled:true,simultaneous:false,earlierContact:false});}
      ok(hit,"real contact");const input={mission,entry,attacker:a,victim:v,hit,autoEndRoundAble:true,endLocked:false,isTimerOver:false,allowLoseHPBefore:true};
      ok(!death.beginArcadeCandidateGroundKo({...input,hit:{...hit}})&&!death.beginArcadeCandidateGroundKo({...input,mission:other})&&
        !death.beginArcadeCandidateGroundKo({...input,victim:{...v}})&&!death.beginArcadeCandidateGroundKo({...input,endLocked:true}),"forgery");
      d=death.beginArcadeCandidateGroundKo(input);
      if(seat===1)score+=(hit.power+(d?(a.hp===a.hpMax?20000:3000):0))*(mission.keyMode===0?1:.8);
      if(!d){
        ok(hit.hpAfter>0,"fatal denied");const hurt=h.beginArcadeCandidateHurt(input);ok(hurt,"living");let n;
        for(let i=0;i<40;i++){n=hurt.step({worldRan:true,animation:i%2===1});if(n.finished)break;}ok(n.finished,"recover");
        battle={...battle,[vKey]:{...v,hp:n.hp}};
      }else{
        ok(!death.beginArcadeCandidateGroundKo(input)&&!death.ownsStockNormalJKo(d,20,other,entry),"replay");
        const before=battle;battle={...battle,[aKey]:a,[vKey]:{...v,hp:0,alive:false,pose:"ko-hurt",actionState:21,frame:d.frame,phase:d.phase,vecX:d.hurtVelocity.x},ko:d,phase:"ko-result"};
        const w={animation:true};host.beforeWorld(w,before);battle=host.afterWorld(battle,w,true,before);
      }
    }
    oldDeath=d;
    ok(hits===(seat===1?25:id==="sakura"?34:50),"life ledger");ok(!host.claimArcadeSeries(),"early series");
    ok(ko.witness().uiPhase==="delay","real delay");await new Promise(r=>setTimeout(r,525));
    const lost=seat===1?id:"ichigo";let t=0;
    for(;t<1500;t++){
      const before=battle,w={animation:t%2===1};host.beforeWorld(w,battle);battle=host.afterWorld(battle,w,true,before);
      const witness=ko.witness();if(witness){
        if(witness.sourceFrame!==null)cards.add(witness.sourceFrame);
        if(witness.uiPhase==="card"&&witness.sourceFrame===145){ctx.clearRect(0,0,800,600);ok(ko.drawCard(ctx)?.frame===145&&ctx.getImageData(0,0,800,600).data.some((v,i)=>i%4===3&&v),"ko card art");}
        visited.add(battle[vKey].frame);
        if(seat===1){const a=host.drawable(battle.p2,1,v=>v);ctx.clearRect(0,0,800,600);
          ok(paint.drawCandidateRoundActor(entry,ctx,a)&&ctx.getImageData(330,475,240,120).data.some((v,i)=>i%4===3&&v),"candidate death "+a.visualFrame);}
      }
      const s=host.read();if(s.pose?.id===id){
        const a=host.drawable(battle.p2,1,v=>v);ctx.clearRect(0,0,800,600);ok(paint.drawCandidateRoundActor(entry,ctx,a),"winner draw");
        const pix=ctx.getImageData(330,465,240,130).data;ok(pix.some((v,i)=>i%4===3&&v),"visible win");
        if(a.visualFrame===(id==="sakura"?1119:991)){children.add(a.childFrame);let h=2166136261;for(const v of pix)h=Math.imul(h^v,16777619);winnerPixels.set(a.childFrame,h);}
      }
      receipt=host.claimArcadeSeries();if(receipt||round===1&&battle.clock.snapshot().round===2)break;
    }
    ok(t<1500,"round progression "+JSON.stringify(host.read()));wins.push(hits);
   }
   const flags=host.read(),last=id==="sakura"?[932,939,961,968]:[798,805,826,835];
   ok(rr.isStockArcadeSeriesExit(receipt,mission)&&!rr.isStockArcadeSeriesExit(receipt,other)&&!host.claimArcadeSeries()&&flags.transitionFrame===26,"real exits");
   ok(cards.has(145)&&cards.has(190)&&flags.winMarks.length===2&&flags.winMarks.every(m=>m.start===(seat===1?10:30)),"card/marks");
   const need=seat===1?last:[777,784,805,814];ok(need.every(f=>visited.has(f)),"KO poses "+[...visited]);
   if(seat===2)ok(children.size===4&&new Set(winnerPixels.values()).size>=2&&sounds.filter(v=>v[0]==="win").length===2,"winner nested & StartSound");
   ok(!sounds.some(v=>v[0]==="global"&&v[1]===1),"no Naruto voice borrowed");
   const dies=sounds.filter(v=>v[0]==="die");ok(dies.length===(seat===1&&id==="sasuke"?2:0)&&dies.every(v=>v[1]===23040),"native death voice");
   if(seat===1){
     const [winApi,winnerMedia,catalogApi,loadApi]=await Promise.all(["stock-arcade-winner-flow","original-arcade-winner","original-loading-catalog","stock-arcade-winner-loading"].map(load));
     const [pack,loadingCatalog]=await Promise.all([winnerMedia.loadOriginalArcadeWinner(),catalogApi.loadOriginalLoadingCatalog()]);
     const args={mission,receipt,score,quotes:pack.quotes,random:()=>.5};
     ok(!winApi.createArcadeWinnerFlow({...args,mission:other})&&!winApi.createArcadeWinnerFlow({...args,receipt:{...receipt}}),"winner forgery");
     const wf=winApi.createArcadeWinnerFlow(args);ok(wf&&!winApi.createArcadeWinnerFlow(args),"one winner");
     for(let i=0;i<91;i++)wf.tick();const state=wf.read();ok(state.frame===92&&state.phase==="choices"&&pack.paint(ctx,state),"native Winner");
     ok(wf.goNext(),"next input");while(wf.read().phase==="transition")wf.tick();const next=wf.read().next;
     ok(next.p2.fighter==="lee"&&next.map==="senlin"&&next.index===1&&score===33600&&next.score===37600,"exact next");
     let now=0;const loader=loadApi.createArcadeWinnerLoading({mission:next,catalog:loadingCatalog,now:()=>now});
     for(let i=0;i<1000&&loader.read().state.phase!=="ready-boundary"&&!loader.read().boundary;i++){now+=125;loader.tick();await new Promise(r=>setTimeout(r,10));}
     const out=loader.read();ok(out.state.completed===6&&!out.boundary&&out.state.completedReceipts[1].id==="lee","real stage 2 boundary");
     loader.dispose();wf.dispose();pack.dispose();
   }
   rows.push({id,seat,wins,receipt,marks:flags.winMarks.map(m=>m.start),ko:need,victoryChildren:[...children],sounds:sounds.filter(v=>v[0]!=="global")});
  }
  entry.dispose();
 }
 await ac.close();map.dispose();return rows;
},url.href);assert.equal(results.length,4);console.log(JSON.stringify(results));
}finally{await browser.close();}
