import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import * as missions from "../core/stock-arcade-mission.mjs";
import {readStockArcadeBleachOrdinaryRoundSource,readStockArcadeBleachOrdinaryRoundRole,qualifyStockArcadeBleachOrdinaryGroundK1,qualifyStockArcadeBleachOrdinaryTimeout} from "../core/stock-arcade-bleach-ordinary-round-role.mjs";
import {STOCK_ARCADE_BANKAI_ORDINARY} from "../core/stock-arcade-bleach-third-ordinary.mjs";
import {readStockFirstJHitVO} from "../core/stock-first-j.mjs";

const catalog=await missions.decodeOriginalArcadeMission(await readFile(new URL("../assets/stock-arcade/mission.json",import.meta.url)));
const manifest=JSON.parse(await readFile(new URL("../assets/stock-ichigo-wanjie-encounter/manifest.json",import.meta.url),"utf8"));
const first=()=>missions.createStockSingleArcade(catalog,{comicType:1,p1:"naruto",assist:"kon",aiLevel:1,keyMode:1},()=>0);
const next=(s,roll=0)=>missions.advanceStockArcadeStage(missions.noteStockArcadeResult(s,{winner:1}),{},()=>roll);

test("Bankai ordinary round source uses the separately signed F3 original hurt, down, victory and PCM rows",()=>{
 const role=readStockArcadeBleachOrdinaryRoundSource("ichigo_wanjie"),p=role.death,w=role.winner;
 assert.equal(manifest.actor,1168);assert.equal(role.id,"ichigo_wanjie");assert.deepEqual([role.index,role.map,role.assist],[2,"liuhunjie","uryuu"]);
 assert.deepEqual([p.actorSymbol,p.hurt,p.bounce,p.down,p.deathVoiceId],[1168,826,855,862,4]);
 const cel=frame=>manifest.rows[frame][0][0][0];
 assert.deepEqual(p.hurtShape,Array.from({length:8},(_,i)=>cel(p.hurt+i)));
 assert.deepEqual([p.bounceShape,p.downShape],[cel(p.bounce),cel(p.down)]);
 assert.deepEqual([w.start,w.stop,w.sound,w.children,w.childrenFrom],[989,1011,994,36,1011]);
 assert.equal(manifest.children[cel(w.stop)].length,w.children);
 assert.deepEqual([manifest.audio[w.sound].id,manifest.audio[w.sound].count,manifest.audio[w.sound].hz],[1141,58204,22050]);
 assert.deepEqual(manifest.voiceRoles.die,["voice-4"]);assert.deepEqual([manifest.audio["voice-4"].count,manifest.audio["voice-4"].hz],[70905,22050]);
 assert.equal(readStockArcadeBleachOrdinaryRoundSource("ichigo"),null);
});

test("Bankai original first J source clock holds, emits F149 sound once, grants F151 follow, and returns to F1",()=>{
 const profile=STOCK_ARCADE_BANKAI_ORDINARY,actor={id:"ichigo_wanjie",actorSymbol:1168,pose:"idle",frame:1,x:500,y:570,facing:-1,vecX:0,vecY:0};
 let state=profile.enter(actor,{attack:true},{alive:true,grounded:true});
 assert.equal(state.frame,145);assert.equal(profile.step(state,{worldRan:false,animation:true}),state);
 const heard=[],frames=[145];let grant=null;
 while(state.pose!=="idle"){
  const current=state;state=profile.step(state,{animation:true});
  frames.push(state.frame);if(state.soundFrame)heard.push(state.soundFrame);
  if(state.frame===151){assert.equal(state.vecX,0);grant=profile.step(state,{animation:true,input:{attack:true}});}
  assert(frames.length<20);
  if(current.frame===150)assert.equal(state.actionState,10);
 }
 assert.deepEqual(heard,[149]);assert.deepEqual(frames,[145,146,147,148,149,150,151,152,153,154,155,156,1]);
 assert.deepEqual([grant.frame,grant.actionLabel,grant.pose],[162,"砍2","handoff"]);
 assert.deepEqual([state.frame,state.actionState,state.vecX],[1,0,0]);
});

test("Generic role data does not create actual round enrollment from raw original draws, copies, wrong stages or fake media",()=>{
 const r1=first(),r2=next(r1,.99),r3=next(r2),r4=next(r3,.5);
 assert.deepEqual([r4.index,r4.enemyPool,r4.p2,r4.map,r4.attackRate,r4.hpRate],[3,["kenpachi","ikkaku","toushirou"],{fighter:"ikkaku",assister:"yachiru"},"zoulang",1,1]);
 for(const mission of [r1,r2,r3,r4,{...r3},null])
  assert.equal(readStockArcadeBleachOrdinaryRoundRole({mission,entry:{id:"ichigo_wanjie"},resources:{mode:20,mission},receipts:[]}),null);
});

