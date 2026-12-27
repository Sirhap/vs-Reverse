export async function verifyNarutoFourTailClock({load,grant,mission,state,ok}){
 const [media,clock,player,strike,cam]=await Promise.all(["original-naruto-four-tail-wankai","stock-arcade-naruto-four-tail-clock","stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera"].map(load));
 const pack=await media.loadOriginalNarutoFourTailWankai(),stage=grant.map.stage,y=stage.playerBottom,lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),result=[];
 try{for(const facing of [-1,1]){
  const actor=player.retainArcadeNarutoGauges(player.beginArcadeNarutoPlayer(mission,{slot:"p1",x:1000,y,facing},700),mission,{qi:300,hp:511,energy:48,energyCooldown:3,fzqi:73}),v=lane.beginTarget({x:1000+facing*300,y,facing:-facing,hp:500});
  const camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),actor,v),ctx={camera,mode:20,stage,resources:grant,receipts:state.completedReceipts,actionEnabled:true},keys={attack:true,jump:true};
  let f3=actor;for(let t=1;t<=600;t++){f3=player.stepArcadeNarutoPlayer(f3,mission,v,t===1?keys:{},{...ctx,tick:t,animation:t%2===0}).actor;if(f3.active==="naruto-yw-move")break;}
  ok(f3.actorSymbol===1302&&f3.qi===0&&f3.id==="naruto","real prior form swap");f3=player.retainArcadeNarutoGauges(f3,mission,{qi:300});
  const args={actor:f3,mission,resources:grant,receipts:state.completedReceipts,pack,keys,enabled:true};
  for(const bad of [{actor},{actor:{...f3}},{pack:{...pack}},{resources:{...grant}},{keys:{attack:true}},{keys:{...keys,up:true}},{enabled:false},{actor:player.retainArcadeNarutoGauges(f3,mission,{qi:299.99})}])ok(!clock.beginNarutoFourTail({...args,...bad}),"reject wrong second-transform grant");
  for(const frame of [132,133,134,138]){let a=f3;for(let t=1;t<35;t++){a=player.stepArcadeNarutoPlayer(a,mission,v,t===1?{attack:true}:{},{...ctx,tick:t,animation:t%2===0}).actor;if(a.frame===frame)break;}
   ok(a.frame===frame&&clock.pollNarutoFourTail(a,keys,true)===(frame<134?"start":null)&&clock.pollNarutoFourTail(a,{...keys,down:true},true)===(frame<134?"consume":null),"F3 early J1 input");}
  let s=clock.beginNarutoFourTail(args),wall=0,paused=0;const cues=[[0,s.outer,s.frame,s.cue]],pcm=pack.sounds(1302,1096).map(b=>b.length);
  ok(s.frame===1096&&s.casterOnly&&s.qi===0&&!clock.beginNarutoFourTail(args),"single second payment");
  while(s.phase!=="idle"&&wall<230){if(s.casterOnly)paused++;const before=s;s=clock.stepNarutoFourTail(s,{animation:++wall%2===1});ok(s&&!clock.stepNarutoFourTail(before)&&s.x===1000&&s.y===y&&s.hp===511&&s.hpMax===700&&s.facing===facing&&s.qi===0,"retained fighter");
   if(s.cue){cues.push([wall,s.outer,s.frame,s.cue]);pcm.push(...pack.sounds(s.actorSymbol,s.frame).map(b=>b.length));}}
  ok(JSON.stringify(cues)===JSON.stringify([[0,3,1096,"start"],[43,3,1118,"shake"],[57,4,1025,"swap"],[133,4,1063,"end-shake"],[157,4,1075,"end"],[179,4,1,"idle"]])&&paused===157&&s.heavy===5&&s.speed===10&&s.jumpPower===15&&s.id==="naruto"&&s.isAllowBeHit&&clock.ownsNarutoFourTail(s,pack)&&!clock.ownsNarutoFourTail({...s},pack)&&!clock.stepNarutoFourTail(s),"four-tail handoff and caster clock");
  ok(JSON.stringify(pcm)==="[29952,85114,48539]","original handoff PCM");result.push({facing,paused,cues,pcm});
 }return result;}finally{pack?.dispose();}
}
