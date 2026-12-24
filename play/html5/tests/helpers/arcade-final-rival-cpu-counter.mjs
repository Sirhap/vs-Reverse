// This component consumes the signed seventh/eighth mission and six receipts produced by
// all preceding completed source KO series. Coordinates are fixed legal ground/platform
// positions; HP is initialized once. The ordinary host must decide and hit.
export async function verifyFinalRivalCpuCounter({resources,receipts,load,canvas,ctx}){
 const ok=(v,m)=>{if(!v)throw Error(m);};
 const [ground,jfx,nfx,art,fxApi,cardApi,koApi,resultApi,resultFlow,settle,pose,cameraApi,clockApi,paint]=await Promise.all([
 "stock-arcade-candidate-ground","original-first-j-fx","original-naruto-j1-fx","original-winner-actors","original-ground-ko-fx","original-ground-ko-art",
 "local-duel-ko-runtime","stock-rematch-time-result-runtime","local-duel-result-flow","stock-settlement-stage","stock-winner-pose","game-camera","battle-clock","first-j-fx-playback"].map(load));
 const [effect1,effect2,pack,fx,cardArt]=await Promise.all([
 jfx.loadOriginalFirstJFx({expectedManifestSha256:"15716c483476b9aecbbe303b477e7b397a3e3de44a90958a181a02c26467b04b"}),
 nfx.loadOriginalNarutoJ1Fx({expectedManifestSha256:"feec9939c19ee59917a74f9b1aa4f7b602f6f0986904d207b68bedea94bcf946"}),
 art.loadOriginalWinnerActors({expectedManifestSha256:"b8d090ef212a66ea42926d458ee5f507c7a1e8bbe6e834b196807ec2ccc29cab"}),
 fxApi.loadOriginalGroundKoFx(),cardApi.loadOriginalGroundKoArt()]);
 const map=resources.map,stage=map.stage,id=resources.p2.stageTwo.id;
 const ac=new AudioContext(),sounds=[],sources=new Set(),play=b=>{ok(b instanceof AudioBuffer,"original cue");sounds.push(b.length);const n=ac.createBufferSource();n.buffer=b;n.connect(ac.destination);sources.add(n);n.start();};
 const floor=id==="madara"?stage.floors[1]:null;
 const actor=(id,x,facing)=>({id,x,y:floor?.y??stage.playerBottom,facing,child:3,hp:500,hpMax:500,attackRate:1,isFighter:true,isTouchBottom:!floor,platformContact:floor});
 const cast=[actor("ichigo",520,1),actor(id,id==="konan"?555:541,-1)],defs={pain:{first:169,contact:[172,173],power:30,type:1,sound:8064},konan:{first:161,contact:[163,164,165],power:20,type:2,sound:5088},madara:{first:115,contact:[117,118],power:30,type:2,sound:8064}}[id];
 const camera=cameraApi.stepBattleCamera(cameraApi.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:stage.playerBottom}),...cast);
 const clock=clockApi.createBattleClock({fightTime:60});let host=null;
 const rng=()=>host?.read().contacts.length<2&&["idle","walk"].includes(host.read().p2.pose)?.04:.95;
 host=ground.createArcadeCandidateGround({resources,receipts,cast,camera,clock,controls:canvas,context:ac,getSfxGain:()=>.5,playBuffer:play,playCandidateBuffer:play,isCandidateVoiceBusy:()=>false,
  koPack:{api:koApi,fx,cardArt,audio:{play:id=>play(fx.audio[id]),destroy(){}}},resultPack:{createStockRematchTimeResult:resultApi.createStockRematchTimeResult,props:{ending:{core:resultFlow,play(){},paint(){}},victory:{pose,camera:settle,play(){}},transition:{core:settle,paint(){}},roundUi:{play(){},paint(){}}},dispose(){}},
  winnerArt:{pack,find:art.findOriginalWinnerActorRow},effect1,effect2,createFx:paint.createFirstJFx,rng});
 ok(host,"actual qualified final rival source runtime");
 const records=[],frames=new Set(),recovery=new Set(),pixels=[];
 for(let n=1;n<=600;n++){
  host.step({}, {animation:n%2===0});const g=host.read();frames.add(g.p2.frame);
  if(g.reason)throw Error("final rival source runtime boundary "+JSON.stringify(g));
  if(g.p2.pose==="recover"&&!recovery.has(g.p2.frame)){
   recovery.add(g.p2.frame);ctx.clearRect(0,0,800,600);host.draw(ctx);pixels.push(ctx.getImageData(430,id==="madara"?220:455,220,115).data.some((v,i)=>i%4===3&&v));
  }
  if(g.contacts.length>=2&&g.p1.pose==="idle"&&g.p2.pose==="idle"){records.push(...g.contacts);break;}
 }
 const g=host.read();
 ok(records.length===2&&records.every(h=>h.attacker==="p2"&&defs.contact.includes(h.frame)&&h.hitType===defs.type)&&g.p1.hp===500-defs.power*2&&g.p2.hp===500,"two source CPU hits "+JSON.stringify(g));
 ok(g.obito.decision.assist===false&&g.p2.fzqi===100&&frames.has(defs.first)&&sounds.filter(n=>n===defs.sound).length>=2,"real source CPU/PCM");
 if(defs.recovery)ok(defs.recovery.every(f=>recovery.has(f))&&pixels.every(Boolean),"source Sage recovery frames, not stand/blank");
 ctx.clearRect(0,0,800,600);host.draw(ctx);ok(ctx.getImageData(430,id==="madara"?220:455,220,115).data.some((v,i)=>i%4===3&&v),"real source actor draw");
 host.dispose();for(const source of sources)try{source.stop();}catch{};void ac.close();
 return {counter:id,contacts:records,frames:[...frames],recovery:[...recovery],pixels,sounds,hp:g.p1.hp,assist:g.obito.decision};
}
