// Source-only role and shape facts, not a production actor/KO/timer receipt.
import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import * as missions from "../core/stock-arcade-mission.mjs";
import * as roles from "../core/stock-arcade-bleach-ordinary-round-role.mjs";
import {readArcadeBleachFourthNeutralGrant} from "../core/stock-arcade-candidate-ai.mjs";
import {readStockFirstJHitVO} from "../core/stock-first-j.mjs";
import {addStockSingleArcadeRoundEndScore,addStockSingleArcadeHitScore} from "../core/stock-single-arcade-score.mjs";

const json=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),"utf8"));
const catalog=await missions.decodeOriginalArcadeMission(await readFile(new URL("../assets/stock-arcade/mission.json",import.meta.url)));
const reactions=await json("../assets/stock-kenpachi-reactions/manifest.json"),j1=await json("../assets/stock-kenpachi-j1/manifest.json");

test("R4 Kenpachi exact original heavy5 #503 first J/reaction/win source registered, not a roster alias",()=>{
 const role=roles.readStockArcadeBleachOrdinaryRoundSource("kenpachi");
 assert(role);assert.deepEqual([role.index,role.map,role.assist],[3,"zoulang","yachiru"]);
 assert.deepEqual([role.motion.symbol,role.motion.heavy,role.motion.energy,role.motion.hurt],[503,5,100,1060]);
 assert.deepEqual(role.motion.neutral,[18,136,142,147,149,["zhao1"],[]]);assert.deepEqual(role.motion.dash,[23,26,30,35]);
 assert.deepEqual(role.k1,{frames:[137,138],vo:{id:"k1",power:40,hitType:1,hitx:3,hity:0,hurtTime:200,hurtType:0,isBreakDef:false}});
 const grant=readArcadeBleachFourthNeutralGrant("kenpachi","attack");assert.equal(grant.frame,136);assert(grant.body.width>0&&grant.body.height>0);assert.equal(grant.breaks,false);
 assert.equal(reactions.actor,503);const symbol=frame=>reactions.rows[frame][0][0][1],d=role.death,w=role.winner;
 assert.deepEqual(d.hurtShape,Array.from({length:8},(_,i)=>symbol(d.hurt+i)));assert.deepEqual([d.hurt,d.bounce,d.down],[1060,1089,1096]);
 assert.deepEqual([d.bounceShape,d.downShape],[symbol(d.bounce),symbol(d.down)]);
 assert.deepEqual([w.start,w.stop,w.sound,w.children],[1202,1220,1206,0]);
 assert.equal(reactions.children[symbol(w.stop)].length,1);assert(reactions.rows[w.stop][3].length>0);
 assert.deepEqual([reactions.audio[w.sound].id,reactions.audio[w.sound].count,reactions.audio[w.sound].hz],[277,21888,11025]);
 assert.deepEqual([reactions.voices.hurt.id,reactions.voices.hurt.count,reactions.voices.hurt.hz],[1,7200,11025]);
 assert.deepEqual([j1.audio[138].id,j1.audio[138].count,j1.audio[138].hz],[55,8064,44100]);
 assert.equal(roles.readStockArcadeBleachOrdinaryRoundSource("ikkaku"),null);
});

test("Kenpachi native J source hold/launch/sound/endAct/resume reuse existing source clock",()=>{
 const m=roles.readStockArcadeBleachOrdinaryRoundSource("kenpachi").motion;
 let j=m.enter({id:"kenpachi",actorSymbol:503,x:500,y:554,facing:-1,vecX:0,vecY:0,pose:"idle",frame:1},{attack:true},{alive:true,grounded:true});
 assert.equal(j.frame,136);assert.equal(m.step(j,{animation:true,worldRan:false}),j);
 const rows=[];
 while(j.pose!=="idle"){
  j=m.step(j,{animation:true});rows.push([j.frame,j.vecX,j.soundFrame,j.actionState]);assert(rows.length<20);
 }
 assert.deepEqual(rows[0],[137,-5,null,10]);assert.deepEqual(rows.filter(x=>x[2]!==null).map(x=>x[2]),[138]);
 assert.deepEqual(rows.find(x=>x[0]===147).slice(2),[null,40]);assert.deepEqual(rows.at(-1),[1,0,null,0]);
});

