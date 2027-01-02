// Test-only R3 extension. Install the read-only media probe before navigation.
// The existing single RNG wrapper calls its controlledRoll in source order;
// this helper never mutates actor/clock/HP/mission/result or installs a second
// RNG wrapper (WinnerFlow captures its random function at construction).
import assert from 'node:assert/strict';

export function installArcadeBleachThirdProbe({attackLine,moveLine=null,sourceSampler='sampleArcadeBleachThirdNeutral',evidenceKey='bvnStockBleachThirdIntro',resultControl=false,compact=false}={}){
 if(!Number.isInteger(attackLine)||attackLine<=0)throw Error('Exact source attackRoll call site required');
 const w=window,rows=[],winnerChildren=new Set(),draw={narutoIntro:0,bankaiIntro:0,narutoJ:0,narutoHurt:0,bankaiJ:0,bankaiHurt:0,ko:0,time:0,narutoWin:0,bankaiWin:0},audio=[],keys=[];
 const evidence=()=>w[evidenceKey];
 const observe=()=>JSON.parse(JSON.stringify({rows,draw,audio,keys,winnerChildren:[...winnerChildren]}));
 const a=CanvasRenderingContext2D.prototype.drawImage;
 CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
  const result=Reflect.apply(a,this,[image,...args]);
  if(compact&&(w.missionDraws!==3||this.canvas.id!=="duel"||args.length!==8||![[172,2737],[306,3641],[54,223],[52,160],[102,325],[137,5024],[1518,160],[42,628],[1961,1334]].some(([x,y])=>image.width===x&&image.height===y)))return result;
  const e=evidence();
  if(!e||this.canvas.id!=='duel'||args.length!==8)return result;
  const [x,y]=[image.width,image.height],g=e.ground;
  if(!g){
   if(x===172&&y===2737&&e.cast?.[0]?.actionState===60)draw.narutoIntro++;
   if(x===306&&y===3641&&e.cast?.[1]?.actionState===60)draw.bankaiIntro++;
  }else{
   if(x===54&&y===223&&g.p1.active==='attack')draw.narutoJ++;
   if(x===52&&y===160&&g.p1.active==='hurt')draw.narutoHurt++;
   if(x===102&&y===325&&g.p2.candidateJ)draw.bankaiJ++;
   if(x===137&&y===5024&&g.p2.pose==='hurt')draw.bankaiHurt++;
   if(x===1518&&y===160&&g.phase==='ko-result')draw.ko++;
   if(x===42&&y===628&&g.settle?.pose?.id==='naruto')draw.narutoWin++;
   if(x===1961&&y===1334&&g.phase==='time-over')draw.time++;
   if(x===137&&y===5024&&g.settle?.pose?.id==='ichigo_wanjie'){draw.bankaiWin++;if(g.settle.pose.frame===1011)winnerChildren.add(g.settle.pose.child);}
  }
  return result;
 };
 const start=AudioBufferSourceNode.prototype.start;
 AudioBufferSourceNode.prototype.start=function(...args){if((!compact||w.missionDraws===3)&&evidence()&&this.buffer&&!this.loop)audio.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);return Reflect.apply(start,this,args);};
 for(const type of ['keydown','keyup'])addEventListener(type,e=>{if(e.isTrusted&&(!compact||w.missionDraws===3)&&evidence()?.playable&&['KeyA','KeyD','KeyJ'].includes(e.code))keys.push([type,e.code]);});
 function controlledRoll({stack,missionDraws}){
  if(typeof stack!=='string'||!Number.isInteger(missionDraws))return null;
  if(stack.includes('initSingle')){
   // Existing wrapper increments its actual mission-draw count BEFORE calling
   // here. We select only the third original source draw, never reroll or
   // intercept generic create/reselect calls.
   if(missionDraws!==3||!stack.includes('advanceStockArcadeStage'))return null;
   const a=w.bvnStockArcadeEvidence;
   if(a?.mission?.index!==1||a.mission.p1.fighter!=='naruto'||a.series?.winner!==1||a.series.p1Wins!==2||!['ko','time-over'].includes(a.series.cause)||a.seriesClock?.sourceIndex!==1)return null;
   rows.push({kind:'mission',index:2,draw:missionDraws,roll:0});return 0;
  }
  const e=evidence(),g=e?.ground;
  if(resultControl&&missionDraws===3&&g?.phase==="ko-result"&&stack.includes("original-stock-ichigo-wanjie.mjs")&&stack.includes("local-duel-ko-runtime.mjs"))rows.push({kind:"dieVoiceDraw",round:g.round,tick:g.tick});
  if(missionDraws!==3||!stack.includes(sourceSampler)||!g||!e.playable||e.id!=='ichigo_wanjie')return null;
  // Exact `sample("attack",...)` call line, not the whole sampleNeutral row.
  // All other source draws remain legal .95; source code still decides range,
  // eligibility, priority and movement. Ordinary P2 attack only after the
  // actual physical P1 first k1 has connected and P1 is unoccupied.
  const caller=Number(stack.match(/at sampleNeutral[^\n]*stock-arcade-candidate-ai\.mjs:(\d+):\d+/)?.[1]);
  const hit=g.contacts.some(c=>c.kind==='hit'&&c.attacker==='p1'&&c.hitVO?.id==='k1'),free=["idle","walk"].includes(g.p2.pose)&&g.p2.actionState===0;
  const cpuResult=typeof resultControl==='string'&&resultControl.startsWith('cpu-'),timed=typeof resultControl==='string'&&resultControl.endsWith('-time');
  const done=timed&&g.contacts.some(c=>c.round===g.round&&c.kind==='hit'&&c.attacker===(cpuResult?'p2':'p1')&&c.hitVO?.id==='k1');
  const retreat=resultControl==='cpu-ko'&&Math.min(g.p1.x,g.p2.x)<220;
  const ordinary=caller===attackLine&&free&&(!resultControl&&hit&&g.p1.actionState===0&&Math.abs(g.p1.x-g.p2.x)<=100||
    cpuResult&&g.phase==='battle'&&!done&&!retreat&&Math.abs(g.p1.x-g.p2.x)<70);
  const move=cpuResult&&!done&&!ordinary&&(g.p1.isTouchSide||g.p2.isTouchSide)&&caller===moveLine;
  const roll=ordinary?.0499:move?.15:.95;
  rows.push({kind:'cpu',tick:g.tick,caller,roll,attack:ordinary,...(move?{move:true}:{})});return roll;
 }
 Object.defineProperty(w,'__bvnR3Fixture',{value:Object.freeze({controlledRoll,observe}),configurable:false});
}

