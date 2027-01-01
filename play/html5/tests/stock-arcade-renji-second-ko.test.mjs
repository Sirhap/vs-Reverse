import test from "node:test";
import assert from "node:assert/strict";
import {XIANSHI_STAGE} from "../core/xianshi-stage.mjs";
import {readStockFirstJHitVO} from "../core/stock-first-j.mjs";
import {isArcadeRenjiSecondRoundEnrollment,qualifyArcadeRenjiSecondGroundK1,qualifyArcadeRenjiSecondOrdinaryTimeout,qualifyArcadeRenjiSecondCpuWallK1,advanceArcadeRenjiSecondCpuWallRecoil} from "../core/stock-arcade-bleach-second-round-enrollment.mjs";
import {beginArcadeRenjiSecondGroundKo,ownsStockNormalJKo} from "../core/stock-normal-j-ko.mjs";

// A source-fact matrix, NOT a signed action or a production R2 series.
// The reverse route's k1 shape/VO is from #696 MainTimeline.as/F135–136,
// also consumed by the actual source readRenjiFirstJHitVO. Only the normal
// host's actual terminal receipt can authorize a death.
const renjiVo=Object.freeze({id:"k1",power:20,hitType:1,hitx:2,hity:0,hurtTime:400,hurtType:0,isBreakDef:false});
const narutoVo=readStockFirstJHitVO("naruto");
function facts(seat=1,hp=20,frame=seat===1?132:135,facing=1){
 const body=(id,slot,x)=>({id,slot,x,y:XIANSHI_STAGE.playerBottom,actorSymbol:id==="naruto"?737:696,heavy:3,attackRate:1,
    alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,canBeHit:true,hitGap:0,frame:1,cachedBodyFrame:1,
    actionState:0,active:"move",pose:"idle",facing:-facing,hp,hpMax:500});
 const p1=seat===1,p=body(p1?"naruto":"renji",p1?"p1":"p2",450),v=body(p1?"renji":"naruto",p1?"p2":"p1",490);
 const attacker={...p,frame,cachedBodyFrame:frame,actionState:10,actionLabel:"砍1",active:p1?"attack":"candidate-j",pose:p1?"attack":"j1",facing,hp:500};
 const hit={attacker:p1?"naruto":"p2",target:p1?"renji":"p1",hpBefore:hp,hpAfter:Math.max(0,hp-20),frame,hitVO:p1?narutoVo:renjiVo,
    hitRect:{x:470,y:520,width:25,height:30},...(p1?{power:20,pushX:2*facing}:{hitType:1,hurtVelocity:{x:2*facing,y:0}})};
 return {mode:20,stage:XIANSHI_STAGE,attacker,victim:v,hit,autoEndRoundAble:true,endLocked:false,isTimerOver:false};
}
for(const [seat,frames] of [[1,[132,133]],[2,[135,136]]]){
 test("source R2 k1 exact "+seat+" frames, mirrored normal source damage",()=>{
   for(const frame of frames)for(const facing of [1,-1]){
    const x=facts(seat,20,frame,facing),proof=qualifyArcadeRenjiSecondGroundK1(x);
    assert.deepEqual(proof,{seat,pushX:2*facing});
    assert.equal(qualifyArcadeRenjiSecondGroundK1(facts(seat,21,frame,facing)),null);
    assert(qualifyArcadeRenjiSecondGroundK1(facts(seat,1,frame,facing)));
   }
   assert.equal(qualifyArcadeRenjiSecondGroundK1(facts(seat,20,frames[0]-1)),null);
   assert.equal(qualifyArcadeRenjiSecondGroundK1(facts(seat,20,frames[1]+1)),null);
 });
}
test("real source qualification refuses nonordinary, wrong stage/mode and settlement boundaries",()=>{
 const x=facts();
 const bad=[
   {...x,mode:21},{...x,stage:{...XIANSHI_STAGE,playerBottom:560}},{...x,autoEndRoundAble:false},{...x,endLocked:true},{...x,isTimerOver:true},
   {...x,simultaneous:true},{...x,counterContact:true},{...x,victim:null,hit:{}},{...x,attacker:null},
   {...x,attacker:{...x.attacker,actorSymbol:1302}},{...x,attacker:{...x.attacker,attackRate:1.3}},
   {...x,attacker:{...x.attacker,cachedBodyFrame:131}},{...x,attacker:{...x.attacker,slot:"p2"}},
   {...x,victim:{...x.victim,alive:false}},{...x,victim:{...x.victim,grounded:false,inAir:true}},
   {...x,victim:{...x.victim,isTouchBottom:false}},{...x,victim:{...x.victim,isTouchSide:true}},
   {...x,victim:{...x.victim,defenseActive:true,actionState:20}},{...x,victim:{...x.victim,canBeHit:false}},
   {...x,victim:{...x.victim,hitGap:1}},{...x,victim:{...x.victim,steel:true}},
   {...x,hit:{...x.hit,detached:true}},{...x,hit:{...x.hit,hpBefore:21}},
   {...x,hit:{...x.hit,hpAfter:1}},{...x,hit:{...x.hit,pushX:-2}},
   {...x,hit:{...x.hit,hitVO:{...narutoVo,power:21}}},{...x,hit:{...x.hit,hitVO:{...narutoVo,hurtType:1}}},
   {...x,hit:{...x.hit,hitRect:{x:475,y:520,width:0,height:30}}},
 ];
 for(const b of bad)assert.equal(qualifyArcadeRenjiSecondGroundK1(b),null,JSON.stringify(b));
});
test("source facts are not a production R2 terminal death",()=>{
 for(const seat of [1,2]){
  const x=facts(seat);
  assert(qualifyArcadeRenjiSecondGroundK1(x));
  const mission={mode:20,index:1,comicType:1,p1:{fighter:"naruto",assister:"kon"},p2:{fighter:"renji",assister:"kon"},map:"xianshi"};
  const entry={id:"renji"},resources={mode:20,mission,p2:{stageTwo:entry},map:{scene:"xianshi",stage:XIANSHI_STAGE}},receipts=[];
  assert.equal(isArcadeRenjiSecondRoundEnrollment(mission,entry,resources,receipts),false);
  assert.equal(beginArcadeRenjiSecondGroundKo({...x,mission,entry,resources,receipts}),null);
  assert.equal(beginArcadeRenjiSecondGroundKo({...x,mission:{...mission},entry,resources,receipts}),null);
  assert.equal(ownsStockNormalJKo({mode:20,mission,candidateEntry:entry},20,mission,entry),false);
 }
});

