// Actual source CPU combat kernel, using the already observed live default
// stage-four landing pair and real six-job receipts. No fabricated mission,
// fighter, hit receipt or HP mutation; deterministic AI only.
export async function verifyWaterfallCpuCounter({resources,receipts,load,canvas,ctx}){
 const ok=(v,m)=>{if(!v)throw Error(m);};
 const [ground,jfx,nfx,art,fxApi,cardApi,koApi,resultApi,resultFlow,settle,pose,cameraApi,clockApi,paint]=await Promise.all([
 "stock-arcade-candidate-ground","original-first-j-fx","original-naruto-j1-fx","original-winner-actors","original-ground-ko-fx","original-ground-ko-art",
 "local-duel-ko-runtime","stock-rematch-time-result-runtime","local-duel-result-flow","stock-settlement-stage","stock-winner-pose","game-camera","battle-clock","first-j-fx-playback"].map(load));
 const [effect1,effect2,pack,fx,cardArt]=await Promise.all([
 jfx.loadOriginalFirstJFx({expectedManifestSha256:"15716c483476b9aecbbe303b477e7b397a3e3de44a90958a181a02c26467b04b"}),
 nfx.loadOriginalNarutoJ1Fx({expectedManifestSha256:"feec9939c19ee59917a74f9b1aa4f7b602f6f0986904d207b68bedea94bcf946"}),
 art.loadOriginalWinnerActors({expectedManifestSha256:"b8d090ef212a66ea42926d458ee5f507c7a1e8bbe6e834b196807ec2ccc29cab"}),
 fxApi.loadOriginalGroundKoFx(),cardApi.loadOriginalGroundKoArt()]);
 const map=resources.map,stage=map.stage;
 const ac=new AudioContext(),sounds=[],sources=new Set(),play=b=>{ok(b instanceof AudioBuffer,"original cue");sounds.push(b.length);const n=ac.createBufferSource();n.buffer=b;n.connect(ac.destination);sources.add(n);n.start();};
 const actor=(id,x,facing)=>({id,x,y:stage.playerBottom,facing,child:3,hp:500,hpMax:500,attackRate:1,isFighter:true,isTouchBottom:true,platformContact:null});
 const cast=[actor("ichigo",580.725,1),actor("sasuke_xz",599.475,-1)];
 const camera=cameraApi.stepBattleCamera(cameraApi.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:stage.playerBottom}),...cast);
 const clock=clockApi.createBattleClock({fightTime:60});let host=null;
 const rng=()=>host?.read().contacts.length<2&&["idle","walk"].includes(host.read().p2.pose)?.04:.95;
 host=ground.createArcadeCandidateGround({resources,receipts,cast,camera,clock,controls:canvas,context:ac,getSfxGain:()=>.5,playBuffer:play,playCandidateBuffer:play,isCandidateVoiceBusy:()=>false,
  koPack:{api:koApi,fx,cardArt,audio:{play:id=>play(fx.audio[id]),destroy(){}}},resultPack:{createStockRematchTimeResult:resultApi.createStockRematchTimeResult,props:{ending:{core:resultFlow,play(){},paint(){}},victory:{pose,camera:settle,play(){}},transition:{core:settle,paint(){}},roundUi:{play(){},paint(){}}},dispose(){}},
  winnerArt:{pack,find:art.findOriginalWinnerActorRow},effect1,effect2,createFx:paint.createFirstJFx,rng});
 ok(host,"actual qualified source runtime");
 const records=[],frames=new Set();
 for(let n=1;n<=480;n++){
  host.step({}, {animation:n%2===0});const g=host.read();frames.add(g.p2.frame);
  if(g.reason)throw Error("source runtime boundary "+JSON.stringify(g));
  if(g.contacts.length>=2&&g.p1.pose==="idle"&&g.p2.pose==="idle"){records.push(...g.contacts);break;}
 }
 const g=host.read();
 ok(records.length===2&&records.every(h=>h.attacker==="p2"&&[181,182].includes(h.frame))&&g.p1.hp===460&&g.p2.hp===500,"two natural Susanoo Sasuke POW20 CPU hits");
 ok(g.suigetsu.decision.assist===false&&g.p2.fzqi===100&&frames.has(179)&&frames.has(181)&&sounds.filter(n=>n===8064).length===2,"real source AI/PCM");
 ctx.clearRect(0,0,800,600);host.draw(ctx);ok(ctx.getImageData(520,470,135,130).data.some((v,i)=>i%4===3&&v),"real actor draw");
 host.dispose();for(const source of sources)try{source.stop();}catch{};void ac.close();
 return {counter:"sasuke_xz",contacts:records,frames:[...frames],sounds,hp:g.p1.hp,assist:g.suigetsu.decision};
}
