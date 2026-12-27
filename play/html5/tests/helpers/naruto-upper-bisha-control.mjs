// Actual original mission/player/three source-bound opponent packs in Chromium.
export async function verifyNarutoUpperBisha({load,grant,mission,state,ok}){
 const [player,strike,clone,cam]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","stock-arcade-naruto-upper-bisha","game-camera"].map(load));
 const stage=grant.map.stage,y=stage.playerBottom,upper=grant.p1.narutoUpperBisha,lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),out=[];
 for(const d of [1,-1]){
  let a=player.beginArcadeNarutoPlayer(mission,{slot:"p1",x:1000,y,facing:d}),v=lane.beginTarget({x:1000+d*330,y,facing:-d}),child=null;
  const camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,v);
  const base={stage,camera,mode:20,actionEnabled:true,narutoUpperBisha:upper};
  const bad=player.retainArcadeNarutoGauges(a,mission,{qi:99.99}),input={super:true,up:true};
  ok(player.stepArcadeNarutoPlayer(bad,mission,v,input,base).actor.active!=="naruto-upper-bisha","under price");
  a=player.retainArcadeNarutoGauges(a,mission,{qi:100});ok(player.stepArcadeNarutoPlayer(a,mission,v,input,{...base,narutoUpperBisha:{...upper}}).boundary==="naruto-upper-bisha-source","forged source");
  const hits=[],sounds=[],positions=new Set(),bodyAbsent=[],flying=new Set();let anchor,deadAt,seen=false,snapshot=null,hurtY=null;
  for(let t=1;t<660;t++){
   const animation=t%2===0,prior=a.bishaState?.casterOnly,ctx={...base,tick:t,animation};
   const r=player.stepArcadeNarutoPlayer(a,mission,v,t===1?input:{},ctx);ok(r&&!r.boundary,"caster step");a=r.actor;
   if(a.active==="naruto-upper-bisha"){seen=true;if(animation&&!a.bishaState.body)bodyAbsent.push(a.frame);
    if(a.bishaState.cueFrame===719)sounds.push(...upper.sounds(737,719).map(s=>s.length));
    if(a.bishaState.cueFrame===791){snapshot=v.x;ok(!clone.spawnNarutoUpperClone(upper,a,mission,{...v},grant.p2.stageTwo),"no substituted aim");child=clone.spawnNarutoUpperClone(upper,a,mission,v,grant.p2.stageTwo);ok(child&&child.x===v.x&&child.y===a.y-30.2&&!clone.spawnNarutoUpperClone(upper,a,mission,v,grant.p2.stageTwo),"author's target X and unscaled Y");anchor=[child.x,child.y];}
   }
   if(!prior){v=lane.advance(v,a,{action:"idle",left:false,right:false},ctx);}
   if(child){const old=child;child=clone.stepNarutoUpperClone(upper,child,ctx);if(!child)deadAt=old.frame+1;else{
    positions.add(child.x);if(child.cue)sounds.push(...upper.sounds(518,child.frame).map(s=>s.length));
    if(animation){const h=lane.sampleClone(a,v,child);if(h){hits.push([h.frame,h.hitVO.id,h.hpAfter]);v=lane.beginHurt(h,v);ok(v,"original hurt");v=lane.retainGauges(v,{qi:v.qi+h.power*.08});a=player.retainArcadeNarutoGauges(a,mission,{qi:a.qi+h.power*.13});if(h.hitVO.id==="sbs")hurtY=v.vecY;}}
   }}
   if(v.flyPhase)flying.add(v.flyPhase);if(t>5&&seen&&deadAt&&a.active==="move"&&v.active==="move")break;
  }
  ok(seen&&positions.size===1&&Math.abs(v.x-snapshot)>10&&deadAt===72&&sounds.length===21,"separate nonfollowing clone "+JSON.stringify({anchor,deadAt,n:sounds.length,positions:[...positions],x:v.x}));
  ok(bodyAbsent.join(",")===Array.from({length:70},(_,i)=>719+i).join(","),"original body disabled through F788");
  ok(hits.length===11&&hits.at(-1)[1]==="sbs2"&&v.hp===670&&hurtY===2&&Math.abs(a.qi-42.9)<1e-8&&Math.abs(v.qi-26.4)<1e-8&&flying.has("bounce")&&flying.has("get-up"),"original ten + final "+JSON.stringify({hits,qi:[a.qi,v.qi],flying:[...flying],hurtY,anchor,pose:v.pose}));
  out.push({d,anchor,deadAt,hits,qi:[a.qi,v.qi],flying:[...flying]});
 }return out;
}
