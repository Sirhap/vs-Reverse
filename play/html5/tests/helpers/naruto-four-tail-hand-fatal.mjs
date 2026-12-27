// Component evidence from true resource/actor/target/hand ownership. The
// actual normal-menu two-round fixture independently earns its Qi.
export async function verifyFourTailHandFatal({load,grant,mission,state,ok}){
 const [player,strike,cam,deathModule,handModule]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","stock-arcade-naruto-j4-death","stock-arcade-naruto-four-tail-j4"].map(load));
 const entry=grant.p2.stageTwo,stage=grant.map.stage,y=stage.playerBottom,lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),reports=[];
 for(const facing of [1,-1]){
  const spawn={slot:"p1",x:1000,y,facing},fresh=()=>player.beginArcadeNarutoPlayer(mission,spawn,700),target=lane.beginTarget({x:1000+facing*285,y,facing:-facing,hp:80});
  let a=player.retainArcadeNarutoGauges(fresh(),mission,{qi:300,hp:511}),camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,target);
  const ctx={camera,mode:20,stage,resources:grant,receipts:state.completedReceipts,actionEnabled:true};
  for(const which of ["naruto-yw-move","naruto-sw-move"]){a=player.retainArcadeNarutoGauges(a,mission,{qi:300});for(let t=1;t<=620;t++){const r=player.stepArcadeNarutoPlayer(a,mission,target,t===1?{attack:true,jump:true}:{},{...ctx,tick:t,animation:t%2===0});ok(r&&!r.boundary,"authentic transform");a=r.actor;if(a.active===which)break;}ok(a.active===which,"same form");}
  let hand,hit;const pack=grant.p1.narutoFourJ4;
  for(let t=1;t<240;t++){const animation=t%2===0,r=player.stepArcadeNarutoPlayer(a,mission,target,{attack:true},{...ctx,tick:t,animation});ok(r&&!r.boundary,"four authentic cuts");a=player.captureArcadeNarutoRender(r.actor,mission);
   if(animation)ok(!lane.sample(a,target,{animation,opposingPair:true}),"far parent misses");
   if(a.fourSpawn){hand=handModule.spawnFourTailHand(pack,a,mission,target,entry);ok(hand&&hand.x===target.x&&hand.y===a.y-66.25&&!handModule.spawnFourTailHand(pack,a,mission,target,entry),"one independent child");}
   if(hand){if(animation){hand=handModule.stepFourTailHand(pack,hand,{stage,animation});hit=lane.sampleClone(a,target,hand);if(hit)break;}}
  }
  ok(hit?.hpAfter===0&&hit.cloneSymbol===1460&&hit.frame<=3&&hit.hitVO.power===80,"signed target-point hand only");
  const args={mission,entry,resources:grant,receipts:state.completedReceipts,hit,attacker:a,victim:target,clones:[hand],autoEndRoundAble:true,endLocked:false,isTimerOver:false};
  for(const bad of [{hit:{...hit}},{clones:[{...hand}]},{attacker:{...a}},{clones:[]},{clones:[hand,hand]},{endLocked:true}])ok(!deathModule.beginArcadeNarutoJ4Fatal({...args,...bad}),"reject forged hand fatal");
  let d=deathModule.beginArcadeNarutoJ4Fatal(args);ok(d?.hand===1460&&d.actor.hold===21&&d.actor.vecY===-13&&d.actor.vecX===-7*facing&&!deathModule.beginArcadeNarutoJ4Fatal(args),"single original ordinary airborne death grant");
  const phases=new Set(),events=[];let min=y;
  for(let t=0;t<550&&d.phase!=="dead";t++){phases.add(d.phase);const r=deathModule.advanceArcadeNarutoJ4Fatal(d,{animationTick:t%2===0,speedPlus:.5,camera:{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}});d=r.state;min=Math.min(min,d.actor.y);events.push(...r.events);}
  phases.add(d.phase);ok(d.phase==="dead"&&d.actor.y===y&&min<y-50&&["beaten","fly","land","bounce","down","dead"].every(p=>phases.has(p))&&events.map(v=>v.type==="floor-impact"?v.soundId:v.type).join()==="death-voice,16,22","original full airborne death");
  reports.push({facing,source:hit.frame,hand:1460,power:80,hold:21,vy:-13,min,phases:[...phases],events:events.map(v=>v.type==="floor-impact"?v.soundId:v.type)});
 }return reports;
}
