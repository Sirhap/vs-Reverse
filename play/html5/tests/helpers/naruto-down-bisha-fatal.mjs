export async function verifyNarutoDownBishaFinal({load,grant,mission,state,ok,early=false,body=false}){
 const [player,strike,cam,clock,death,series]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","stock-arcade-naruto-down-bisha-clock","stock-arcade-naruto-down-bisha-death","stock-series-result"].map(load));
 const stage=grant.map.stage,y=stage.playerBottom,lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),out=[];
 for(const life of body?[10,20,30,60]:early?[80,180,330,450]:[530])for(const d of [1,-1]){
  let a=player.beginArcadeNarutoPlayer(mission,{slot:"p1",x:1000,y,facing:d}),v=lane.beginTarget({x:1000+d*200,y,facing:-d,hp:life}),c=null,z=null;
  const camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,v),base={camera,stage,mode:20,narutoDownBisha:grant.p1.narutoDownBisha,resources:grant,receipts:state.completedReceipts,actionEnabled:true};
  a=player.retainArcadeNarutoGauges(a,mission,{qi:300});const hits=[],remaining=[],floor=[],selfFloors=[],ph=new Set();let gone=0;
  for(let t=1;t<1300;t++){
   const animation=t%2===0,ctx={...base,animation,tick:t,actionEnabled:!z},old=a;
   const r=player.stepArcadeNarutoPlayer(a,mission,v,t===1?{super:true,down:true}:{},ctx);ok(r&&!r.boundary,"actual caster "+r?.boundary);a=r.actor;
   if(a.active==="naruto-down-bisha"&&a.bishaState.cue===991)c=clock.spawnNarutoDownBishaChild(a.bishaState);
   if(c){const prior=c;c=clock.stepNarutoDownBishaChild(c,ctx);if(!c)gone=prior.frame+1;}
   if(z){const r=death.advanceNarutoDownBishaFatal(z,{animationTick:animation,camera:{zoom:camera.zoom,screenRect:camera.targetRect}});z=r.state;ph.add(z.phase);floor.push(...r.events.map(e=>e.soundId));if(animation&&(early||body)){ok(!death.sampleNarutoDownBishaLocked(z,c,{...a}),"reject forged original attacker");if(c)ok(!death.sampleNarutoDownBishaLocked(z,{...c},a),"reject forged original clone");const b=death.sampleNarutoDownBishaLocked(z,c,a);if(b){
    ok(death.claimNarutoDownBishaLocked(b.death,z,a,b.hit)&&!death.claimNarutoDownBishaLocked(b.death,z,a,b.hit)&&!death.sampleNarutoDownBishaLocked(z,c,a),"reject replay");
    z=b.death;remaining.push([b.hit.frame,b.hit.hitVO.id]);ok(!z.actor.alive&&z.actor.hp===0,"HP lock");
   }}}
   else if(!old.bishaState?.casterOnly){v=lane.advance(v,a,{action:"idle",left:false,right:false},ctx);if(animation){
    const h=lane.sample(a,v,{animation:true,opposingPair:true})??(c?lane.sampleClone(a,v,c):null);
    if(h){hits.push([h.frame,h.hitVO.id,h.hpAfter]);
     if(h.hpAfter===0){const req={mission,entry:grant.p2.stageTwo,resources:grant,receipts:state.completedReceipts,attacker:a,victim:v,clones:c?[c]:[],hit:h,autoEndRoundAble:true,endLocked:false,isTimerOver:false};
      ok(h.hitVO.id===(body?(life===10?"cbs1":life<=30?"cbs2":"cbs3"):early?"cbs4":"cbs")&&!death.beginNarutoDownBishaFatal({...req,clones:[{...c}]})&&!death.beginNarutoDownBishaFatal({...req,isTimerOver:true}),"only live #581 final");
      z=death.beginNarutoDownBishaFatal(req);ok(z&&death.ownsNarutoDownBishaFatal(z)&&!death.ownsNarutoDownBishaFatal({...z})&&!death.beginNarutoDownBishaFatal(req),"signed end "+JSON.stringify({h,a:a.active,v:[v.hp,v.y,v.inAir],c:c?.frame}));ph.add(z.phase);
      const open=series.openStockSeriesRound(series.createStockSeriesResult({mode:20,mission,candidateEntry:grant.p2.stageTwo})).state;
      ok(series.settleStockNormalJKoResult(open,{...z}).state===open,"no copied result");
      const settle=series.settleStockNormalJKoResult(open,z).state;
      ok(settle.p1Wins===1&&settle.result.cause==="ko"&&series.settleStockNormalJKoResult(settle,z).state===settle,"one signed settlement");
     }else{v=lane.beginHurt(h,v);ok(v,"living contact");v=lane.retainGauges(v,{qi:v.qi+h.power*.08});}
    }
   }}
   selfFloors.push(...(a.superFloorEvents??[]).flatMap(e=>(e.effects??[]).map(e=>e.soundId)));
   if(z?.phase==="dead"&&!c&&a.pose==="idle")break;
  }
  ok(z?.phase==="dead"&&gone===39&&a.hp===1000&&a.pose==="idle"&&floor.join(",")==="16,22"&&ph.has("fly"),"genuine final fly and child cleanup "+JSON.stringify({hits,gone,phase:z?.phase,ph:[...ph],floor,a:a.active}));
  if(early||body)ok(remaining.at(-1)?.[1]==="cbs"&&remaining.length===13-hits.length,"all residual original strikes "+JSON.stringify({hits,remaining}));
  out.push({d,life,hits,remaining,gone,ph:[...ph],floor});
 }return out;
}
