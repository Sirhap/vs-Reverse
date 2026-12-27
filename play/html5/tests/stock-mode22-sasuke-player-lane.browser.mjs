import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-mode22-sasuke-player.mjs",url).href);
 const out=await p.evaluate(async()=>{
  const [E,L,C,F,K,G,M,B,D,S]=await Promise.all(["stock-loading-fighter-executor","stock-initial-loading-state","original-loading-catalog","original-mode21-fighter-resources","original-mode21-kon-resources","original-mode21-garra-resources","original-mode21-xianshi-resources","original-stock-fight-bgm","local-duel-state","stock-mode22-sasuke-player"].map(x=>import("./"+x+".mjs")));
  const model=await C.loadOriginalLoadingCatalog();let now=1000,state=L.createStockInitialLoading({fighters:["sasuke","naruto"],assists:["kon","garra"],mapId:"xianshi",fighterModel:model.fighterModel,mapModel:model.mapModel},{mode:22});
  const {promise,resolve,reject}=Promise.withResolvers();
  const executor=E.createStockLoadingFighterExecutor({mode:22,loadFighterPacks:F.loadOriginalMode21FighterPacks,loadKonPacks:K.loadOriginalMode21KonPacks,loadGarraPacks:G.loadOriginalMode21GarraPacks,loadMapPack:M.loadOriginalMode21XianshiPack,loadBgmTrack:B.loadOriginalFightBgmTrack,onCallback(cb){state=L.updateStockInitialLoading(state,{now:++now,callback:cb});if(cb.type==="fail")reject(Error("load failed"));for(const e of state.events){if(e.type==="load-job"&&!executor.dispatch(e))reject(Error("job rejected"));if(e.type==="loading-panel-in")resolve();}},onBoundary(e){reject(Error(e.reason));}});
  state=L.updateStockInitialLoading(state,{now});executor.dispatch(state.events[0]);await promise;
  state=L.updateStockInitialLoading(state,{now:state.panelStarted+3000});const loadingReceipts=executor.snapshot().receipts,resources=executor.takeReady(state);
  executor.dispose();
  try{
   const h=S.createStockMode22SasukePlayer({resources,loadingReceipts,rng:()=>.98});
   if(!h||S.createStockMode22SasukePlayer({resources:{...resources},loadingReceipts}))throw Error("unsigned lane");
   const newWorld=()=>D.createLocalDuel({createActor:h.resetActor,mode:22,mode22Life:1}),world={...h,trackQi:true};
   let s=newWorld();const hits=[],snap=[];
   if(s.p1.id!=="sasuke"||s.p2.id!=="naruto")throw Error("wrong seats");
   for(let i=0;i<280;i++){
    const d=s.p2.x-s.p1.x,k=d>54?{right:true}:i>30?{attack:true}:{};
    s=D.stepLocalDuel(s,[k,{}],world);
    if(s.contacts.length){hits.push(...s.contacts);if(hits.some(x=>x.attacker==="p1"))break;}
   }
   if(!hits.some(x=>x.attacker==="p1"&&x.hitVO.power===20&&x.sourceFrame>=167&&x.sourceFrame<=169))throw Error("P1 contact "+JSON.stringify({p1:s.p1,p2:s.p2,hits}));
   for(let i=0;i<70;i++){s=D.stepLocalDuel(s,[{},{}],world);if(s.p2.frame===1&&s.p2.active==="move")break;}
   s=newWorld();
   for(let i=0;i<500;i++){
    const prev=s;s=D.stepLocalDuel(s,[{},h.cpu.next({enabled:true})],world);h.cpu.afterWorld(s,prev,true);
    if(s.p1.active==="candidate-hurt")snap.push(s.p1.frame);
    if(s.contacts.length)hits.push(...s.contacts);
    if(hits.some(x=>x.attacker==="p2")&&snap.includes(805)&&s.p1.active==="move")break;
   }
   if(!hits.some(x=>x.attacker==="p2"&&x.hitVO.power===20&&[132,133].includes(x.sourceFrame))||!snap.includes(805))throw Error("CPU contact/hurt "+JSON.stringify({p1:s.p1,p2:s.p2,hits,snap,cpu:h.cpu.read()}));
   const chain= S.createStockMode22SasukePlayer({resources,loadingReceipts,rng:()=>.98});let cs=D.createLocalDuel({createActor:chain.resetActor,mode:22,mode22Life:1});
   const chainHits=[],chainFrames=[],chainSounds=[];let engaged=false,third=false;
   for(let i=0;i<500;i++){
    const dx=cs.p2.x-cs.p1.x;if(dx<42)engaged=true;
    const k=!engaged?{right:true}:!third?{attack:true}:{};
    cs=D.stepLocalDuel(cs,[k,{}],{...chain,trackQi:true});
    if(cs.p1.actionLabel==="砍3")third=true;
    chainFrames.push([cs.p1.actionLabel,cs.p1.frame]);
    if(cs.animation&&cs.p1.candidateJ?.soundId)chainSounds.push(cs.p1.candidateJ.soundId);
    chainHits.push(...cs.contacts);
    if(third&&cs.p1.frame===1&&cs.p1.active==="move")break;
   }
   if(chainHits.map(h=>h.hitVO.power).join()!=="20,30,30,80"||cs.p2.hp!==840||!third)throw Error("native chain "+JSON.stringify({hp:cs.p2.hp,hits:chainHits.map(h=>[h.id,h.sourceFrame,h.hpAfter]),actions:[...new Set(chainFrames.map(f=>f[0]))],pos:[cs.p1.x,cs.p2.x]}));
   if(!chainSounds.includes(115)||!chainSounds.includes(118))throw Error("missing J3 source sound events");
   const canvas=document.createElement("canvas");canvas.width=800;canvas.height=600;const ctx=canvas.getContext("2d"),poses=[],voices=[];
   let winner=h.createWinner();for(let i=0;i<30;i++){
    if(!h.entry.actor.draw(ctx,winner.frame,400,570,1,Math.max(0,winner.child-1)))throw Error("missing original victory cel");
    poses.push([winner.frame,winner.child]);if(winner.sound)voices.push([winner.frame,winner.sound.length,winner.sound.sampleRate,winner.sound.numberOfChannels]);
    winner=h.stepWinner(winner,true);
   }
   if(!poses.some(v=>v[0]===991&&v[1]===4)||JSON.stringify(voices)!==JSON.stringify([[972,87552,44100,2]]))throw Error("incorrect victory sound/clock");
   const deaths=[],presentations=[];const Q=await import("./stock-normal-j-ko.mjs"),R=await import("./local-duel-ko-runtime.mjs"),ART=await import("./original-ground-ko-art.mjs"),FX=await import("./original-ground-ko-fx.mjs");
   const [cardArt,fx]=await Promise.all([ART.loadOriginalGroundKoArt(),FX.loadOriginalGroundKoFx()]);
   if(!ART.isVerifiedOriginalGroundKoArt(cardArt)||!FX.isVerifiedOriginalGroundKoFx(fx))throw Error("KO art refused");

   for(const seat of [1,2]){
    const H=S.createStockMode22SasukePlayer({resources,loadingReceipts,rng:()=>.98});let duel=D.createLocalDuel({createActor:H.resetActor,mode:22,mode22Life:.5});
    const hitRows=[];
    for(let i=0;i<8000&&duel.phase!=="ko-result";i++){
     const prior=duel,d=duel.p2.x-duel.p1.x,keys=seat===1?[Math.abs(d)>54?d>0?{right:true}:{left:true}:duel.p1.active==="move"?{attack:true}:{},{}]:[{},H.cpu.next({enabled:true})];
     duel=D.stepLocalDuel(duel,keys,{...H,trackQi:true,allowOrdinaryGroundKo:true});
     if(seat===2)H.cpu.afterWorld(duel,prior,true);
     hitRows.push(...duel.contacts);
    }
    if(!Q.ownsStockMode22SasukeGroundKo(duel.ko,resources)||duel.ko.result.winner!==seat||hitRows.length!==25||hitRows.some(h=>h.hitVO.power!==20)||duel[seat===1?"p2":"p1"].hp!==0)throw Error("ordinary KO missing "+JSON.stringify({seat,hits:hitRows.length,phase:duel.phase,boundary:H.boundary()}));
    let death=duel.ko;const frames=[death.frame],events=[];
    while(death.phase!=="dead"){const n=Q.advanceStockGroundJDeath(death,{animationTick:true,grounded:true});death=n.state;frames.push(death.frame);events.push(...n.events.map(e=>e.type));}
    if(!frames.includes(seat===1?1061:826)||!frames.includes(seat===1?1070:835)||!events.includes("death-voice")||!events.includes("dead"))throw Error("native death sequence");
    deaths.push({seat,hpBefore:hitRows.at(-1).hpBefore,hitCount:hitRows.length,frames:[...new Set(frames)],events});
    const sounds=[],queued=[],voice=[];
    const r=R.createLocalKoRuntime({fx,cardArt,audio:{unlock(){},play(id){if(!fx.audio[id])throw Error("unverified original KO sound");sounds.push(id);}},mode22Resources:resources,playMode22SasukeBuffer:b=>voice.push(b.length),advanceMode22Winner:(a,b,c)=>H.stepActor(a,b,{}, {...c,mode:22,stage:resources.map.stage,speedPlus:.5}),schedule:(callback,ms)=>{if(ms!==500)throw Error("not original delay");queued.push(callback);}});
    r.begin(duel,{animation:true});if(queued.length!==1)throw Error("KO did not schedule original card");queued.shift()();
    const uiFrames=[r.witness().sourceFrame];let next={state:duel};
    for(let i=0;i<250;i++){
     const w={animation:i%2===0};next=r.advance(next.state,w,next.state.camera);
     const k=r.witness();if(k)uiFrames.push(k.sourceFrame);
     r.drawWorld(ctx);r.drawCard(ctx);
     if(k?.phase==="dead")break;
    }
    const ko=r.witness(),loser=next.state[seat===1?"p2":"p1"];
    if(ko?.phase!=="dead"||loser.actionState!==30||!uiFrames.includes(145)||!uiFrames.includes(190)||!sounds.includes(2218)||!sounds.includes(2216)||!sounds.includes(22)||seat===2&&voice.join()!=="23040")throw Error("native presentation incomplete "+JSON.stringify({ko,sounds,voice,frames:uiFrames.slice(-5)}));
    presentations.push({seat,ui:[145,190],actor:loser.frame,sounds,voice});r.reset();
   }
   cardArt.dispose?.();fx.dispose?.();
   return {hits:hits.map(x=>[x.attacker,x.sourceFrame,x.hpBefore,x.hpAfter]),hurt:[...new Set(snap)],cpu:h.cpu.read(),victory:poses.filter(v=>v[0]===969||v[0]===991),voices,deaths,presentations,chain:chainHits.map(h=>[h.id,h.sourceFrame,h.hpAfter]),chainSounds};
  }finally{resources?.dispose();}
 });
 assert(out.hits.some(x=>x[0]==="p1"));assert(out.hits.some(x=>x[0]==="p2"));assert.deepEqual(out.hurt.slice(0,8),[798,799,800,801,802,803,804,805]);assert.equal(out.cpu.sourceLevel,6);
 console.log(JSON.stringify(out));
}finally{await b.close();}