// These are assertions on the live browser's public witness, not a resource
// authority. Future R3 intro must expose its exact-resource ownership witness
// just as R2 exposes independent Kon, without leaking raw owner objects.
export function assertArcadeBleachThirdOpening(previous,arcade,intro,observed,missionDraws,{playable=true,representative=false}={}){
 assert.equal(previous.mission.index,1);assert.equal(previous.mission.p1.fighter,'naruto');
 assert.equal(previous.mission.p2.fighter,'renji');assert.equal(previous.series.winner,1);assert.equal(previous.series.p1Wins,2);
 assert(['ko','time-over'].includes(previous.series.cause));assert.equal(previous.seriesClock.sourceIndex,1);
 assert.deepEqual(previous.seriesClock.receipt,previous.series);
 assert.equal(arcade.phase,playable?'bleach-third-active':'bleach-third-round-boundary');assert.equal(arcade.mission.index,2);
 assert.deepEqual(arcade.mission.p2,{fighter:'ichigo_wanjie',assister:'uryuu'});assert.equal(arcade.mission.map,'liuhunjie');
 assert.deepEqual(arcade.mission.enemyPool,['ichigo_wanjie','rukia_shijie','byakuya']);
 assert.equal(arcade.mission.score,previous.mission.score+4000);assert.equal(missionDraws,3);
 assert.deepEqual(observed.rows.filter(x=>x.kind==='mission'),representative?[]:[{kind:'mission',index:2,draw:3,roll:0}]);
 assert.equal(arcade.loaded.jobs,6);assert.equal(arcade.loaded.floorCount,6);assert.deepEqual([arcade.loaded.hpRate,arcade.loaded.enemyAttackRate],[1,1]);
 assert.equal(intro.index,2);assert.equal(intro.id,'ichigo_wanjie');assert.equal(intro.map,'liuhunjie');assert.equal(intro.playable,playable);assert.equal(intro.finished,true);
 assert.deepEqual(intro.loading.map(r=>[r.id,r.seat]),[['naruto',1],['ichigo_wanjie',2],['kon',1],['uryuu',2],['liuhunjie',null],[null,null]]);
 // The future production witness must be derived from exact signed resources,
 // not simply compare string labels or expose mutable media objects.
 assert.deepEqual(intro.assistOwners,{p1:'kon',p2:'uryuu',independent:true});
 assert.equal(intro.clockOrigin,'winner');assert.equal(intro.clockHandoff.sameClock,true);
 assert.deepEqual(intro.clockHandoff.before,previous.seriesClock.clock);
 const before=intro.clockHandoff.before,after=intro.clockHandoff.after;
 assert.deepEqual([after.round,after.gameTime,after.renderTimeFrame,after.renderAnimateFrame,after.renderAnimateGap],
  [1,after.gameTimeMax,before.renderTimeFrame,before.renderAnimateFrame,1]);
 assert.deepEqual(intro.cast.map(a=>[a.id,a.hp,a.hpMax]),[['naruto',500,500],['ichigo_wanjie',500,500]]);
 const starts=intro.events.filter(x=>x.type==='actor-intro').map(x=>[x.id,x.startFrame,x.idleFrame]);
 assert.deepEqual(starts,[['naruto',1118,1179],['ichigo_wanjie',912,970]]);
 assert.deepEqual(intro.events.filter(x=>x.type==='intro-idle').map(x=>[x.id,x.sourceFrame]),[['naruto',1179],['ichigo_wanjie',970]]);
 assert(intro.events.some(x=>x.type==='intro-sound'&&x.id==='naruto'&&x.frame===1121&&x.samples===9792));
 assert(intro.events.some(x=>x.type==='intro-sound'&&x.id==='ichigo_wanjie'&&x.frame===938&&x.samples===34919));
 assert(observed.draw.narutoIntro>0&&observed.draw.bankaiIntro>0);
 assert(observed.audio.some(x=>x[0]===34919&&x[1]===22050&&x[2]===1));
}

