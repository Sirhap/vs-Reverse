// Source component only: deliberately enumerate original R2 pool outcomes.
// No runtime played match, scripted victory, or natural-route claim.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const url=new URL(process.env.BVN_PREVIEW_URL);assert(['localhost','127.0.0.1'].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:'block'});
 await page.goto(new URL('core/stock-arcade-mission.mjs',url).href);
 const output=await page.evaluate(async()=>{
   const m=await import('./stock-arcade-mission.mjs'),api=await import('./original-arcade-bleach-second-resources.mjs');
   const {loadOriginalLoadingCatalog}=await import('./original-loading-catalog.mjs');
   const {findOriginalWalkCell}=await import('./original-walk-pack.mjs'),{findOriginalFirstJCell}=await import('./original-first-j-pack.mjs'),{findOriginalLocal2pCell}=await import('./original-local-2p-pack.mjs');
   const {readStockFirstJFrame,readStockFirstJHitVO}=await import('./stock-first-j.mjs');
   const {createStockRukiaWalk,readStockRukiaWalkBody}=await import('./stock-rukia-walk.mjs');
   const {STOCK_RUKIA_J1}=await import('./stock-rukia-j1.mjs');
   const {findOriginalKonActorCell}=await import('./original-kon-actor.mjs'),{getOriginalKonAudioBuffers}=await import('./original-kon-audio.mjs');
   const {getOriginalFightBgmBuffer}=await import('./original-stock-fight-bgm.mjs');
   const {isVerifiedOriginalFirstJFx}=await import('./original-first-j-fx.mjs');
   const {findOriginalIntroActorRow}=await import('./original-intro-actors.mjs');
   const {findOriginalWinnerActorRow}=await import('./original-winner-actors.mjs');
   const {isVerifiedOriginalGroundKoArt}=await import('./original-ground-ko-art.mjs');
   const assert=(ok,msg)=>{if(!ok)throw Error(msg);};
   const catalog=await m.loadOriginalArcadeMission(),loadingCatalog=await loadOriginalLoadingCatalog(); assert(catalog&&loadingCatalog,'signed catalogs');
   const selection={comicType:1,p1:'naruto',assist:'kon',keyMode:1,aiLevel:1};
   const original=()=>m.createStockSingleArcade(catalog,selection,()=>0);
   const next=roll=>m.advanceStockArcadeStage(m.noteStockArcadeResult(original(),{winner:1}),{},()=>roll);
   const load=(mission,job,options={})=>api.loadOriginalArcadeBleachSecondResource({mission,catalog:loadingCatalog,job,...options});
   const verify=(record,mission,job)=>api.ownsOriginalArcadeBleachSecondResource(record,mission,job);
   const canvas=new OffscreenCanvas(300,200),ctx=canvas.getContext('2d');
   function visible(draw){ctx.clearRect(0,0,300,200);assert(draw()!==false,'source draw rejected');return ctx.getImageData(0,0,300,200).data.some((v,i)=>i%4===3&&v>0);}
   function cel(image,row){assert(image&&row,'missing source cel');return visible(()=>ctx.drawImage(image,row.sx,row.sy,row.sw,row.sh,120,80,row.sw,row.sh));}
   const rows=[];
   for(const [roll,id] of [[0,'ichigo'],[.5,'rukia'],[.99,'renji']]){
     const mission=next(roll),job={kind:'fighter',id,seat:2};assert(mission.p2.fighter===id,'original draw');
     for(const invalid of [{...job,id:'chad'},{...job,seat:1}])assert(await load(mission,invalid)===null,'wrong fighter or seat');
     assert(await load({...mission},job)===null,'copied mission rejected');
     const fighter=await load(mission,job);assert(fighter&&verify(fighter,mission,job),'verified enemy '+id);
     const art=fighter.pack,source={id,draw:[]};
     assert(!verify({...fighter},mission,job),'copied receipt rejected');
     if(id==='ichigo'){
       source.root=642;source.frames=[1,10,131,777];source.hit=readStockFirstJHitVO(id);
       const body=readStockFirstJFrame(id,1).body,attack=readStockFirstJFrame(id,131).attack;assert(body.width>0&&attack.width>0&&source.hit.power===40,'actual Ichigo geometry');
       source.draw=[cel(art.walk.images[id],findOriginalWalkCell(art.walk,id,'stand',1)),cel(art.walk.images[id],findOriginalWalkCell(art.walk,id,'walk',10)),cel(art.basic.images[id],findOriginalFirstJCell(art.basic,id,'attack',131)),cel(art.reciprocal.images[id],findOriginalLocal2pCell(art.reciprocal,id,'hurt',777))];
       // These separate source packs already exist as common fight media;
       // checking them here is not a second enemy-loading authorization.
       const {arcadeFirstJFx:fx,arcadeIntro:intro,arcadeKo:ko,arcadeWinner:winner}=art;
       assert(isVerifiedOriginalFirstJFx(fx)&&fx.audio.swing.length===8064&&fx.audio.hit.length===7423,'Ichigo original Type1 cues');
       assert(isVerifiedOriginalGroundKoArt(ko),'Ichigo signed KO source');
       source.j1Pcm=fx.audio.swing.length;source.koWinnerFrames=[805,814,941];
       source.draw.push(cel(intro.images[id],findOriginalIntroActorRow(intro,id,861)),cel(ko.images[id],ko.actor[id].find(r=>r.frame===805)),cel(ko.images[id],ko.actor[id].find(r=>r.frame===814)),cel(winner.images[id],findOriginalWinnerActorRow(winner,id,941,0)));
       assert(art.arcadeWinnerAudio?.audio?.[535]?.length===58204,'Ichigo original winner voice');
     }else if(id==='rukia'){
       const r=art.rukia;source.root=art.rukiaIntro.actor;source.frames=[1,10,151,854];source.hit=STOCK_RUKIA_J1.hitVO;
       assert(source.root===499&&readStockRukiaWalkBody(createStockRukiaWalk({x:150,y:145,facing:-1})).w>0&&STOCK_RUKIA_J1.attack.width>0&&source.hit.power===30,'actual Rukia geometry');
       source.draw=[cel(r.walk.image,r.walk.find('stand',1)),cel(r.walk.image,r.walk.find('walk',10)),cel(r.attack.image,r.attack.find('attack',151)),cel(r.hurt.image,r.hurt.find('hurt',854)),visible(()=>art.rukiaIntro.draw(ctx,{frame:936,x:150,y:145,facing:-1}))];
       const j1=art.rukiaJ1Audio;assert(j1?.length===8064,'Rukia original F153 sound');source.j1Pcm=j1.length;
       const reactions=art.rukiaReactions;assert(reactions,'Rukia complete own terminal source required');
       const {isOriginalRukiaReactions}=await import('./original-stock-rukia-reactions.mjs');
       assert(isOriginalRukiaReactions(reactions),'signed Rukia terminal pack');
       for(const [frame,child] of [[867,1],[867,10],[872,0],[882,0],[891,0],[1016,0],[1018,0],[1038,1],[1038,6]]){
         source.draw.push(visible(()=>reactions.draw(ctx,{frame,child,x:150,y:145,facing:-1})));
       }
       assert(reactions.row(867,1).shape===416&&reactions.row(867,10).shape===424&&reactions.row(882,0).shape===429&&reactions.row(891,0).shape===431,'original distinct fly/bounce/down cels');
       assert(reactions.row(1038,1).shape===483&&reactions.row(1038,3).shape===483&&reactions.row(1038,4).shape===485&&reactions.row(1038,6).shape===485,'source six held children');
       assert(reactions.row(900,0)===null&&reactions.row(1046,0)===null&&reactions.row(1038,0)===null,'no living getup/lose/false held child');
       assert(reactions.sound(1018)?.length===108288&&reactions.sound(1018)?.sampleRate===44100&&reactions.sound(1018)?.numberOfChannels===2&&reactions.sound(1017)===null&&reactions.voice('die')?.length===17280,'exact Rukia original winner/death PCM');
       source.koWinnerFrames=[867,872,882,891,1016,1038];source.winPcm=reactions.sound(1018).length;
     }else{
       const e=art.stageTwo;source.root=696;source.frames=[1,10,135,1035];
       assert(e.body({frame:1,x:150,y:145,facing:-1}).width>0&&e.firstJ.attackArea(135,150,145,-1).width>0,'Renji body/contact marker');
       source.draw=[visible(()=>e.draw(ctx,{frame:1,child:2,x:150,y:145,facing:-1})),visible(()=>e.draw(ctx,{frame:10,x:150,y:145,facing:-1})),visible(()=>e.firstJ.draw(ctx,135,150,145,-1)),visible(()=>e.reactions.draw(ctx,1035,150,145,-1)),visible(()=>e.draw(ctx,{frame:1125,x:150,y:145,facing:-1})),visible(()=>e.reactions.draw(ctx,1063,150,145,-1)),visible(()=>e.reactions.draw(ctx,1072,150,145,-1)),visible(()=>e.reactions.draw(ctx,1205,150,145,-1))];
       source.koWinnerFrames=[1063,1072,1205];assert(e.reactions.sound(1208)?.length===171648&&e.reactions.voice('die')?.length===18432,'Renji original winner/death PCM');
       const cue=e.firstJ.sound(135);assert(cue?.length===8064,'Renji actual F135 PCM');source.j1Pcm=cue.length;
     }
     assert(source.draw.every(Boolean),'all authored body cels drawn');
     const leftJob={kind:'assist',id:'kon',seat:1},rightJob={kind:'assist',id:'kon',seat:2},mapJob={kind:'map',id:'xianshi',seat:null},musicJob={kind:'fight-bgm',id:null,seat:null};
     const [left,right,map]=await Promise.all([load(mission,leftJob),load(mission,rightJob),load(mission,mapJob)]);
     assert(verify(left,mission,leftJob)&&verify(right,mission,rightJob)&&verify(map,mission,mapJob),'signed original fixed jobs');
     assert(!verify(left,mission,rightJob)&&!verify(right,mission,leftJob),'same ID different seats');
     for(const key of ['actor','audio','effects','buff'])assert(left.pack[key]!==right.pack[key],'same-ID resource alias '+key);
     assert(left.pack.actor.image!==right.pack.actor.image,'distinct Kon image');
     const cues=getOriginalKonAudioBuffers(left.pack.audio),other=getOriginalKonAudioBuffers(right.pack.audio);
     assert(Object.keys(cues).every(k=>cues[k]!==other[k]&&cues[k].length===other[k].length),'distinct original Kon PCM');
     assert(cel(left.pack.actor.image,findOriginalKonActorCell(left.pack.actor,37))&&cel(right.pack.actor.image,findOriginalKonActorCell(right.pack.actor,37)),'both independent original Kon draw');
     assert(map.pack.scene==='xianshi'&&map.pack.stage.floors.length===2&&map.pack.stage.p1pos.x===374.1&&map.pack.stage.p2pos.x===637.1,'actual map geometry');
     assert(await load(mission,musicJob,{mapRecord:{...map}})===null,'BGM requires original map record');
     const bgm=await load(mission,musicJob,{mapRecord:map});assert(verify(bgm,mission,musicJob),'signed three source tracks');
     const tracks=bgm.pack.map(t=>[t.id,t.url,t.rate,t.frames,t.sampleRate]);
     assert(tracks[0][0]==='naruto'&&tracks[1][0]===id&&tracks[2][0]==='map','original track order');
     assert(bgm.pack.every(t=>getOriginalFightBgmBuffer(t)?.length===t.frames),'decoded original PCM, no playback');
     left.dispose();assert(!verify(left,mission,leftJob)&&verify(right,mission,rightJob),'independent assist disposal');
     m.noteStockArcadeResult(mission,{winner:1});assert(!verify(fighter,mission,job)&&!verify(right,mission,rightJob)&&!verify(bgm,mission,musicJob),'settled stage invalidates resource proof');
     assert(await load(mission,job)===null,'no stale resource admission');
     for(const record of [fighter,right,map,bgm])record.dispose();
     if(id==='rukia')assert(art.rukiaReactions.row(891,0)===null&&art.rukiaReactions.voice('die')===null,'disposed Rukia pack cannot render or voice');
     rows.push({id,source,tracks,map:'xianshi',sameIdKonIsolation:true});
   }
   return rows;
 });
 assert.equal(output.length,3);
 const coldResults=[];
 for(const [id,roll,resource] of [['renji',.99,'stock-renji-j1/actor.png'],['rukia',.5,'stock-rukia-reactions/actor.png']]){
   const cold=await browser.newPage({serviceWorkers:'block'});let requests=0;
   await cold.route('**/assets/'+resource,r=>{requests++;return r.abort();});
   await cold.goto(new URL('core/stock-arcade-mission.mjs',url).href);
   const denied=await cold.evaluate(async roll=>{
     const m=await import('./stock-arcade-mission.mjs'),api=await import('./original-arcade-bleach-second-resources.mjs');
     const c=await m.loadOriginalArcadeMission(),first=m.createStockSingleArcade(c,{comicType:1,p1:'naruto',assist:'kon'},()=>0);
     const mission=m.advanceStockArcadeStage(m.noteStockArcadeResult(first,{winner:1}),{},()=>roll);
     return [mission.p2.fighter,await api.loadOriginalArcadeBleachSecondResource({mission,job:{kind:'fighter',id:mission.p2.fighter,seat:2}})===null];
   },roll);
   assert(requests>0);assert.deepEqual(denied,[id,true]);await cold.close();coldResults.push({resource,requests,denied});
 }
 console.log(JSON.stringify({componentOnly:true,rows:output,cold:coldResults}));
}finally{await browser.close();}
