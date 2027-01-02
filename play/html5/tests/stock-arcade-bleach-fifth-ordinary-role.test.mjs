// Exact original #2310 source and ground shape tests only, no actual
// Arcade mission/actor/result owner is fabricated.
import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import * as missions from "../core/stock-arcade-mission.mjs";
import * as roles from "../core/stock-arcade-bleach-ordinary-round-role.mjs";
import {readArcadeBleachFifthNeutralGrant} from "../core/stock-arcade-candidate-ai.mjs";
import {readStockFirstJHitVO} from "../core/stock-first-j.mjs";
import {addStockSingleArcadeRoundEndScore,addStockSingleArcadeHitScore} from "../core/stock-single-arcade-score.mjs";
const json=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),"utf8"));
const catalog=await missions.decodeOriginalArcadeMission(await readFile(new URL("../assets/stock-arcade/mission.json",import.meta.url)));
const reactions=await json("../assets/stock-ichigo-xuhua-encounter/manifest.json"),j1=await json("../assets/stock-ichigo-xuhua-j1/manifest.json");

test("R5 exact source F5 #2310 heavy4 ordinary K1/ground death/final child, no fabricated enemy win cue",()=>{
 const role=roles.readStockArcadeBleachOrdinaryRoundSource("ichigo_xuhua");
 assert(role);
 assert.deepEqual([role.index,role.map,role.assist],[4,"shihunjietongdao","orihime"]);
 assert.deepEqual([role.motion.symbol,role.motion.heavy,role.motion.energy,role.motion.hurt],[2310,4,100,897]);
 assert.deepEqual(role.motion.neutral,[17,126,132,139,139,[],[]]);assert.deepEqual(role.motion.dash,[30,31,36,39]);
 assert.deepEqual(role.k1,{frames:[128,129],vo:{id:"k1",power:30,hitType:1,hitx:5,hity:0,hurtTime:250,hurtType:0,isBreakDef:false}});
 assert.equal(reactions.actor,2310);const rootSymbol=f=>reactions.rows[f][0][0][0],d=role.death,w=role.winner;
 assert.deepEqual(d.hurtShape,Array.from({length:8},(_,i)=>rootSymbol(d.hurt+i)));
 assert.deepEqual([d.hurt,d.bounce,d.bounceShape,d.down,d.downShape],[897,925,rootSymbol(925),934,rootSymbol(934)]);
 assert.deepEqual([w.start,w.stop,w.sound,w.children,w.childrenFrom],[1059,1081,null,36,1081]);
 assert.equal(reactions.children[rootSymbol(w.stop)].length,36);
 for(let i=w.start;i<=w.stop;i++)assert.equal(reactions.audio[i],undefined);
 assert.deepEqual(reactions.voiceRoles.die,["voice-4"]);
 const voice=reactions.audio[reactions.voiceRoles.die[0]];assert.deepEqual([d.deathVoiceId,voice.id,voice.count,voice.hz],[4,4,70905,22050]);
 assert.deepEqual([j1.audio[130].id,j1.audio[130].count,j1.audio[130].hz],[1906,8064,44100]);
 assert.deepEqual(Object.keys(j1.rows).filter(f=>j1.rows[f][2]).map(Number),[128,129]);
 const grant=readArcadeBleachFifthNeutralGrant("ichigo_xuhua","attack");
 assert.equal(grant.frame,126);assert(grant.body.width>0&&grant.body.height>0);assert.equal(grant.breaks,false);
 assert.equal(roles.readStockArcadeBleachOrdinaryRoundSource("ichigo_xuhua_half"),null);
});

test("R5 source J clock advances only true callbacks, preserves F128 launch/F130 cue/F132 grant and F139 idle",()=>{
 const m=roles.readStockArcadeBleachOrdinaryRoundSource("ichigo_xuhua").motion;
 const input={attack:true};
 let j=m.enter({id:"ichigo_xuhua",actorSymbol:2310,x:500,y:570,facing:-1,vecX:0,vecY:0,pose:"idle",frame:1},input,{alive:true,grounded:true});
 assert.equal(j.frame,126);assert.equal(m.step(j,{animation:true,worldRan:false}),j);
 const rows=[];let at132;
 while(j.pose!=="idle"){
  j=m.step(j,{animation:true});rows.push([j.frame,j.vecX,j.soundFrame,j.actionState]);if(j.frame===132)at132=j;assert(rows.length<20);
 }
 assert.deepEqual(rows.find(x=>x[0]===128),[128,-14,null,10]);
 assert.deepEqual(rows.filter(x=>x[2]!==null).map(x=>x[2]),[130]);
 assert.deepEqual(rows.at(-1),[1,0,null,0]);
 const later=m.step(at132,{animation:true,input});assert.equal(later.pose,"handoff");assert.equal(later.frame,143);
 assert.equal(m.enter({id:"ichigo_xuhua",actorSymbol:1855,x:500,y:570,facing:1,vecX:0,vecY:0,pose:"idle",frame:1},input,{alive:true,grounded:true}),null);
});