export async function trialArcadeBleachThirdOrdinary({page,previous,read,step,errors=[],limit=900}){
 // `read` returns the actual arcade/intro projections; `step` advances the
 // existing normal browser clock only. No shadow game or injected entities.
 let first=await read(),observed=await page.evaluate(()=>window.__bvnR3Fixture.observe());
 assertArcadeBleachThirdOpening(previous,first.arcade,first.intro,observed,first.missionDraws);
 let held=null,pressed=false,latest=first;
 try{
  for(let i=0;i<limit;i++){
   latest=await read();const g=latest.intro.ground;
   if(errors.length||!g||g.reason||latest.arcade.phase!=='bleach-third-active')throw Error('R3 real source boundary '+JSON.stringify({errors,phase:latest.arcade.phase,reason:g?.reason,actors:[g?.p1,g?.p2],contacts:g?.contacts,decisions:g?.decisions?.slice(-5)}));
   const p1Hit=g.contacts.some(c=>c.kind==='hit'&&c.attacker==='p1'&&c.hitVO?.id==='k1'),p2Hit=g.contacts.some(c=>c.kind==='hit'&&c.attacker==='p2'&&c.hitVO?.id==='k1');
   if(p1Hit&&p2Hit)break;
   if(pressed){await page.keyboard.up('j');pressed=false;}
   const gap=Math.abs(g.p1.x-g.p2.x),free=['idle','walk'].includes(g.p1.pose)&&g.p1.actionState===0;
   const moving=free&&gap>(p1Hit?40:36)?(g.p1.x<g.p2.x?'d':'a'):null;
   if(held!==moving){if(held)await page.keyboard.up(held);if(moving)await page.keyboard.down(moving);held=moving;}
   if(!p1Hit&&!held&&free&&gap<=36&&['idle','walk'].includes(g.p2.pose)){await page.keyboard.down('j');pressed=true;}
   await step(17);
  }
 }finally{if(held)await page.keyboard.up(held);if(pressed)await page.keyboard.up('j');}
 latest=await read();const g=latest.intro.ground;
 observed=await page.evaluate(()=>window.__bvnR3Fixture.observe());
 const p1=g.contacts.find(c=>c.kind==='hit'&&c.attacker==='p1'&&c.hitVO?.id==='k1'),p2=g.contacts.find(c=>c.kind==='hit'&&c.attacker==='p2'&&c.hitVO?.id==='k1');
 const result={source:'controlled legal original draw and CPU attack-only sample; physical P1',mission:latest.arcade.mission,contacts:g.contacts,actors:[g.p1,g.p2],score:g.score,missionDraws:latest.missionDraws,decisions:g.decisions.slice(-10),observed};
 console.log(JSON.stringify({thirdOrdinary:result}));
 assert(p1&&p2,'actual bilateral k1 required');assert([132,133].includes(p1.frame)&&[148,149].includes(p2.frame));
 assert.deepEqual([p1.hitType,p1.hpBefore-p1.hpAfter,p2.hitType,p2.hpBefore-p2.hpAfter],[2,20,1,30]);
 assert.equal(g.p1.actorSymbol,737);assert.equal(g.p2.actorSymbol,1168);
 assert.equal(g.score,latest.arcade.mission.score+g.contacts.filter(c=>c.attacker==='p1'&&c.kind==='hit').length*16);
 assert.equal(latest.missionDraws,3);assert(observed.rows.some(x=>x.kind==='cpu'&&x.attack&&x.roll===.0499));
 assert(g.decisions.some(d=>d.action==='attack'&&d.draws.some(x=>x.key==='attack'&&x.pass&&x.roll===.0499)),'actual original selected CPU grant');
 assert(observed.draw.narutoJ>0&&observed.draw.narutoHurt>0&&observed.draw.bankaiJ>0&&observed.draw.bankaiHurt>0);
 assert(observed.audio.some(x=>x[0]===8064&&x[1]===44100&&x[2]===1));
 for(const key of ['KeyA','KeyD','KeyJ'])assert.equal(observed.keys.filter(([kind,k])=>kind==='keydown'&&k===key).length,observed.keys.filter(([kind,k])=>kind==='keyup'&&k===key).length);
 assert(observed.keys.some(([kind,key])=>kind==='keydown'&&key==='KeyJ'));assert.deepEqual(errors,[]);
 return result;
}
