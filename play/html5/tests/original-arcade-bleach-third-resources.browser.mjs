// Source component: explicitly enumerate the three original R3 possibilities.
// No actual combat, result receipt, or natural route claim.
import assert from 'node:assert/strict';import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const url=new URL(process.env.BVN_PREVIEW_URL);assert(['localhost','127.0.0.1'].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:'block'}),external=[];
 await page.route('**/*',r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await page.goto(new URL('core/stock-arcade-mission.mjs',url).href);
 const rows=await page.evaluate(async()=>{
  const m=await import('./stock-arcade-mission.mjs'),api=await import('./original-arcade-bleach-third-resources.mjs');
  const {loadOriginalLoadingCatalog}=await import('./original-loading-catalog.mjs');
  const {findOriginalKonActorCell}=await import('./original-kon-actor.mjs');
  const {getOriginalFightBgmBuffer}=await import('./original-stock-fight-bgm.mjs');
  const {isOriginalRukiaShikaiReactions}=await import('./original-stock-rukia-shikai-reactions.mjs');
  const {isOriginalArcadeSecondFighter}=await import('./original-arcade-second-stage.mjs');
  const {isOriginalArcadeCandidateDash}=await import('./original-arcade-candidate-dash.mjs');
  const ok=(value,label)=>{if(!value)throw Error(label);};
  const catalog=await m.loadOriginalArcadeMission(),loading=await loadOriginalLoadingCatalog();ok(catalog&&loading,'signed catalogs');
  const make=roll=>{let s=m.createStockSingleArcade(catalog,{comicType:1,p1:'naruto',assist:'kon',aiLevel:1,keyMode:1},()=>0);s=m.advanceStockArcadeStage(m.noteStockArcadeResult(s,{winner:1}),{},()=>0);return m.advanceStockArcadeStage(m.noteStockArcadeResult(s,{winner:1}),{},()=>roll);};
  const load=(mission,job,options={})=>api.loadOriginalArcadeBleachThirdResource({mission,catalog:loading,job,...options}),owns=api.ownsOriginalArcadeBleachThirdResource;
  const ctx=new OffscreenCanvas(300,260).getContext('2d');
  function ink(draw){ctx.clearRect(0,0,300,260);ok(draw()!==false,'source draw rejected');return ctx.getImageData(0,0,300,260).data.some((v,i)=>i%4===3&&v>0);}
  function cel(image,row){ok(image&&row,'missing source cel');return ink(()=>ctx.drawImage(image,row.sx,row.sy,row.sw,row.sh,120,80,row.sw,row.sh));}
  async function pcm(buffer){ok(buffer,'missing original PCM');const c=new OfflineAudioContext(buffer.numberOfChannels,buffer.length,buffer.sampleRate),s=c.createBufferSource();s.buffer=buffer;s.connect(c.destination);s.start();const out=await c.startRendering();return [out.length,out.sampleRate,out.numberOfChannels,Array.from({length:out.numberOfChannels},(_,i)=>out.getChannelData(i).some(x=>Math.abs(x)>.005)).every(Boolean)];}
  const reports=[];
  for(const [roll,id] of [[0,'ichigo_wanjie'],[.5,'rukia_shijie'],[.99,'byakuya']]){
   const mission=make(roll),fighterJob={kind:'fighter',id,seat:2},konJob={kind:'assist',id:'kon',seat:1},uryuuJob={kind:'assist',id:'uryuu',seat:2},mapJob={kind:'map',id:'liuhunjie',seat:null},bgmJob={kind:'fight-bgm',id:null,seat:null};
   ok(mission.p2.fighter===id&&mission.enemyPool.length===3,'original draw');
   for(const bad of [{...fighterJob,id:'ichigo'},{...fighterJob,seat:1},{...konJob,seat:2},{...uryuuJob,seat:1},{...mapJob,id:'xianshi'}])ok(await load(mission,bad)===null,'wrong job');
   ok(await load({...mission},fighterJob)===null,'copied mission');
   const stopped=new AbortController();stopped.abort();ok(await load(mission,fighterJob,{signal:stopped.signal})===null,'aborted');
   const fighter=await load(mission,fighterJob);ok(owns(fighter,mission,fighterJob),'stage enemy '+id);
   ok(!owns({...fighter},mission,fighterJob)&&!owns(fighter,make(roll),fighterJob),'cloned record/cross run');
   const p=fighter.pack,draw=[],sounds=[];let frames,actor;
   if(id==='ichigo_wanjie'||id==='byakuya'){
     const bankai=id==='ichigo_wanjie';actor=bankai?1168:640;
     const entry=p.stageTwo;ok(isOriginalArcadeSecondFighter(entry,id)&&isOriginalArcadeCandidateDash(entry.dash,id),'single original fighter entry '+id);
     ok(entry.start===(bankai?912:963)&&entry.idle===(bankai?970:1001),'original opening profile');frames=bankai?[1,10,55,148,826,839,846,855,862,912,989,1011]:[1,10,46,133,878,891,896,905,914,963,1061,1082];
     const [idle,walk,jump,hit,hurt,fly,land,bounce,down,intro,win,hold]=frames;
     const paint=(pack,frame,child=0)=>ink(()=>pack.draw(ctx,frame,150,175,1,child));
     for(const frame of [idle,walk,jump,intro])draw.push(paint(entry.movement,frame));
     draw.push(paint(entry.firstJ,hit));ok(entry.movement.bodyArea(idle,150,175,1)?.width>0&&entry.firstJ.attackArea(hit,150,175,1)?.width>0,'native body/attack marker');
     for(const frame of [hurt,fly,land,bounce,down,win,hold])draw.push(paint(entry.reactions,frame));
     for(const cue of [entry.firstJ.sound(bankai?149:135),entry.movement.sound(bankai?938:968),entry.reactions.sound(bankai?994:1061)])sounds.push(await pcm(cue));
   }else{
     const r=p.rukia,k=p.reactions;actor=p.rukiaIntro.actor;frames=[1,10,151,950,963,968,978,987,1035,1115,1137];
     ok(actor===952&&r.shikai.actor===952&&r.shikai.actions.k1.power===30&&r.shikai.body.matrix[0]===21528&&isOriginalRukiaShikaiReactions(k),'original selected #952 identity');
     draw.push(cel(r.wankai.image,r.wankai.find(952,1,1)),cel(r.shikaiWalk.image,r.shikaiWalk.find(10)),cel(r.shikaiJ1.image,r.shikaiJ1.find(952,155)),cel(r.shikaiHurt.image,r.shikaiHurt.find(950)),ink(()=>p.rukiaIntro.draw(ctx,{frame:1035,x:150,y:175,facing:1})));
     for(const [frame,child] of [[963,1],[963,8],[968,0],[978,0],[987,0],[1115,0],[1125,0],[1137,0]])draw.push(ink(()=>k.draw(ctx,{frame,child,x:150,y:175,facing:-1})));
     ok(k.row(963,1).shape===891&&k.row(963,8).shape===897&&k.row(968).shape===901&&k.row(978).shape===903&&k.row(987).shape===905&&k.row(1137).shape===950,'exact #952 source rows');
     ok(k.row(996)===null&&k.row(1145)===null&&k.row(963,0)===null&&k.sound(963)===null,'no false child/getup/lose/sound');
     for(const cue of [r.shikaiJ1.cue(952,154),...p.rukiaIntro.cues(1037).map(c=>c.buffer),k.sound(964),k.sound(1115),k.sound(1125)])sounds.push(await pcm(cue));
     ok(JSON.stringify(sounds.slice(-3))===JSON.stringify([[34500,44100,2,true],[7399,22050,1,true],[7092,11025,1,true]]),'source StartSound timing and audio');
   }
   ok(draw.every(Boolean)&&sounds.every(x=>x[3]),'all signed source pixels/PCM');
   const [kon,uryuu,map]=await Promise.all([load(mission,konJob),load(mission,uryuuJob),load(mission,mapJob)]);
   ok(owns(kon,mission,konJob)&&owns(uryuu,mission,uryuuJob)&&owns(map,mission,mapJob),'all fixed jobs');
   ok(cel(kon.pack.actor.image,findOriginalKonActorCell(kon.pack.actor,37))&&ink(()=>uryuu.pack.actor.drawActor(ctx,42,150,175,1))&&uryuu.pack.actor.hit(42)?.height>0,'original assist actor/marker');
   const assistSounds=[];for(const id of [10,35,36])assistSounds.push(await pcm(uryuu.pack.actor.sound(id)));
   ok(assistSounds.every(x=>x[3])&&uryuu.pack.actor.hit(41)===null,'original Uryuu source cues and marker window');
   ok(map.pack.scene==='liuhunjie'&&map.pack.stage.floors.length===6&&map.pack.stage.p1pos.x===374.1&&map.pack.stage.p2pos.x===637.1,'original map geometry');
   ok(await load(mission,bgmJob,{mapRecord:{...map}})===null,'copied map');
   const bgm=await load(mission,bgmJob,{mapRecord:map});ok(owns(bgm,mission,bgmJob),'three original BGM tracks');
   const tracks=bgm.pack.map(t=>[t.id,t.url,t.rate,t.frames,t.sampleRate]);
   ok(tracks[0][0]==='naruto'&&tracks[1][0]===id&&tracks[2][1]==='assets/bgm/village.mp3'&&tracks[2][3]===661248&&bgm.pack.every(t=>getOriginalFightBgmBuffer(t)?.length===t.frames),'original catalog order and PCM');
   kon.dispose();ok(!owns(kon,mission,konJob)&&owns(uryuu,mission,uryuuJob),'independent assist close');
   m.noteStockArcadeResult(mission,{winner:1});ok(!owns(fighter,mission,fighterJob)&&!owns(map,mission,mapJob)&&!owns(bgm,mission,bgmJob)&&!owns(uryuu,mission,uryuuJob),'stale stage rejects');
   ok(await load(mission,fighterJob)===null,'no stale load');for(const r of [fighter,uryuu,bgm,map])r.dispose();
   if(id==='rukia_shijie')ok(!isOriginalRukiaShikaiReactions(p.reactions)&&!p.reactions.row(987)&&!p.reactions.sound(1115),'disposed source');
   reports.push({id,actor,frames,canvas:draw.length,sounds,assistSounds,tracks,mapFloors:6});
  }
  return reports;
 });
 assert.equal(rows.length,3);console.log(JSON.stringify({rows}));
 for(const [roll,asset,kind,id,seat] of [[0,'stock-ichigo-wanjie-j1/actor.png','fighter','ichigo_wanjie',2],[.5,'stock-rukia-shikai-reactions/sound-951.wav','fighter','rukia_shijie',2],[.99,'stock-byakuya-reactions/actor.png','fighter','byakuya',2],[0,'stock-uryuu-assist/sound-35.wav','assist','uryuu',2],[0,'liuhunjie/bg.png','map','liuhunjie',null]]){
   const cold=await browser.newPage({serviceWorkers:'block'});let requests=0;
   await cold.route('**/assets/'+asset,r=>{requests++;return r.abort();});await cold.goto(new URL('core/stock-arcade-mission.mjs',url).href);
   const denied=await cold.evaluate(async ({roll,kind,id,seat})=>{const m=await import('./stock-arcade-mission.mjs'),api=await import('./original-arcade-bleach-third-resources.mjs');const c=await m.loadOriginalArcadeMission();let s=m.createStockSingleArcade(c,{comicType:1,p1:'naruto',assist:'kon'},()=>0);s=m.advanceStockArcadeStage(m.noteStockArcadeResult(s,{winner:1}),{},()=>0);s=m.advanceStockArcadeStage(m.noteStockArcadeResult(s,{winner:1}),{},()=>roll);return await api.loadOriginalArcadeBleachThirdResource({mission:s,job:{kind,id,seat}})===null;},{roll,kind,id,seat});
   assert(denied&&requests>0,asset);await cold.close();console.log(JSON.stringify({cold:asset,rejected:true,requests}));
 }
 assert.deepEqual(external,[]);
}finally{await browser.close();}
