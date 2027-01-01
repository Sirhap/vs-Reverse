// Test-only R3 extension. Install the read-only media probe before navigation.
// The existing single RNG wrapper calls controlledRoll only for the third
// actual mission draw. This helper observes the original opening media; no
// actor, clock, HP, mission or result is changed.
import assert from 'node:assert/strict';

export function installArcadeBleachThirdProbe(){
 const w=window,rows=[],draw={narutoIntro:0,bankaiIntro:0},audio=[];
 const evidence=()=>w.bvnStockBleachThirdIntro;
 const observe=()=>JSON.parse(JSON.stringify({rows,draw,audio}));
 const a=CanvasRenderingContext2D.prototype.drawImage;
 CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
  const result=Reflect.apply(a,this,[image,...args]),e=evidence();
  if(!e||this.canvas.id!=='duel'||args.length!==8)return result;
  const [x,y]=[image.width,image.height],g=e.ground;
  if(!g){
   if(x===172&&y===2737&&e.cast?.[0]?.actionState===60)draw.narutoIntro++;
   if(x===306&&y===3641&&e.cast?.[1]?.actionState===60)draw.bankaiIntro++;
  }
  return result;
 };
 const start=AudioBufferSourceNode.prototype.start;
 AudioBufferSourceNode.prototype.start=function(...args){if(evidence()&&this.buffer&&!this.loop)audio.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);return Reflect.apply(start,this,args);};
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
  return null;
 }
 Object.defineProperty(w,'__bvnR3Fixture',{value:Object.freeze({controlledRoll,observe}),configurable:false});
}

// These are assertions on the live browser's public witness, not a resource
// authority. The actual R3 intro reports its exact-resource ownership without
// leaking raw owner objects.
export function assertArcadeBleachThirdOpening(previous,arcade,intro,observed,missionDraws){
 assert.equal(previous.mission.index,1);assert.equal(previous.mission.p1.fighter,'naruto');
 assert.equal(previous.mission.p2.fighter,'renji');assert.equal(previous.series.winner,1);assert.equal(previous.series.p1Wins,2);
 assert(['ko','time-over'].includes(previous.series.cause));assert.equal(previous.seriesClock.sourceIndex,1);
 assert.deepEqual(previous.seriesClock.receipt,previous.series);
 assert.equal(arcade.phase,'bleach-third-round-boundary');assert.equal(arcade.mission.index,2);
 assert.deepEqual(arcade.mission.p2,{fighter:'ichigo_wanjie',assister:'uryuu'});assert.equal(arcade.mission.map,'liuhunjie');
 assert.deepEqual(arcade.mission.enemyPool,['ichigo_wanjie','rukia_shijie','byakuya']);
 assert.equal(arcade.mission.score,previous.mission.score+4000);assert.equal(missionDraws,3);
 assert.deepEqual(observed.rows.filter(x=>x.kind==='mission'),[{kind:'mission',index:2,draw:3,roll:0}]);
 assert.equal(arcade.loaded.jobs,6);assert.equal(arcade.loaded.floorCount,6);assert.deepEqual([arcade.loaded.hpRate,arcade.loaded.enemyAttackRate],[1,1]);
 assert.equal(intro.index,2);assert.equal(intro.id,'ichigo_wanjie');assert.equal(intro.map,'liuhunjie');assert.equal(intro.playable,false);assert.equal(intro.finished,true);
 assert.deepEqual(intro.loading.map(r=>[r.id,r.seat]),[['naruto',1],['ichigo_wanjie',2],['kon',1],['uryuu',2],['liuhunjie',null],[null,null]]);
 // The production witness must be derived from exact signed resources,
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