test("second-stage contact adapter refuses fabricated actor/source and cannot mint a previous-hit record",async()=>{
 const {createArcadeRenjiSecondKoAdapter}=await import("../core/stock-arcade-renji-second-ko.mjs");
 const x=facts();
 const mission={mode:20,index:1,comicType:1,score:36800,p1:{fighter:"naruto"},p2:{fighter:"renji"}};
 const entry={id:"renji"},resources={mode:20,mission,p2:{stageTwo:entry},map:{scene:"xianshi",stage:XIANSHI_STAGE}};
 let attempted=0;
 const lane={beginGuardContact(){attempted++;},beginHurt(){attempted++;},retainGauges(){attempted++;}};
 assert.equal(createArcadeRenjiSecondKoAdapter({resources,receipts:[],lane,clock:{snapshot:()=>({isTimerOver:false})}}),null);
 assert.equal(createArcadeRenjiSecondKoAdapter({resources:{...resources},receipts:[{}],lane}),null);
 assert.equal(createArcadeRenjiSecondKoAdapter({resources,receipts:[],lane,previousHitVO:x.hit.hitVO,score:1}),null);
 assert.equal(attempted,0,"cold authority cannot enter any contact consumer");
});

test("R2 ordinary TIME zero admits either living original idle lead, not draw/wall/pending action",()=>{
 const x=facts(),p1={...x.attacker,frame:1,cachedBodyFrame:1,active:"move",pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0,hp:500},
   p2={...x.victim,vecX:0,vecY:0,hp:480};
 const state={mode:20,stage:XIANSHI_STAGE,p1,p2};
 assert.equal(qualifyArcadeRenjiSecondOrdinaryTimeout(state),true);
 assert.equal(qualifyArcadeRenjiSecondOrdinaryTimeout({...state,p1:{...p1,hp:460}}),true);
 for(const b of [{...state,mode:22},{...state,stage:null},{...state,p1:{...p1,hp:480}},
  {...state,p2:{...p2,hp:0,alive:false}},{...state,p2:{...p2,isTouchSide:true}},{...state,p2:{...p2,vecX:1}},
  {...state,p2:{...p2,vec2X:2}},{...state,p1:{...p1,actionState:10,pose:"attack"}},{...state,p2:{...p2,candidateJ:{}}},
  {...state,p2:{...p2,inAir:true}},{...state,p2:{...p2,frame:10}},{...state,p2:{...p2,actorSymbol:270}}]){
  assert.equal(qualifyArcadeRenjiSecondOrdinaryTimeout(b),false);
 }
});

