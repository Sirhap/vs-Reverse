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
   const economy=(duel,p1,p2,label,checkFull=true)=>{
    const qi=[duel.p1.qi,duel.p2.qi],energy=[duel.p1.energy,duel.p2.energy];
    if(Math.abs(qi[0]-p1)>1e-8||Math.abs(qi[1]-p2)>1e-8||checkFull&&(energy[0]!==100||energy[1]!==100))throw Error(label+" source economy "+JSON.stringify({qi,energy}));
    return {qi,energy};
   };
   const us=[];for(const turn of [1,-1]){
    const H=S.createStockMode22SasukePlayer({resources,loadingReceipts,rng:()=>.98});let duel=D.createLocalDuel({createActor:H.resetActor,mode:22,mode22Life:1});
    if(turn===-1){
      for(let i=0;i<200&&duel.p2.x-duel.p1.x>60;i++)duel=D.stepLocalDuel(duel,[{right:true},{}],{...H,trackQi:true});
      for(let i=0;i<80;i++){duel=D.stepLocalDuel(duel,[i===0?{dash:true,right:true}:{},{}],{...H,trackQi:true});if(duel.p1.frame===1&&duel.p1.active==="move")break;}
      if(duel.p1.x<=duel.p2.x)throw Error("reverse dash failed");
    }
    let started=false;const hits=[],rows=[];
    for(let i=0;i<500;i++){
      const dx=duel.p2.x-duel.p1.x;const k=!started?Math.abs(dx)>53?(dx>0?{right:true}:{left:true}):{skill:true}:{};
      const priorEnergy=duel.p1.energy;duel=D.stepLocalDuel(duel,[k,{}],{...H,trackQi:true});if(duel.p1.energy<priorEnergy)throw Error("ordinary ground action spent stamina");
      started ||= duel.p1.active==="sasuke-ground-u";
      rows.push([duel.p1.frame,duel.p2.frame,duel.p1.x,duel.p2.x,duel.p2.y]);
      hits.push(...duel.contacts);
      if(started&&duel.p1.active==="move"&&duel.p2.active==="move")break;
    }
    if(hits.some(h=>Math.sign(h.hurtVelocity.x)!==turn)||hits.map(h=>h.hitVO.power).join()!=="40,70"||duel.p2.hp!==890||!rows.some(r=>r[1]===1046)||!rows.some(r=>r[1]===1079))throw Error("native U "+JSON.stringify({turn,hits,rows:rows.slice(-40),p1:duel.p1.frame,p2:duel.p2.frame}));
    us.push({turn,...economy(duel,23.7,8.8,"U",turn===1),hits:hits.map(h=>[h.sourceFrame,h.hpAfter,h.hurtVelocity]),frames:[...new Set(rows.map(r=>r[1]))]});
   }

   const sj=[];for(const facing of [1,-1]){
    const H=S.createStockMode22SasukePlayer({resources,loadingReceipts,rng:()=>.98});let duel=D.createLocalDuel({createActor:H.resetActor,mode:22,mode22Life:1});
    if(facing===-1){for(let i=0;i<200&&duel.p2.x-duel.p1.x>60;i++)duel=D.stepLocalDuel(duel,[{right:true},{}],{...H,trackQi:true});for(let i=0;i<80;i++){duel=D.stepLocalDuel(duel,[i===0?{dash:true,right:true}:{},{}],{...H,trackQi:true});if(duel.p1.frame===1&&duel.p1.active==="move")break;}}
    let started=false;const h=[],frames=[];
    for(let i=0;i<450;i++){const dx=duel.p2.x-duel.p1.x;const k=!started?Math.abs(dx)>70?(dx>0?{right:true}:{left:true}):duel.p1.pose==="idle"?{attack:true,down:true}:{}:{};
      const priorEnergy=duel.p1.energy;duel=D.stepLocalDuel(duel,[k,{}],{...H,trackQi:true});if(duel.p1.energy<priorEnergy)throw Error("ordinary ground action spent stamina");started ||= duel.p1.active==="sasuke-down-j";h.push(...duel.contacts);frames.push([duel.p1.frame,duel.p2.frame,duel.p1.steelBody,duel.p1.mode22DownJ?.shadow]);
      if(started&&duel.p1.active==="move"&&duel.p2.active==="move")break;
    }
    if(h.length!==1||![279,280,281,282].includes(h[0].sourceFrame)||h[0].hitVO.power!==110||h[0].hitType!==9||h[0].hurtVelocity.x!==6*facing||h[0].hurtVelocity.y!==0||duel.p2.hp!==890||!frames.some(r=>r[1]===1046)||!frames.some(r=>r[1]===1079)||frames.some(r=>r[0]>=277&&r[0]<287&&!r[2]))throw Error("source S+J "+JSON.stringify({h,frames:frames.slice(-25)}));
    sj.push({facing,...economy(duel,28.7,8.8,"S+J",facing===1),hits:h.map(x=>[x.id,x.sourceFrame,x.hpAfter,x.hurtVelocity]),frames:[...new Set(frames.map(x=>x[1]))]});
   }

   const wj=[];for(const facing of [1,-1]){
    const H=S.createStockMode22SasukePlayer({resources,loadingReceipts,rng:()=>.98});let duel=D.createLocalDuel({createActor:H.resetActor,mode:22,mode22Life:1});
    if(facing===-1){for(let i=0;i<200&&duel.p2.x-duel.p1.x>60;i++)duel=D.stepLocalDuel(duel,[{right:true},{}],{...H,trackQi:true});for(let i=0;i<80;i++){duel=D.stepLocalDuel(duel,[i===0?{dash:true,right:true}:{},{}],{...H,trackQi:true});if(duel.p1.frame===1&&duel.p1.active==="move")break;}}
    let started=false,walkDelta=null;const h=[],frames=[];
    for(let i=0;i<450;i++){const dx=duel.p2.x-duel.p1.x;const k=!started?Math.abs(dx)>(facing===1?65:48)?(dx>0?{right:true}:{left:true}):(duel.p1.pose==="idle"||facing===1&&duel.p1.pose==="walk")?{attack:true,up:true}:{}:{};
      const before=duel.p1;const priorEnergy=duel.p1.energy;duel=D.stepLocalDuel(duel,[k,{}],{...H,trackQi:true});if(duel.p1.energy<priorEnergy)throw Error("ordinary ground action spent stamina");if(!started&&duel.p1.active==="sasuke-up-j"&&before.pose==="walk")walkDelta=duel.p1.x-before.x;started ||= duel.p1.active==="sasuke-up-j";h.push(...duel.contacts);frames.push([duel.p1.frame,duel.p2.frame,duel.p1.steelBody,duel.p1.mode22DownJ?.shadow]);
      if(started&&duel.p1.active==="move"&&duel.p2.active==="move")break;
    }
    if(h.map(v=>v.hitVO.power).join()!=="30,30,30,80"||h.map(v=>v.sourceFrame).join()!=="312,320,329,341"||h.at(-1).hurtVelocity.x!==10*facing||h.some(v=>v.hurtVelocity.y!==0)||duel.p2.hp!==830||!frames.some(r=>r[1]===1046)||!frames.some(r=>r[1]===1079))throw Error("source W+J "+JSON.stringify({h,frames:frames.slice(-25)}));
    if(Math.abs(duel.p1.qi-38.9)>1e-8||Math.abs(duel.p2.qi-13.6)>1e-8)throw Error("W+J original Qi "+[duel.p1.qi,duel.p2.qi]);
    if(facing===1&&Math.abs(walkDelta-4)>1e-8)throw Error("W+J paid walk movement "+walkDelta);
    wj.push({facing,walkDelta,...economy(duel,38.9,13.6,"W+J",facing===1),hits:h.map(x=>[x.id,x.sourceFrame,x.hpAfter,x.hurtVelocity]),frames:[...new Set(frames.map(x=>x[1]))]});
   }

   const wjMiss={};{
    const H=S.createStockMode22SasukePlayer({resources,loadingReceipts,rng:()=>.98});let duel=D.createLocalDuel({createActor:H.resetActor,mode:22,mode22Life:1});
    let admitted=false,contacts=[];for(let i=0;i<150;i++){duel=D.stepLocalDuel(duel,[i===0?{up:true,attack:true}:{},{}],{...H,trackQi:true});admitted ||= duel.p1.active==="sasuke-up-j";contacts.push(...duel.contacts);if(admitted&&duel.p1.active==="move")break;}
    if(!admitted||contacts.length||duel.p1.qi!==10||duel.p2.hp!==1000)throw Error("W+J far miss "+JSON.stringify({admitted,contacts,qi:duel.p1.qi}));
    Object.assign(wjMiss,{hp:duel.p2.hp,qi:duel.p1.qi});
   }
   const fistFx=await import("./original-naruto-j1-fx.mjs"),steelFist=await fistFx.loadOriginalNarutoJ1Fx({expectedManifestSha256:"feec9939c19ee59917a74f9b1aa4f7b602f6f0986904d207b68bedea94bcf946"});
   const slashApi=await import("./original-first-j-fx.mjs"),slashFx=await slashApi.loadOriginalFirstJFx({expectedManifestSha256:"15716c483476b9aecbbe303b477e7b397a3e3de44a90958a181a02c26467b04b"});
   const steelSJ=[];for(const delay of [0,8]){
    const H=S.createStockMode22SasukePlayer({resources,loadingReceipts,rng:()=>.98});let duel=D.createLocalDuel({createActor:H.resetActor,mode:22,mode22Life:1});
    for(let i=0;i<220&&duel.p2.x-duel.p1.x>39;i++)duel=D.stepLocalDuel(duel,[{right:true},{}],{...H,trackQi:true});
    while(duel.p1.frame!==1)duel=D.stepLocalDuel(duel,[{},{}],{...H,trackQi:true});
    let hit=null;const media=S.createMode22SasukeUMedia(H.entry,{steelFist,slashFx});if(!media||S.createMode22SasukeUMedia(H.entry,{steelFist:{...steelFist},slashFx}))throw Error("fist receipt");
    for(let i=0;i<30&&!hit;i++){const previous=duel;duel=D.stepLocalDuel(duel,[i===0?{down:true,attack:true}:{},i===delay?{attack:true}:{}],{...H,trackQi:true});hit=duel.contacts.find(h=>h.attacker==="p2");media.advance(duel.animation,duel,previous);}
    if(!hit||delay===0&&(hit.kind!=="hit"||duel.p1.hp!==980||duel.p1.frame!==798||duel.p1.mode22DownJ!==null)||delay===8&&(hit.kind!=="steel"||duel.p1.hp!==987||duel.p1.energy!==92||duel.p1.frame<277||duel.p1.frame>=287||!duel.p1.mode22DownJ||duel.freeze!==24))throw Error("S+J steel boundary "+JSON.stringify({delay,hit,frame:duel.p1.frame,p1:duel.p1.hp,p2:duel.p2.hp,boundary:H.boundary()}));
    const witness=media.witness();if(delay===8){const c=document.createElement("canvas");c.width=1200;c.height=800;const ctx=c.getContext("2d");media.draw(ctx);if(witness.effects[0]?.source!==662||!witness.cues.includes(31)||!ctx.getImageData(0,0,1200,800).data.some((v,i)=>i%4===3&&v))throw Error("original steel fist effect "+JSON.stringify(witness));}
    const row=[delay,hit.kind,hit.sourceFrame,duel.p1.frame,duel.p1.hp,duel.p1.energy,duel.freeze,witness.effects[0]?.source??null,witness.cues];media.dispose();
    if(delay===8){for(let i=0;i<350;i++){duel=D.stepLocalDuel(duel,[{},{}],{...H,trackQi:true});if(duel.p1.active==="move"&&duel.p2.active==="move")break;}if(duel.p1.frame!==1||duel.p1.steelBody||duel.p1.mode22DownJ)throw Error("steel S+J recovery");}
    steelSJ.push(row);
   }
   steelFist.dispose();slashFx.dispose();
   const guardSJ=[];{
    const H=S.createStockMode22SasukePlayer({resources,loadingReceipts,rng:()=>.98});let duel=D.createLocalDuel({createActor:H.resetActor,mode:22,mode22Life:1});
    for(let i=0;i<200&&duel.p2.x-duel.p1.x>65;i++)duel=D.stepLocalDuel(duel,[{right:true},{}],{...H,trackQi:true});
    for(let i=0;i<40;i++){duel=D.stepLocalDuel(duel,[{down:true},{}],{...H,trackQi:true});if(duel.p1.frame===783&&duel.p1.defenseActive&&!duel.p1.defenseHiting)break;}
    if(duel.p1.frame!==783||!duel.p1.defenseActive)throw Error("warm guard missing");
    const pre=duel.p1;
    const down=await import("./stock-sasuke-down-j.mjs");const key={down:true,attack:true};
    if(down.enterSasukeDownJ(H.entry.mode22DownJ,{...pre,mode22GuardGrant:{}},key,{alive:true,grounded:true,mode22Entry:H.entry}))throw Error("copied guard admission");
    duel=D.stepLocalDuel(duel,[key,{}],{...H,trackQi:true});
    if(duel.p1.active!=="sasuke-down-j"||duel.p1.defenseActive||duel.p1.mode22GuardGrant!==null)throw Error("guard cancel failed "+duel.p1.frame);
    for(let i=0;i<350;i++){duel=D.stepLocalDuel(duel,[{},{}],{...H,trackQi:true});guardSJ.push(...duel.contacts);if(duel.p1.active==="move"&&duel.p2.active==="move")break;}
    if(guardSJ.map(h=>h.hitVO.power).join()!=="110"||duel.p2.hp!==890)throw Error("guard S+J contact "+JSON.stringify(guardSJ));economy(duel,28.7,8.8,"guard S+J");
   }
   const guardSU=[];{
    const H=S.createStockMode22SasukePlayer({resources,loadingReceipts,rng:()=>.98});let duel=D.createLocalDuel({createActor:H.resetActor,mode:22,mode22Life:1});
    for(let i=0;i<200&&duel.p2.x-duel.p1.x>85;i++)duel=D.stepLocalDuel(duel,[{right:true},{}],{...H,trackQi:true});
    for(let i=0;i<40;i++){duel=D.stepLocalDuel(duel,[{down:true},{}],{...H,trackQi:true});if(duel.p1.frame===783&&duel.p1.defenseActive&&!duel.p1.defenseHiting)break;}
    if(duel.p1.frame!==783||!duel.p1.defenseActive)throw Error("warm guard missing");
    const pre=duel.p1;
    const down=await import("./stock-sasuke-down-u.mjs");const key={down:true,skill:true};
    if(down.enterSasukeDownU(H.entry.mode22DownU,{...pre,mode22GuardGrant:{}},key,{alive:true,grounded:true,mode22Entry:H.entry}))throw Error("copied guard admission");
    duel=D.stepLocalDuel(duel,[key,{}],{...H,trackQi:true});
    if(duel.p1.active!=="sasuke-down-u"||duel.p1.defenseActive||duel.p1.mode22GuardGrant!==null)throw Error("guard cancel failed "+duel.p1.frame);
    for(let i=0;i<350;i++){duel=D.stepLocalDuel(duel,[{},{}],{...H,trackQi:true});guardSU.push(...duel.contacts);if(duel.p1.active==="move"&&duel.p2.active==="move")break;}
    if(guardSU.map(h=>h.hitVO.power).join()!=="70"||duel.p2.hp!==930)throw Error("guard S+U contact "+JSON.stringify(guardSU));economy(duel,21.9,5.6,"guard S+U");
   }
   const su=[];for(const facing of [1,-1]){
    const H=S.createStockMode22SasukePlayer({resources,loadingReceipts,rng:()=>.98});let duel=D.createLocalDuel({createActor:H.resetActor,mode:22,mode22Life:1});
    if(facing===-1){for(let i=0;i<200&&duel.p2.x-duel.p1.x>60;i++)duel=D.stepLocalDuel(duel,[{right:true},{}],{...H,trackQi:true});for(let i=0;i<80;i++){duel=D.stepLocalDuel(duel,[i===0?{dash:true,right:true}:{},{}],{...H,trackQi:true});if(duel.p1.frame===1&&duel.p1.active==="move")break;}}
    let started=false;const h=[],frames=[];
    for(let i=0;i<350;i++){
      const dx=duel.p2.x-duel.p1.x;const k=!started?Math.abs(dx)>92?(dx>0?{right:true}:{left:true}):{skill:true,down:true}:{};
      if(!started&&duel.p1.pose==="walk"&&Math.abs(dx)<=92){duel=D.stepLocalDuel(duel,[{},{}],{...H,trackQi:true});continue;}
      const priorEnergy=duel.p1.energy;duel=D.stepLocalDuel(duel,[k,{}],{...H,trackQi:true});if(duel.p1.energy<priorEnergy)throw Error("ordinary ground action spent stamina");started ||= duel.p1.active==="sasuke-down-u";h.push(...duel.contacts);frames.push([duel.p1.frame,duel.p2.frame,duel.p1.x,duel.p2.x,duel.p1.y,duel.p2.y]);
      if(started&&duel.p1.active==="move"&&duel.p2.active==="move")break;
    }
    if(h.length!==1||h[0].sourceFrame!==432||h[0].hitVO.power!==70||h[0].hitType!==9||h[0].hurtVelocity.x!==7*facing||h[0].hurtVelocity.y!==-13||duel.p2.hp!==930||frames.some(r=>r[1]===1046)||!frames.some(r=>r[1]===1040))throw Error("source S+U "+JSON.stringify(h));
    su.push({facing,...economy(duel,21.9,5.6,"S+U",facing===1),hits:h.map(x=>[x.id,x.sourceFrame,x.hpAfter,x.hurtVelocity]),frames:[...new Set(frames.map(x=>x[1]))],final:frames.at(-1)});
   }
   console.log(JSON.stringify(su));
   const wu=[];for(const facing of [1,-1]){
    const H=S.createStockMode22SasukePlayer({resources,loadingReceipts,rng:()=>.98});let duel=D.createLocalDuel({createActor:H.resetActor,mode:22,mode22Life:1});
    if(facing===-1){for(let i=0;i<200&&duel.p2.x-duel.p1.x>60;i++)duel=D.stepLocalDuel(duel,[{right:true},{}],{...H,trackQi:true});for(let i=0;i<80;i++){duel=D.stepLocalDuel(duel,[i===0?{dash:true,right:true}:{},{}],{...H,trackQi:true});if(duel.p1.frame===1&&duel.p1.active==="move")break;}}
    let started=false;const h=[],frames=[],motions=[],shade=[];
    for(let i=0;i<500;i++){
      const dx=duel.p2.x-duel.p1.x;const k=!started?Math.abs(dx)>67?(dx>0?{right:true}:{left:true}):{skill:true,up:true}:{};
      const priorEnergy=duel.p1.energy;duel=D.stepLocalDuel(duel,[k,{}],{...H,trackQi:true});if(duel.p1.energy<priorEnergy)throw Error("ordinary ground action spent stamina");started ||= duel.p1.active==="sasuke-up-u";h.push(...duel.contacts);if(duel.p1.mode22UpU?.motion)motions.push(duel.p1.mode22UpU.motion);if(duel.p1.mode22UpU?.shadow)shade.push(duel.p1.frame);frames.push([duel.p1.frame,duel.p2.frame,duel.p1.x,duel.p2.x,duel.p1.y,duel.p2.y]);
      if(started&&duel.p1.active==="move"&&duel.p2.active==="move")break;
    }
    if(!motions.some(m=>Math.abs(m.x-facing*13.6)<1e-8&&m.y===-8)||!shade.includes(456)||!shade.includes(472)||shade.includes(473)||h.map(x=>x.hitVO.power).join()!=="50,60"||h.some(x=>Math.sign(x.hurtVelocity.x)!==facing)||duel.p2.hp!==890||duel.p2.frame!==1||!frames.some(r=>r[1]===1046)||!frames.some(r=>r[1]===1079))throw Error("W+U source "+JSON.stringify({facing,h,final:frames.at(-1)}));
    wu.push({facing,...economy(duel,23.7,8.8,"W+U",facing===1),motions,shade:[...new Set(shade)],hits:h.map(x=>[x.id,x.sourceFrame,x.hpAfter,x.hurtVelocity]),frames:[...new Set(frames.map(x=>x[1]))],final:frames.at(-1)});
   }
   const wuCancel=[];for(const trigger of [383,384,388]){
    const H=S.createStockMode22SasukePlayer({resources,loadingReceipts,rng:()=>.98});let duel=D.createLocalDuel({createActor:H.resetActor,mode:22,mode22Life:1});
    let entered=false,requested=false,started=false;const hits=[],frames=[];
    for(let i=0;i<500;i++){
     let k=!started?{skill:true}:{};
     if(!requested&&duel.p1.active==="sasuke-ground-u"&&duel.p1.frame===trigger){requested=true;k={skill:true,up:true};}
     duel=D.stepLocalDuel(duel,[k,{}],{...H,trackQi:true});started ||= duel.p1.active==="sasuke-ground-u";
     entered ||= duel.p1.active==="sasuke-up-u";hits.push(...duel.contacts);frames.push([duel.p1.frame,duel.p2.frame,duel.p1.y]);
     if(requested&&duel.p1.active==="move"&&duel.p2.active==="move")break;
    }
    if(!requested||entered!==(trigger>=384)||hits.slice(0,2).map(h=>h.hitVO.power).join()!=="40,70")throw Error("WU cancellation "+JSON.stringify({trigger,entered,requested,hits}));
    wuCancel.push({trigger,entered,...economy(duel,entered?28.7:23.7,8.8,"U→W+U"),hits:hits.map(h=>[h.id,h.sourceFrame,h.hpAfter]),frames:[...new Set(frames.map(r=>r[0]))]});
   }
   console.log(JSON.stringify({wu,wuCancel}));
   const cancels=[];for(const frame of [202,203,209,210]){
    const H=S.createStockMode22SasukePlayer({resources,loadingReceipts,rng:()=>.98});let duel=D.createLocalDuel({createActor:H.resetActor,mode:22,mode22Life:1});let engaged=false,requested=false,entered=false,preX=null,entryDelta=null;const hits=[];
    for(let i=0;i<650;i++){
     if(Math.abs(duel.p1.x-duel.p2.x)<42)engaged=true;
     let k=!engaged?{right:true}:duel.p1.actionLabel==="砍2"?{}:!requested?{attack:true}:{};
     if(!requested&&duel.p1.actionLabel==="砍2"&&duel.p1.frame===frame){requested=true;preX=duel.p1.x;k={skill:true};}
     duel=D.stepLocalDuel(duel,[k,{}],{...H,trackQi:true});
     if(!entered&&duel.p1.active==="sasuke-ground-u")entryDelta=duel.p1.x-preX;entered ||= duel.p1.active==="sasuke-ground-u";hits.push(...duel.contacts);
     if(requested&&duel.p1.active==="move"&&duel.p2.active==="move")break;
    }
    const expected=frame===203?[20,30,30,70]:frame===209?[20,30,30,40,70]:[20,30,30];
    if(!requested||entered!==(frame===203||frame===209)||JSON.stringify(hits.map(h=>h.hitVO.power))!==JSON.stringify(expected))throw Error("J2 U window "+JSON.stringify({frame,entered,requested,hits:hits.map(h=>[h.sourceFrame,h.hpAfter,h.hitVO.power])}));
    if(entered&&Math.abs(entryDelta-(frame===203?.8:0))>1e-7)throw Error("J2 U old velocity "+JSON.stringify({frame,entryDelta}));
    cancels.push({frame,entered,entryDelta,...economy(duel,frame===203?30.5:frame===209?37.3:13.6,frame===203?12:frame===209?15.2:6.4,"J2→U"),hits:hits.map(h=>[h.sourceFrame,h.hpAfter,h.hurtVelocity])});
   }
   const upJApi=await import("./stock-sasuke-up-j.mjs"),wjCancels=[];for(const frame of [202,203,209,210]){
    const H=S.createStockMode22SasukePlayer({resources,loadingReceipts,rng:()=>.98});let duel=D.createLocalDuel({createActor:H.resetActor,mode:22,mode22Life:1});let engaged=false,requested=false,entered=false,preX=null,entryDelta=null;const hits=[];
    for(let i=0;i<650;i++){
     if(Math.abs(duel.p1.x-duel.p2.x)<42)engaged=true;
     let k=!engaged?{right:true}:duel.p1.actionLabel==="砍2"?{}:!requested?{attack:true}:{};
     if(!requested&&duel.p1.actionLabel==="砍2"&&duel.p1.frame===frame){requested=true;preX=duel.p1.x;k={attack:true,up:true};if(upJApi.enterSasukeUpJ(H.entry.mode22UpJ,duel.p1,k,{alive:true,grounded:true,j2:{...duel.p1.candidateJ}}))throw Error("forged J2 W+J grant");}
     duel=D.stepLocalDuel(duel,[k,{}],{...H,trackQi:true});
     if(!entered&&duel.p1.active==="sasuke-up-j")entryDelta=duel.p1.x-preX;entered ||= duel.p1.active==="sasuke-up-j";hits.push(...duel.contacts);
     if(requested&&duel.p1.active==="move"&&duel.p2.active==="move")break;
    }
    const expected=frame===203||frame===209?[20,30,30,30,30,30,80]:[20,30,30];
    if(!requested||entered!==(frame===203||frame===209)||JSON.stringify(hits.map(h=>h.hitVO.power))!==JSON.stringify(expected))throw Error("J2 W+J window "+JSON.stringify({frame,entered,requested,hits:hits.map(h=>[h.sourceFrame,h.hpAfter,h.hitVO.power])}));
    if(entered&&Math.abs(entryDelta-(frame===203?.8:0))>1e-7)throw Error("J2 W+J old velocity "+JSON.stringify({frame,entryDelta}));
    const qi=entered?[52.5,20]:[13.6,6.4];if(qi.some((v,i)=>Math.abs(v-[duel.p1.qi,duel.p2.qi][i])>1e-8))throw Error("J2 W+J source Qi "+[duel.p1.qi,duel.p2.qi]);
    wjCancels.push({frame,entered,entryDelta,qi,hits:hits.map(h=>[h.sourceFrame,h.hpAfter,h.hurtVelocity])});
   }
   const downJApi=await import("./stock-sasuke-down-j.mjs"),sjCancels=[];for(const frame of [232,233,239,240]){
    const H=S.createStockMode22SasukePlayer({resources,loadingReceipts,rng:()=>.98});let duel=D.createLocalDuel({createActor:H.resetActor,mode:22,mode22Life:1});let engaged=false,requested=false,entered=false,preX=null,entryDelta=null;const hits=[];
    for(let i=0;i<650;i++){
     if(Math.abs(duel.p1.x-duel.p2.x)<42)engaged=true;
     let k=!engaged?{right:true}:duel.p1.actionLabel==="砍3"?{}:!requested?{attack:true}:{};
     if(!requested&&duel.p1.actionLabel==="砍3"&&duel.p1.frame===frame){requested=true;preX=duel.p1.x;k={attack:true,down:true};if(downJApi.enterSasukeDownJ(H.entry.mode22DownJ,duel.p1,k,{alive:true,grounded:true,j3:{...duel.p1.candidateJ}}))throw Error("forged J3 S+J grant");}
     duel=D.stepLocalDuel(duel,[k,{}],{...H,trackQi:true});
     if(!entered&&duel.p1.active==="sasuke-down-j")entryDelta=duel.p1.x-preX;entered ||= duel.p1.active==="sasuke-down-j";hits.push(...duel.contacts);
     if(requested&&duel.p1.active==="move"&&duel.p2.active==="move")break;
    }
    const expected=frame===233||frame===239?[20,30,30,80,110]:[20,30,30,80];
    if(!requested||entered!==(frame===233||frame===239)||JSON.stringify(hits.map(h=>h.hitVO.power))!==JSON.stringify(expected))throw Error("J3 S+J window "+JSON.stringify({frame,entered,requested,hits:hits.map(h=>[h.sourceFrame,h.hpAfter,h.hitVO.power])}));
    if(entered&&(Math.abs(entryDelta)>1e-7||hits.at(-1).sourceFrame!==(frame===233?279:281)))throw Error("J3 S+J original marker/old velocity "+JSON.stringify({frame,entryDelta,hit:hits.at(-1)}));
    const qi=entered?[55.9,21.6]:[27.2,12.8];if(qi.some((v,i)=>Math.abs(v-[duel.p1.qi,duel.p2.qi][i])>1e-8))throw Error("J3 S+J source Qi "+[duel.p1.qi,duel.p2.qi]);
    sjCancels.push({frame,entered,entryDelta,qi,hits:hits.map(h=>[h.sourceFrame,h.hpAfter,h.hurtVelocity])});
   }
   const interruptions=[];for(const trigger of [126,128,130]){
    const H=S.createStockMode22SasukePlayer({resources,loadingReceipts,rng:()=>.98});let duel=D.createLocalDuel({createActor:H.resetActor,mode:22,mode22Life:1});
    for(let i=0;i<280&&duel.p2.x-duel.p1.x>40;i++)duel=D.stepLocalDuel(duel,[{right:true},{}],{...H,trackQi:true});
    let request=false,wasU=false;
    for(let i=0;i<100;i++){
     let k={};if(!request&&duel.p2.frame>=trigger&&duel.p2.active==="attack"){request=true;k={skill:true};}
     duel=D.stepLocalDuel(duel,[k,{attack:true}],{...H,trackQi:true});
     wasU ||= duel.p1.active==="sasuke-ground-u";
     if(wasU&&duel.contacts.some(h=>h.attacker==="p2")){interruptions.push([trigger,duel.p1.frame,duel.p1.hp,duel.p1.mode22GroundU]);break;}
    }
   }
   if(!interruptions.length||interruptions.some(r=>r[1]!==798||r[2]!==980||r[3]!==null))throw Error("U guard interrupt "+JSON.stringify(interruptions));
   console.log(JSON.stringify({us,cancels,interruptions}));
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
   const chainHits=[],chainFrames=[],chainSounds=[],chainEconomy=[];let engaged=false,third=false;
   for(let i=0;i<500;i++){
    const dx=cs.p2.x-cs.p1.x;if(dx<42)engaged=true;
    const k=!engaged?{right:true}:!third?{attack:true}:{};
    cs=D.stepLocalDuel(cs,[k,{}],{...chain,trackQi:true});
    if(cs.p1.actionLabel==="砍3")third=true;
    chainFrames.push([cs.p1.actionLabel,cs.p1.frame]);
    if(cs.animation&&cs.p1.candidateJ?.soundId)chainSounds.push(cs.p1.candidateJ.soundId);
    chainHits.push(...cs.contacts);if(cs.contacts.length){const damage=1000-cs.p2.hp;chainEconomy.push({damage,...economy(cs,damage*.17,damage*.08,"J chain")});}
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
   const chainDeaths=[];
   for(const goal of [{id:"k2",start:60,before:10,frames:[198,199]},{id:"k3",start:160,before:80,frames:[230,231,232]}]){
    const H=S.createStockMode22SasukePlayer({resources,loadingReceipts,rng:()=>.98});let duel=D.createLocalDuel({createActor:H.resetActor,mode:22,mode22Life:.5});
    const hitRows=[];let combo=null;
    for(let i=0;i<8000&&duel.phase!=="ko-result";i++){
     let k={},d=duel.p2.x-duel.p1.x;
     if(duel.p1.active==="candidate-j")k=combo&&duel.p1.actionLabel!=="砍3"?{attack:true}:{};
     else if(duel.p1.active==="move"&&duel.p2.active==="move"){
      if(Math.abs(d)>42)k=d>0?{right:true}:{left:true};
      else{combo=duel.p2.hp>180||duel.p2.hp===goal.start;k={attack:true};}
     }
     duel=D.stepLocalDuel(duel,[k,{}],{...H,trackQi:true,allowOrdinaryGroundKo:true});
     hitRows.push(...duel.contacts);
    }
    const fatal=hitRows.at(-1);
    if(!Q.ownsStockMode22SasukeGroundKo(duel.ko,resources)||duel.ko.result.winner!==1||fatal.id!==goal.id||!goal.frames.includes(fatal.sourceFrame)||fatal.hpBefore!==goal.before||fatal.hpAfter!==0||duel.ko.initialHold!==18||duel.ko.landOn!==19)throw Error("chain KO missing "+JSON.stringify({goal,hits:hitRows.map(h=>[h.id,h.sourceFrame,h.hpAfter]),phase:duel.phase,boundary:H.boundary(),death:duel.ko}));
    let death=duel.ko;const frames=[death.frame],events=[];
    while(death.phase!=="dead"){const n=Q.advanceStockGroundJDeath(death,{animationTick:true,grounded:true});death=n.state;frames.push(death.frame);events.push(...n.events.map(e=>e.type));}
    if(!frames.includes(1061)||!frames.includes(1070)||!events.includes("death-voice")||!events.includes("dead"))throw Error("chain ground death sequence");
    chainDeaths.push({goal:goal.id,hits:hitRows.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter]),hold:duel.ko.initialHold,frames:[...new Set(frames)],events});
   }
   const guards=[];{
    const H=S.createStockMode22SasukePlayer({resources,loadingReceipts,rng:()=>.98});let duel=D.createLocalDuel({createActor:H.resetActor,mode:22,mode22Life:1});
    for(let i=0;i<14000&&!guards.some(h=>h.kind==="break");i++){
     const d=duel.p1.x-duel.p2.x,k=duel.p2.active==="attack"?{}:Math.abs(d)>42?(d>0?{right:true}:{left:true}):{attack:true};
     duel=D.stepLocalDuel(duel,[{down:true},k],{...H,trackQi:true,allowOrdinaryGroundKo:true});
     guards.push(...duel.contacts);
    }
    const first=guards[0],br=guards.find(h=>h.kind==="break");
    if(first?.kind!=="block"||first.hpBefore!==1000||first.hpAfter!==999||first.energyBefore!==100||first.energyAfter!==96||first.holdAnimation!==5||!br||br.energyBefore>=4||br.energyAfter!==0||br.hpBefore-br.hpAfter!==3||br.holdAnimation!==42||duel.p1.frame!==798||duel.p1.hurtHold!==42||duel.freeze!==30)throw Error("native guard "+JSON.stringify({guards:guards.map(h=>[h.kind,h.hpAfter,h.energyBefore,h.energyAfter]),last:[duel.p1.frame,duel.p1.hurtHold,duel.freeze],boundary:H.boundary()}));
   }
   const rear=[];{
    const H=S.createStockMode22SasukePlayer({resources,loadingReceipts,rng:()=>.98});let duel=D.createLocalDuel({createActor:H.resetActor,mode:22,mode22Life:1});
    for(let i=0;i<600&&!rear.length;i++){
     const d=duel.p1.x-duel.p2.x,k=duel.p2.active==="attack"?{}:Math.abs(d)>42?(d>0?{right:true}:{left:true}):{attack:true};
     duel=D.stepLocalDuel(duel,[{down:true,left:true},k],{...H,trackQi:true,allowOrdinaryGroundKo:true});
     rear.push(...duel.contacts);
    }
    if(rear[0]?.kind!=="hit"||rear[0].hpAfter!==980||duel.p1.energy!==100||duel.p1.frame!==798||duel.p1.defenseActive)throw Error("rear defense must not block "+JSON.stringify(rear));
   }
   const dashApi=await import("./stock-ground-dash.mjs");const dashRuns=[];for(const facing of [1,-1]){
    const H=S.createStockMode22SasukePlayer({resources,loadingReceipts,rng:()=>.98}),media=S.createMode22SasukeDashMedia(H.entry);let duel=D.createLocalDuel({createActor:H.resetActor,mode:22,mode22Life:1});
    const x=duel.p1.x,rows=[],events=[],shadow=[];let started=false;
    if(dashApi.stepMode22SasukeGroundDash({...H.entry},duel.p1,duel.p2,{dash:true},{mode:22,stage:duel.stage,camera:duel.camera,animation:true,actionEnabled:true}))throw Error("copied original dash entry admitted");
    for(let i=0;i<160;i++){
     const prev=duel;duel=D.stepLocalDuel(duel,[i===0?{dash:true,...(facing===1?{right:true}:{left:true})}:{},{}],{...H,trackQi:true,allowOrdinaryGroundKo:true});
     media.advance(duel.animation,prev.p1);media.consume(duel.p1.mode22Dash);media.drawShadows(ctx);media.drawDust(ctx);
     const r=duel.p1.mode22Dash;if(r&&r!==prev.p1.mode22Dash){if(!dashApi.isMode22SasukeGroundDashReceipt(r,H.entry)||dashApi.isMode22SasukeGroundDashReceipt({...r},H.entry)||dashApi.isMode22SasukeGroundDashReceipt(r,{...H.entry}))throw Error("forged dash receipt");events.push(...r.events.map(e=>[e.type,e.frame,e.seat]));}
     rows.push([duel.p1.frame,duel.p1.energy,duel.p1.vecX,duel.p1.isCross]);shadow.push(...media.witness().shadow.paintOrder);
     if(duel.p1.active==="dash")started=true;
     if(started&&duel.p1.frame===1&&duel.p1.active==="move")break;
    }
    if(events.map(e=>e[1]).join()!=="32,33,44,47"||events.some(e=>e[2]!==1)||!rows.some(r=>r[0]===33&&Math.abs(r[2]-18.4*facing)<1e-9&&r[3])||!rows.some(r=>r[0]===44&&!r[3])||duel.p1.energy!==80||shadow.length===0||Math.abs(Math.abs(duel.p1.x-x)-216.2)>1e-7)throw Error("native dash "+JSON.stringify({facing,events,final:duel.p1.x-x,rows,shadow:shadow.length}));
    dashRuns.push({facing,delta:duel.p1.x-x,events,energy:duel.p1.energy,shadows:shadow.length,pcm:[H.entry.dash.audio.length,H.entry.dash.audio.sampleRate,H.entry.dash.audio.numberOfChannels]});
    media.dispose();
   }
   const cross={};{
    const H=S.createStockMode22SasukePlayer({resources,loadingReceipts,rng:()=>.98});let duel=D.createLocalDuel({createActor:H.resetActor,mode:22,mode22Life:1});
    for(let i=0;i<200&&duel.p2.x-duel.p1.x>60;i++)duel=D.stepLocalDuel(duel,[{right:true},{}],{...H,trackQi:true});
    const before=[duel.p1.x,duel.p2.x];let crossed=false;
    for(let i=0;i<80;i++){duel=D.stepLocalDuel(duel,[i===0?{dash:true,right:true}:{},{}],{...H,trackQi:true});
     if(duel.p1.isCross&&duel.p1.x>duel.p2.x)crossed=true;
     if(duel.p1.frame===1&&duel.p1.active==="move")break;
    }
    if(!crossed||!(duel.p1.x>duel.p2.x)||duel.p1.hp!==1000||duel.p2.hp!==1000||duel.p1.energy!==80)throw Error("cross lane "+JSON.stringify({before,after:[duel.p1.x,duel.p2.x],crossed}));
    Object.assign(cross,{before,after:[duel.p1.x,duel.p2.x],hp:[duel.p1.hp,duel.p2.hp]});
   }
   const dashBreak={energy:[],contact:null};{
    const H=S.createStockMode22SasukePlayer({resources,loadingReceipts,rng:()=>.98});let duel=D.createLocalDuel({createActor:H.resetActor,mode:22,mode22Life:1});
    for(const facing of [-1,1,-1,1,1]){
     let launched=false;
     for(let i=0;i<120;i++){
      duel=D.stepLocalDuel(duel,[i===0?{dash:true,...(facing===1?{right:true}:{left:true})}:{},{}],{...H,trackQi:true,allowOrdinaryGroundKo:true});
      if(duel.p1.active==="dash")launched=true;if(launched&&duel.p1.active==="move"&&duel.p1.frame===1)break;
     }
     dashBreak.energy.push(duel.p1.energy);
    }
    if(dashBreak.energy.join()!=="80,60,40,20,0")throw Error("dash stamina "+dashBreak.energy);
    for(let i=0;i<120&&!dashBreak.contact;i++){
     const d=duel.p1.x-duel.p2.x,k=duel.p2.active==="attack"?{}:Math.abs(d)>42?(d>0?{right:true}:{left:true}):{attack:true};
     duel=D.stepLocalDuel(duel,[{down:true},k],{...H,trackQi:true,allowOrdinaryGroundKo:true});
     dashBreak.contact=duel.contacts.find(h=>h.kind==="break");
    }
    if(!dashBreak.contact||dashBreak.contact.energyBefore>=4||dashBreak.contact.hpAfter!==997||duel.p1.frame!==798||duel.freeze!==30)throw Error("dash-to-break "+JSON.stringify({energy:dashBreak.energy,actor:duel.p1,enemy:duel.p2,contact:dashBreak.contact}));
   }
   cardArt.dispose?.();fx.dispose?.();
   return {us,sj,wj,wjMiss,wjCancels,sjCancels,steelSJ,guardSJ:guardSJ.map(h=>[h.id,h.sourceFrame,h.hpAfter]),guardSU:guardSU.map(h=>[h.id,h.sourceFrame,h.hpAfter]),su,wu,wuCancel,cancels,hits:hits.map(x=>[x.attacker,x.sourceFrame,x.hpBefore,x.hpAfter]),hurt:[...new Set(snap)],cpu:h.cpu.read(),victory:poses.filter(v=>v[0]===969||v[0]===991),voices,deaths,presentations,chainDeaths,dashRuns,cross,dashBreak:{energy:dashBreak.energy,contact:[dashBreak.contact.sourceFrame,dashBreak.contact.hpBefore,dashBreak.contact.hpAfter,dashBreak.contact.energyBefore]},rear:rear.map(g=>[g.kind,g.sourceFrame,g.hpAfter]),guard:[guards[0],guards.at(-1)].map(g=>[g.kind,g.hpBefore,g.hpAfter,g.energyBefore,g.energyAfter,g.holdAnimation]),chain:chainHits.map(h=>[h.id,h.sourceFrame,h.hpAfter]),chainSounds,chainEconomy};
  }finally{resources?.dispose();}
 });
 assert(out.hits.some(x=>x[0]==="p1"));assert(out.hits.some(x=>x[0]==="p2"));assert.deepEqual(out.hurt.slice(0,8),[798,799,800,801,802,803,804,805]);assert.equal(out.cpu.sourceLevel,6);
 console.log(JSON.stringify(out));
}finally{await b.close();}
