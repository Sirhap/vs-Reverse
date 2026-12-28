export async function verifyOneTailUpJ({load,grant,mission,state,ok}){
 const [player,strike,cam,J]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","stock-arcade-naruto-one-tail-up-j"].map(load));
 const stage=grant.map.stage,y=stage.playerBottom,lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),reports=[];
 for(const facing of [1,-1]){
  const spawn={slot:"p1",x:1000,y,facing},target=lane.beginTarget({x:1000+facing*230,y,facing:-facing,hp:1000});
  let a=player.retainArcadeNarutoGauges(player.beginArcadeNarutoPlayer(mission,spawn,1000),mission,{qi:300}),camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,target),ctx={camera,mode:20,stage,resources:grant,receipts:state.completedReceipts,actionEnabled:true,catch1Buffered:false,catch2Buffered:false};
  for(let t=1;t<=620;t++){const r=player.stepArcadeNarutoPlayer(a,mission,target,t===1?{attack:true,jump:true}:{},{...ctx,tick:t,animation:t%2===0});ok(r&&!r.boundary,"owned form");a=r.actor;if(a.active==="naruto-yw-move")break;}
  ok(a.actorSymbol===1302&&a.active==="naruto-yw-move","one-tail source");const warm=a,keys={up:true,attack:true},trials=[],branches=[];
  const step=(a,v,k,t,animation=t%2===0)=>{const r=player.stepArcadeNarutoPlayer(a,mission,v,k,{...ctx,tick:t,animation});ok(r&&!r.boundary,"source up J "+r?.boundary);return player.captureArcadeNarutoRender(r.actor,mission);};
  const missing=player.stepArcadeNarutoPlayer(warm,mission,target,keys,{...ctx,tick:1,animation:false,resources:{...grant,p1:{...grant.p1,narutoFormUpJ:null}}});ok(missing.boundary==="naruto-one-tail-up-j-source","no substitute");
  for(const gap of [40,60,-250]){
   a=warm;let v=lane.beginTarget({x:1000+facing*gap,y,facing:-facing,hp:1000}),seen=false,checked=false;const roots=new Set(),hits=[],cues=[],flight=new Set(),ends=new Set();
   for(let t=1;t<500;t++){
    const animation=t%2===0;if(animation&&gap>0&&a.frame===269&&!checked){checked=true;const copy=step(a,{...v},{},t);ok(copy.frame===270&&!copy.formUpJState?.hit,"cloned victim cannot trigger branch");}
    a=step(a,v,t===1?keys:{},t);
    if(a.active==="naruto-yw-up-j"){seen=true;roots.add(a.frame);if(a.formCue)cues.push(a.formCue);if(a.actionState===40)ends.add(a.frame);ok(J.ownsOneTailUpJ(a,mission)&&!J.ownsOneTailUpJ({...a},mission),"signed up J");}
    v=lane.advance(v,a,{action:"idle",left:false,right:false},{...ctx,tick:t,animation});if(v.flyPhase)flight.add(v.flyPhase);
    if(animation){const h=lane.sample(a,v,{animation,opposingPair:true});if(h){const n=lane.beginHurt(h,v);ok(n&&(h.hitVO.id==="kj2"?n.actionState===21&&n.catchHeld&&n.frame===859&&n.vecX===0&&n.vecY===0:n.actionState===22&&n.vecX===15*facing&&n.vecY===0),"original catch/finish");v=lane.retainGauges(n,{qi:n.qi+h.power*.08});a=player.retainArcadeNarutoGauges(a,mission,{qi:a.qi+h.power*.17});hits.push([h.frame,h.hitVO.id,h.power,h.hpAfter]);}}
    if(seen&&a.active==="naruto-yw-move"&&v.active==="move")break;
   }
   ok(a.frame===1&&Math.abs(a.qi-(gap>0?44:10))<1e-7&&v.hp===(gap>0?800:1000)&&(gap>0?checked&&hits.length===2&&hits[0][0]===266&&hits[1][0]>=289&&hits[1][0]<=290&&cues.join()==="261,263,288"&&roots.has(287)&&roots.has(308)&&!roots.has(270)&&ends.has(296)&&Math.abs(a.x-warm.x-41.25*facing)<1e-7&&Math.abs(v.qi-16)<1e-7&&["beaten","fly","land","bounce","down","get-up"].every(p=>flight.has(p)):hits.length===0&&cues.join()==="261,263"&&roots.has(270)&&roots.has(285)&&!roots.has(287)&&ends.has(272)&&a.x===warm.x),"native up J "+JSON.stringify({gap,hits,cues,roots:[...roots],ends:[...ends],flight:[...flight],qi:a.qi,vhp:v.hp,dx:a.x-warm.x}));
   trials.push({gap,hits,cues,roots:[...roots],ends:[...ends],flight:[...flight],qi:a.qi,vqi:v.qi,vhp:v.hp,dx:a.x-warm.x});
  }
  a=warm;const grants={};for(let t=1;t<=300;t++){a=step(a,target,a.formCut===2?{}:{attack:true},t);if(a.active==="naruto-yw-chain"&&a.formCut===2&&!grants[a.frame])grants[a.frame]=a;if(grants[167])break;}
  for(const frame of [158,159,166,167]){const base=grants[frame],r=step(base,target,keys,1,false),allowed=frame>=159&&frame<167;ok(allowed?r.active==="naruto-yw-up-j"&&r.frame===254&&Math.abs(r.x-base.x-base.vecX*.5)<1e-8&&r.vecX===0:r.active==="naruto-yw-chain","source J2 grant "+frame);branches.push([frame,r.active,r.frame,r.x-base.x]);}
  reports.push({facing,trials,branches});
 }return reports;
}