test("actual R2 ordinary CPU wall geometry pays owner recoil before DIE; mirrored original side and strict gap",()=>{
 for(const side of [-1,1]){
  const left=side===-1,x=facts(2,20,135,side),wall=left?10:990;
  const a={...x.attacker,x:left?36.575:963.425},b={...x.victim,x:wall,isTouchSide:true};
  const before={...x,attacker:a,victim:b};
  const r=qualifyArcadeRenjiSecondGroundK1(before);
  assert.equal(r.seat,2);assert.equal(r.pushX,2*side);
  assert.equal(r.wallRecoil.x,-2*side*1.4);assert.equal(r.wallRecoil.y,0);
  assert(Math.abs(r.wallRecoil.dampingX-.9)<1e-12);
  const warm={...before,victim:{...b,hp:100},hit:{...before.hit,hpBefore:100,hpAfter:80}};
  assert.deepEqual(qualifyArcadeRenjiSecondCpuWallK1(warm),r.wallRecoil);
  let actor={...a,vec2X:r.wallRecoil.x,damping2X:r.wallRecoil.dampingX};
  const moves=[];for(let i=0;i<5;i++){const next=advanceArcadeRenjiSecondCpuWallRecoil(actor);moves.push(next.x-actor.x);actor=next;}
  assert(moves.every((m,i)=>Math.abs(m-(-side*[1.4,.95,.5,.05,0][i]))<1e-9));assert.equal(actor.vec2X,0);
  assert.equal(advanceArcadeRenjiSecondCpuWallRecoil(actor),actor);
  for(const bad of [{...before,victim:{...b,x:wall-side}},{...before,attacker:{...a,x:wall-side*100}},
    {...before,attacker:{...a,facing:-side}},{...before,attacker:{...a,isTouchSide:true}},
    {...before,victim:{...b,isTouchBottom:false}},{...before,victim:{...b,hp:21}}])
    assert.equal(qualifyArcadeRenjiSecondGroundK1(bad),null);
 }
});

test("unowned, copied and missing R2 wall counter results cannot acquire the secondary recoil lease",async()=>{
 const {claimArcadeRenjiSecondCpuWallMelee}=await import("../core/stock-arcade-naruto-player.mjs");
 const x=facts(2),result={actor:x.victim,hit:x.hit};
 assert.equal(claimArcadeRenjiSecondCpuWallMelee(result,{}),false);
 assert.equal(claimArcadeRenjiSecondCpuWallMelee({...result},{attacker:x.attacker,victim:x.victim}),false);
 assert.equal(claimArcadeRenjiSecondCpuWallMelee(null),false);
});
