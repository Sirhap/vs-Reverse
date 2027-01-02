import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import * as missions from "../core/stock-arcade-mission.mjs";
import * as roles from "../core/stock-arcade-bleach-ordinary-round-role.mjs";
import * as winners from "../core/stock-arcade-winner-flow.mjs";
import {readStockArcadeOppositeStageSource,readStockArcadeOppositeWinnerSource} from "../core/stock-arcade-opposite-stage-source.mjs";
import {readArcadeBleachSixthNeutralGrant} from "../core/stock-arcade-candidate-ai.mjs";
import {createStockLoadingFighterExecutor} from "../core/stock-loading-fighter-executor.mjs";
import {loadOriginalArcadeBleachThirdResource} from "../core/original-arcade-bleach-third-resources.mjs";
import {createStockInitialLoading} from "../core/stock-initial-loading-state.mjs";
const json=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),"utf8"));
const catalog=await missions.decodeOriginalArcadeMission(await readFile(new URL("../assets/stock-arcade/mission.json",import.meta.url)));
const loading=await json("../assets/loading-model/catalog.json");
const j1=await json("../assets/stock-toushirou-wanjie-j1/manifest.json");
const mainTimeline=await readFile(new URL("../../../decompiled/fighters/toushirou/scripts/toushirou_fla/MainTimeline.as",import.meta.url),"utf8");
const reactions=await json("../assets/stock-toushirou-wanjie-reactions/manifest.json");
function sixth(roll){
 let s=missions.createStockSingleArcade(catalog,{comicType:1,p1:"naruto",assist:"kon"},()=>0);
 for(let i=0;i<5;i++)s=missions.advanceStockArcadeStage(missions.noteStockArcadeResult(s,{winner:1}),{},()=>i===4?roll:0);
 return s;
}
test("R6 exact original Single source draws all three choices, independent Kenpachi and Shuangji three-platform source; no copied rates",()=>{
 const pool=["toushirou_wanjie","byakuya_wanjie","mayuri"];
 for(const [i,roll] of [0,.5,.99].entries()){
  const m=sixth(roll),s=readStockArcadeOppositeStageSource(m);
  assert.deepEqual([m.index,m.p2.fighter,m.p2.assister,m.map,m.attackRate,m.hpRate],[5,pool[i],"kenpachi","shuangji",1,1]);
  assert.deepEqual(m.enemyPool,pool);assert.equal(s.index,5);assert.equal(s.enemyAssist.sourceSeat,1);
  const q=createStockInitialLoading({fighters:["naruto",pool[i]],assists:["kon","kenpachi"],mapId:m.map,fighterModel:loading.fighterModel,mapModel:loading.mapModel},{mode:20});
  assert.deepEqual(q.queue.map(j=>[j.kind,j.id]),[["fighter","naruto"],["fighter",pool[i]],["assist","kon"],["assist","kenpachi"],["map","shuangji"],["fight-bgm",null]]);
  assert.equal(q.mapBgm,"assets/bgm/wind.mp3");
 }
});
test("raw R6 mission/copy cannot grant winner, clock/loading/ordinary owners or resources",async()=>{
 let called=0;
 for(const m of [sixth(0),{...sixth(0)},null]){
  assert.equal(winners.isStockArcadeOppositeWinnerSixthStage(m),false);
  assert.equal(roles.isStockArcadeToushirouSixthStage(m),false);
  assert.equal(readStockArcadeOppositeWinnerSource(m),null);
  assert.equal(roles.readStockArcadeBleachOrdinaryRoundRole({mission:m}),null);
  assert.throws(()=>createStockLoadingFighterExecutor({mode:20,mission:m,loadFighterPacks(){called++;},onCallback(){called++;},onBoundary(){called++;}}),/Original executor mode required/);
  for(const job of [{kind:"fighter",id:"toushirou_wanjie",seat:2},{kind:"assist",id:"kenpachi",seat:2},{kind:"map",id:"shuangji",seat:null},{kind:"fight-bgm",id:null,seat:null}])
    assert.equal(await loadOriginalArcadeBleachThirdResource({mission:m,job}),null);
 }
 assert.equal(called,0);
});
test("R6 #894 original four K1 marker frames, original death and exact shared fly/die registration, source only",()=>{
 const r=roles.readStockArcadeBleachOrdinaryRoundSource("toushirou_wanjie");
 assert(r);assert.deepEqual([r.index,r.map,r.assist,r.motion.symbol,r.motion.hurt,r.motion.heavy],[5,"shuangji","kenpachi",894,1039,4]);
 assert.deepEqual(r.motion.neutral,[15,150,158,163,167,[],[]]);assert.deepEqual(r.motion.dash,[20,21,27,30]);
 assert.deepEqual(r.k1,{frames:[152,153,154,155],vo:{id:"k1",power:30,hitType:1,hitx:3,hity:0,hurtTime:400,hurtType:0,isBreakDef:false}});
 assert.deepEqual(r.k1.frames,Object.keys(j1.rows).filter(k=>j1.rows[k][2]).map(Number));assert.equal(j1.audio[154].count,8064);
 const root=f=>reactions.rows[f][0][0][0];assert.deepEqual(r.death.hurtShape,Array.from({length:8},(_,i)=>root(1039+i)));
 assert.deepEqual([r.death.bounce,r.death.bounceShape,r.death.down,r.death.downShape,r.death.deathVoiceId],[1067,root(1067),1076,root(1076),2]);
 assert.equal(reactions.voices.die,undefined);assert.deepEqual([reactions.voices.fly.id,reactions.voices.fly.count,reactions.voices.fly.hz,reactions.voices.fly.channels],[2,9216,22050,2]);
 const src=mainTimeline.slice(mainTimeline.indexOf("internal function frame3()"));assert(src.includes("defineDieSound(snd_hurt2)"));
 assert.deepEqual(r.winner,{start:1206,stop:1230,sound:1212,children:6,childrenFrom:1212});
 assert.equal(reactions.children[root(1212)].length,6);
 const grant=readArcadeBleachSixthNeutralGrant("toushirou_wanjie","attack");assert.equal(grant.frame,150);assert(grant.body.width>0&&grant.body.height>0);
});
test("R6 opening uses authored F1187 idle callback instead of sampling F1188 of old training actor factory",async()=>{
 const {readStockArcadeSixthIntroIdleFrame}=await import("../core/stock-first-round-intro.mjs");
 const src=await readFile(new URL("../../../decompiled/fighters/toushirou/scripts/toushirou_fla/万解全动作_8.as",import.meta.url),"utf8");
 assert.match(src,/1186,this\.frame1187/);
 assert.match(src,/function frame1120\(\).*?\{\s*parent\.\$effect_ctrler\.shine\(\);\s*parent\.\$effect_ctrler\.endShake\(\)/s);
 const eff=await readFile(new URL("../../../decompiled/main/scripts/net/play5d/game/bvn/fighter/ctrler/FighterEffectCtrl.as",import.meta.url),"utf8");assert.match(eff,/param1 == 16777215 \? 0\.3 : 0\.2/);
 assert.match(src,/function frame1187\(\).*?\{\s*parent\.\$mc_ctrler\.idle\(\)/s);
 assert.equal(readStockArcadeSixthIntroIdleFrame("toushirou_wanjie"),1187);
 assert.equal(readStockArcadeSixthIntroIdleFrame("toushirou"),null);
});

test("R6 source normal ground qualification refuses upper floor, wrong stage, copy and lethal simultaneous contact",async()=>{
 const {readStockFirstJHitVO}=await import("../core/stock-first-j.mjs"),role=roles.readStockArcadeBleachOrdinaryRoundSource("toushirou_wanjie");
 const base={actionState:0,pose:"idle",active:"move",actionLabel:"站立",frame:1,cachedBodyFrame:1,y:572,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,attackRate:1,canBeHit:true,hitGap:0,hp:20};
 const p1={...base,id:"naruto",slot:"p1",actorSymbol:737,heavy:3,x:450,facing:1},p2={...base,id:"toushirou_wanjie",slot:"p2",actorSymbol:894,heavy:4,x:480,facing:-1};
 for(const seat of [1,2]){
  const vo=seat===1?readStockFirstJHitVO("naruto"):role.k1.vo,frame=seat===1?132:152,a={...(seat===1?p1:p2),hp:500,frame,cachedBodyFrame:frame,actionState:10,actionLabel:"砍1",active:seat===1?"attack":"candidate-j"},b=seat===1?p2:p1;
  const hit={attacker:seat===1?"naruto":"p2",target:seat===1?"toushirou_wanjie":"p1",frame,hitVO:vo,power:vo.power,pushX:vo.hitx*a.facing,hitType:vo.hitType,hurtVelocity:{x:vo.hitx*a.facing,y:0},hpBefore:20,hpAfter:0,hitRect:{x:450,y:500,width:20,height:20}};
  const req={role,mode:20,stage:{id:"shuangji",left:0,right:1000,playerBottom:572},attacker:a,victim:b,hit,autoEndRoundAble:true,endLocked:false,isTimerOver:false};
  assert.deepEqual(roles.qualifyStockArcadeBleachOrdinaryGroundK1(req),{seat,pushX:vo.hitx*a.facing});
  for(const bad of [{...req,role:{...role}},{...req,stage:{...req.stage,id:"liuhunjie"}},{...req,attacker:{...a,y:478.6},victim:{...b,y:478.6}}, {...req,victim:{...b,isTouchSide:true}},{...req,simultaneous:true},{...req,isTimerOver:true}])assert.equal(roles.qualifyStockArcadeBleachOrdinaryGroundK1(bad),null);
 }
});
