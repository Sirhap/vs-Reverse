export async function verifyNarutoWankaiClock({load,grant,mission,state,ok}){
 const [media,clock,player,strike,cam]=await Promise.all(["original-naruto-wankai","stock-arcade-naruto-wankai-clock","stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera"].map(load));
 const pack=await media.loadOriginalNarutoWankai(),stage=grant.map.stage,y=stage.playerBottom,lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),results=[];
 try{for(const facing of [-1,1]){
  const make=()=>player.retainArcadeNarutoGauges(player.beginArcadeNarutoPlayer(mission,{slot:"p1",x:1000,y,facing},700),mission,{qi:300,hp:511,energy:48,energyCooldown:3,fzqi:73});
  const actor=make(),v=lane.beginTarget({x:1000+facing*300,y,facing:-facing,hp:500}),key={attack:true,jump:true},args={pack,mission,resources:grant,receipts:state.completedReceipts,actor,input:key,actionEnabled:true};
  for(const bad of [{actor:{...actor}},{pack:{...pack}},{resources:{...grant}},{input:{attack:true}},{actionEnabled:false},{actor:player.retainArcadeNarutoGauges(actor,mission,{qi:299.99})},{input:{...key,up:true}}])ok(!clock.beginNarutoWankai({...args,...bad}),"no invented transform");
  const camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),actor,v),ctx={camera,mode:20,stage,resources:grant,receipts:state.completedReceipts,actionEnabled:true};
  for(const at of [128,129,130,134]){
   let j=make();for(let i=1;i<50;i++){j=player.stepArcadeNarutoPlayer(j,mission,v,i===1?{attack:true}:{},{...ctx,tick:i,animation:i%2===0}).actor;if(j.frame===at)break;}
   ok(j.frame===at,"actual J1 "+at);const early=at<130;
   ok(clock.readNarutoWankaiPoll(j,key,true)===(early?"start":null)&&clock.readNarutoWankaiPoll(j,{...key,down:true},true)===(early?"consume":null),"original early chord "+JSON.stringify([at,j.active,j.actionState]));
   ok(Boolean(clock.beginNarutoWankai({...args,actor:j}))===early,"J1 official grant");
  }
  const almost=player.retainArcadeNarutoGauges(make(),mission,{energy:99.5,energyCooldown:0});
  const raised=clock.stepNarutoWankai(clock.beginNarutoWankai({...args,actor:almost}),{animation:true});
  ok(raised.energy===101.5,"renderEnergy tests threshold before adding; no invented stamina clamp");
  let s=clock.beginNarutoWankai(args),frozen=0,wall=0;const cues=[],audio=[];
  ok(s&&s.frame===1258&&s.qi===0&&!clock.beginNarutoWankai(args)&&!clock.stepNarutoWankai({...s}),"original single payment");
  while(s.phase!=="idle"&&wall<600){
   if(s.casterOnly)frozen++;const old=s;s=clock.stepNarutoWankai(s,{animation:++wall%2===1});
   ok(s&&!clock.stepNarutoWankai(old)&&s.x===1000&&s.y===y&&s.facing===facing&&s.hp===511&&s.hpMax===700&&s.id==="naruto"&&s.qi===0,"unchanged fighter identity and HP");
   if(s.cue){cues.push([wall,s.outer,s.frame,s.cue]);const clip=pack.sound(s.actorSymbol,s.frame);if(clip)audio.push(clip.length);}
  }
  ok(JSON.stringify(cues)===JSON.stringify([[11,2,1264,"start"],[55,2,1286,"shine"],[285,3,902,"swap"],[393,3,956,"end-shake"],[483,3,1001,"end-shake"],[495,3,1007,"end"],[515,3,1,"idle"]]),"source callback order "+JSON.stringify(cues));
  ok(frozen===484&&s.actionState===0&&s.isAllowBeHit&&s.energy===100&&s.fzqi===100&&s.speed===10&&s.jumpPower===15&&s.heavy===4&&audio.join()==="85114,185321"&&!clock.stepNarutoWankai(s),"real new outer definition");
  const {resolveStockBleachFirstBodyPush}=await load("stock-body-push"),entry=grant.p2.stageTwo,opts={renderHit:true,gameSpeedPlus:.5};
  const base={x:100,vecX:0,isCross:false,isTouchSide:false,destroyed:false,speedPlus:.5},a={...base,fighterId:"naruto",actorSymbol:1302,heavy:4,body:{x:90,y:0,width:20,height:30},formHandoff:s,wankaiPack:pack};
  const b={...base,x:103,fighterId:entry.id,actorSymbol:v.actorSymbol,heavy:v.heavy,body:{x:93,y:0,width:20,height:30}};
  const push=resolveStockBleachFirstBodyPush(a,b,opts,entry),share=.5*v.heavy/4;
  ok(push&&push.xA===100-1.25*share&&push.xB===103+1.25*(1-share)&&!resolveStockBleachFirstBodyPush({...a,formHandoff:{...s}},b,opts,entry),"new body uses signed weight 4 in same pair order");
  results.push({facing,frozen,cues,audio,hp:s.hp,selected:s.id,actor:s.actorSymbol});
 }return results;}finally{pack?.dispose();}
}