test("raw original fourth choice and copied mission cannot enroll actual R4 or substitute Yachiru",()=>{
 const m=missions.createStockSingleArcade(catalog,{comicType:1,p1:"naruto",assist:"kon",aiLevel:1,keyMode:1},()=>0);
 const next=(s,roll=0)=>missions.advanceStockArcadeStage(missions.noteStockArcadeResult(s,{winner:1}),{},()=>roll);
 const r4=next(next(next(m,.99),0),0);assert.deepEqual([r4.index,r4.p2,r4.map],[3,{fighter:"kenpachi",assister:"yachiru"},"zoulang"]);
 for(const mission of [m,r4,{...r4},null,next(next(next(m,.99),0),.5)]){
  assert.equal(roles.isStockArcadeKenpachiFourthStage(mission),false);
  assert.equal(roles.readStockArcadeBleachOrdinaryRoundRole({mission,entry:{id:"kenpachi"},resources:{mode:20,mission},receipts:[]}),null);
 }
});

test("pure shape gate distinguishes P1 20 and P2 raw40/3px with exact heavy and ground, never a live KO",()=>{
 const role=roles.readStockArcadeBleachOrdinaryRoundSource("kenpachi");
 const base={actionState:0,pose:"idle",active:"move",actionLabel:"站立",frame:1,cachedBodyFrame:1,y:554,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,attackRate:1,canBeHit:true,hitGap:0,hp:20};
 const p1={...base,id:"naruto",slot:"p1",actorSymbol:737,heavy:3,x:450,facing:1},p2={...base,id:"kenpachi",slot:"p2",actorSymbol:503,heavy:5,x:480,facing:-1};
 for(const seat of [1,2]){
  const vo=seat===1?readStockFirstJHitVO("naruto"):role.k1.vo,frame=seat===1?132:137,a={...(seat===1?p1:p2),hp:500,frame,cachedBodyFrame:frame,actionState:10,actionLabel:"砍1",active:seat===1?"attack":"candidate-j"},b=seat===1?p2:p1;
  const hit={attacker:seat===1?"naruto":"p2",target:seat===1?"kenpachi":"p1",frame,hitVO:vo,power:vo.power,pushX:vo.hitx*a.facing,hitType:vo.hitType,hurtVelocity:{x:vo.hitx*a.facing,y:0},hpBefore:20,hpAfter:0,hitRect:{x:450,y:500,width:20,height:20}};
  const req={role,mode:20,stage:{id:"zoulang",left:0,right:1307,playerBottom:554},attacker:a,victim:b,hit,autoEndRoundAble:true,endLocked:false,isTimerOver:false};
  assert.deepEqual(roles.qualifyStockArcadeBleachOrdinaryGroundK1(req),{seat,pushX:vo.hitx*a.facing});
  for(const bad of [{...req,role:{...role}},{...req,stage:{...req.stage,id:"liuhunjie",playerBottom:570}},{...req,attacker:{...a,heavy:4}},
    {...req,victim:{...b,isTouchSide:true}},{...req,simultaneous:true},{...req,hit:{...hit,hitVO:{...vo,power:seat===1?40:20}}}])assert.equal(roles.qualifyStockArcadeBleachOrdinaryGroundK1(bad),null);
 }
});

test("source score distinguishes a real wounded HP460 KO from full HP500, not a fabricated fixed bonus",()=>{
 let s=110400;const hitVO=readStockFirstJHitVO("naruto");
 for(let round=1;round<=2;round++){
  for(let i=0;i<24;i++)s=addStockSingleArcadeHitScore(s,{mode:20,keyMode:1,ownerTeam:1,ownerIsFighter:true,targetIsFighter:true,targetActionState:21,hitVO});
  const before=s;s=addStockSingleArcadeRoundEndScore(s,{mode:20,keyMode:1,winnerTeam:1,loserHp:0,p1Hp:round===1?460:500,p1HpMax:500,lastMainHitIdAtDie:"k1"});
  assert.equal(s-before,round===1?2400:16000);
  s=addStockSingleArcadeHitScore(s,{mode:20,keyMode:1,ownerTeam:1,ownerIsFighter:true,targetIsFighter:true,targetActionState:21,hitVO});
  assert.equal(s,round===1?113200:129600);
 }
});