// These fabricated geometry rows exercise the pure source qualification only;
// no test here creates an owned live strike, death, score or battle receipt.
function shape(role,seat){
 const p1={id:"naruto",slot:"p1",actorSymbol:737,heavy:3,attackRate:1,x:460,y:570,facing:1,hp:20,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,frame:1,cachedBodyFrame:1,canBeHit:true,hitGap:0,actionState:0,active:"move",actionLabel:"站立"};
 const p2={...p1,id:role.id,slot:"p2",actorSymbol:role.death.actorSymbol,x:500,facing:-1};
 const a=seat===1?p1:p2,b=seat===1?p2:p1,first=seat===1?132:role.k1.frames[0],vo=seat===1?readStockFirstJHitVO("naruto"):role.k1.vo;
 Object.assign(a,{hp:500,actionState:10,actionLabel:"砍1",active:seat===1?"attack":"candidate-j",frame:first,cachedBodyFrame:first});
 b.hp=vo.power;
 const hit={attacker:seat===1?"naruto":"p2",target:seat===1?role.id:"p1",frame:first,hitVO:vo,hpBefore:b.hp,hpAfter:0,hitRect:{x:480,y:530,width:20,height:20},power:vo.power,pushX:2*a.facing,hitType:vo.hitType,hurtVelocity:{x:2*a.facing,y:0}};
 return {role,mode:20,stage:{id:role.map,left:100,right:1000,playerBottom:570},attacker:a,victim:b,hit,autoEndRoundAble:true,endLocked:false,isTimerOver:false};
}
test("Source-only ordinary geometry distinguishes R2 damage and R3 30-power opposite hit, without admitting wrong/copy role or unsupported edge",()=>{
 const renji=readStockArcadeBleachOrdinaryRoundSource("renji"),bankai=readStockArcadeBleachOrdinaryRoundSource("ichigo_wanjie");
 for(const role of [renji,bankai])for(const seat of [1,2]){
  const req=shape(role,seat);
  assert.deepEqual(qualifyStockArcadeBleachOrdinaryGroundK1(req),{seat,pushX:seat===1?2:-2});
  for(const bad of [{...req,role:{...role}},{...req,stage:{...req.stage,id:"louding"}},{...req,simultaneous:true},{...req,counterContact:true},{...req,isTimerOver:true},{...req,endLocked:true},
                   {...req,victim:{...req.victim,isTouchSide:true}},{...req,attacker:{...req.attacker,actorSymbol:642}},{...req,hit:{...req.hit,detached:true}},
                   {...req,hit:{...req.hit,hitVO:{...req.hit.hitVO,power:99}}}])assert.equal(qualifyStockArcadeBleachOrdinaryGroundK1(bad),null);
 }
 const r3=shape(bankai,2);
 assert.equal(r3.hit.hitVO.power,30);
 const tooWeak=shape(bankai,1);tooWeak.victim.hp=30;tooWeak.hit.hpBefore=30;
 assert.equal(qualifyStockArcadeBleachOrdinaryGroundK1(tooWeak),null);
});


test("Bankai CPU fatal at HP20 consumes raw original K1 30, not a truncated/reconstructed HitVO",()=>{
 const role=readStockArcadeBleachOrdinaryRoundSource("ichigo_wanjie"),req=shape(role,2);
 const actualRaw30={...req,victim:{...req.victim,hp:20},hit:{...req.hit,hpBefore:20,hpAfter:0}};
 assert.equal(actualRaw30.hit.hitVO.power,30);
 assert.deepEqual(qualifyStockArcadeBleachOrdinaryGroundK1(actualRaw30),{seat:2,pushX:-2});
 assert.equal(qualifyStockArcadeBleachOrdinaryGroundK1({...actualRaw30,hit:{...actualRaw30.hit,hitVO:{...actualRaw30.hit.hitVO,power:20}}}),null);
 assert.equal(qualifyStockArcadeBleachOrdinaryGroundK1({...actualRaw30,victim:{...actualRaw30.victim,hp:31},hit:{...actualRaw30.hit,hpBefore:31}}),null);
});

test("ordinary TIME source shape admits both actual living unequal leads only, never a draw/result receipt",async()=>{
 const role=readStockArcadeBleachOrdinaryRoundSource("ichigo_wanjie"),req=shape(role,2);
 const idle=a=>({...a,hp:500,pose:"idle",active:"move",actionState:0,frame:1,cachedBodyFrame:1,vecX:0,vecY:0,candidateJ:null});
 const p1=idle(req.victim),p2=idle(req.attacker),src={role,mode:20,stage:req.stage,p1,p2};
 const {resolveTimeout}=await import("../core/battle-clock.mjs");
 assert.equal(qualifyStockArcadeBleachOrdinaryTimeout({...src,p1:{...p1,hp:470}}),true);
 assert.equal(qualifyStockArcadeBleachOrdinaryTimeout({...src,p2:{...p2,hp:480}}),true);
 assert.deepEqual(resolveTimeout(470,500),{winner:2,loser:1,draw:false});
 assert.deepEqual(resolveTimeout(500,480),{winner:1,loser:2,draw:false});
 assert.equal(qualifyStockArcadeBleachOrdinaryTimeout(src),false);
 assert.deepEqual(resolveTimeout(500,500),{winner:null,loser:null,draw:true});
 for(const bad of [{...p1,hp:0},{...p1,hp:470,alive:false},{...p1,hp:470,isTouchSide:true},{...p1,hp:470,inAir:true},
   {...p1,hp:470,vecX:1},{...p1,hp:470,vec2X:1},{...p1,hp:470,pose:"walk",frame:15,cachedBodyFrame:15},
   {...p1,hp:470,candidateJ:{}},{...p1,hp:470,actorSymbol:642},{...p1,hp:470,cachedBodyFrame:15}])
  assert.equal(qualifyStockArcadeBleachOrdinaryTimeout({...src,p1:bad}),false);
 assert.equal(qualifyStockArcadeBleachOrdinaryTimeout({...src,p1:{...p1,hp:470},stage:{...req.stage,id:"xianshi"}}),false);
 assert.equal(qualifyStockArcadeBleachOrdinaryTimeout({...src,p1:{...p1,hp:470},role:{...role}}),false);
});