test("legitimate raw fifth original draw/copy do not grant the real R4 Winner source or signed R5 combat",()=>{
 const m=missions.createStockSingleArcade(catalog,{comicType:1,p1:"naruto",assist:"kon"},()=>0);
 const next=(s,roll=0)=>missions.advanceStockArcadeStage(missions.noteStockArcadeResult(s,{winner:1}),{},()=>roll);
 const r5=next(next(next(next(m,.99),0),0),0);
 assert.deepEqual([r5.index,r5.p2,r5.map,r5.hpRate,r5.attackRate],[4,{fighter:"ichigo_xuhua",assister:"orihime"},"shihunjietongdao",1,1]);
 for(const mission of [m,r5,{...r5},null]){
  assert.equal(roles.isStockArcadeFullHollowFifthStage(mission),false);
  assert.equal(roles.readStockArcadeBleachOrdinaryRoundRole({mission,entry:{id:"ichigo_xuhua"},resources:{mode:20,mission},receipts:[]}),null);
 }
});

test("source geometry exact original 20 P1 and 30 P2 K1, not either live opponent receipt or R5 reverse KO authorization",()=>{
 const role=roles.readStockArcadeBleachOrdinaryRoundSource("ichigo_xuhua");
 const base={actionState:0,pose:"idle",active:"move",actionLabel:"站立",frame:1,cachedBodyFrame:1,y:570,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,attackRate:1,canBeHit:true,hitGap:0,hp:20};
 const p1={...base,id:"naruto",slot:"p1",actorSymbol:737,heavy:3,x:450,facing:1},p2={...base,id:"ichigo_xuhua",slot:"p2",actorSymbol:2310,heavy:4,x:480,facing:-1};
 for(const seat of [1,2]){
  const vo=seat===1?readStockFirstJHitVO("naruto"):role.k1.vo,frame=seat===1?132:128,a={...(seat===1?p1:p2),hp:500,frame,cachedBodyFrame:frame,actionState:10,actionLabel:"砍1",active:seat===1?"attack":"candidate-j"},b=seat===1?p2:p1;
  const hit={attacker:seat===1?"naruto":"p2",target:seat===1?"ichigo_xuhua":"p1",frame,hitVO:vo,power:vo.power,pushX:vo.hitx*a.facing,hitType:vo.hitType,hurtVelocity:{x:vo.hitx*a.facing,y:0},hpBefore:20,hpAfter:0,hitRect:{x:450,y:500,width:20,height:20}};
  const req={role,mode:20,stage:{id:"shihunjietongdao",left:0,right:1000,playerBottom:570},attacker:a,victim:b,hit,autoEndRoundAble:true,endLocked:false,isTimerOver:false};
  assert.deepEqual(roles.qualifyStockArcadeBleachOrdinaryGroundK1(req),{seat,pushX:vo.hitx*a.facing});
  for(const bad of [{...req,role:{...role}},{...req,stage:{...req.stage,id:"zoulang",playerBottom:554}},{...req,attacker:{...a,actorSymbol:1855}},
    {...req,victim:{...b,isTouchSide:true}},{...req,simultaneous:true},{...req,isTimerOver:true},{...req,hit:{...hit,hitVO:{...vo,power:seat===1?30:45}}}])assert.equal(roles.qualifyStockArcadeBleachOrdinaryGroundK1(bad),null);
 }
});

test("source score only: first wounded HP470 KO gets original 2400, second full HP500 KO gets 16000",()=>{
 const hitVO=readStockFirstJHitVO("naruto");
 let s=133600;
 for(const hp of [470,500]){
  for(let i=0;i<24;i++)s=addStockSingleArcadeHitScore(s,{mode:20,keyMode:1,ownerTeam:1,ownerIsFighter:true,targetIsFighter:true,hitVO,targetActionState:21});
  s=addStockSingleArcadeRoundEndScore(s,{mode:20,keyMode:1,winnerTeam:1,loserHp:0,p1Hp:hp,p1HpMax:500,lastMainHitIdAtDie:"k1"});
  s=addStockSingleArcadeHitScore(s,{mode:20,keyMode:1,ownerTeam:1,ownerIsFighter:true,targetIsFighter:true,hitVO,targetActionState:21});
 }
 assert.equal(s,152800);
});
