import test from "node:test";
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createLocalStockActor} from "../core/local-duel-actors.mjs";
import {beginStockNarutoGroundUFly,stepStockNarutoGroundUFly} from "../core/stock-naruto-ground-u-fly.mjs";
import {admitIchigoGroundUHit,groundedNarutoGroundUTarget} from "../core/stock-ichigo-ground-u-hit.mjs";
import {STOCK_ICHIGO_GROUND_U,isTrainingIchigoGroundFloor,createStockGroundProjectile,advanceStockGroundProjectile,enterLocalIchigoGroundU,isStockIchigoGroundUAction} from "../core/stock-ichigo-ground-u.mjs";
import {hasTrainingIchigoGroundU} from "../core/stock-training-world.mjs";
import {XIANSHI_STAGE as stage} from "../core/xianshi-stage.mjs";

test("training admits the exact original U lane on the Xianshi floor, not unsupported directional or aerial actions",()=>{
  const actor=createLocalStockActor("ichigo",{x:400,y:570,facing:1,slot:"p1"});
  const context={mode:40,stage,actionEnabled:true,animation:false};
  const skill=enterLocalIchigoGroundU(actor,{skill:true},context);
  assert(isStockIchigoGroundUAction(skill));
  assert.equal(skill.frame,274);
  for(const key of ["up","down","left","right","attack","jump","assist"]){
    assert.equal(enterLocalIchigoGroundU(actor,{skill:true,[key]:true},context),null);
  }
  assert.equal(enterLocalIchigoGroundU({...actor,x:150,y:470},{skill:true},context),null);
  assert.equal(enterLocalIchigoGroundU(actor,{skill:true},{...context,mode:21}),null);
  assert.equal(enterLocalIchigoGroundU(actor,{skill:true},{...context,stage:{id:"liuhunjie"}}),null);
  assert(!hasTrainingIchigoGroundU({mode:40,p1:{ichigoGroundU:{}},map:{stage}}));
});

test("only training accepts the source target with full Qi while other collision boundaries remain",()=>{
  const a={...createLocalStockActor("naruto",{x:600,y:570,facing:-1,slot:"p2"}),qi:300,hpMax:1000};
  assert(groundedNarutoGroundUTarget(a,stage,true,true,true));
  assert.equal(groundedNarutoGroundUTarget(a,stage,true,true,false),null);
  for(const patch of [{hp:-1},{inAir:true},{actionState:10},{canBeHit:false},{hitGap:1},{qi:NaN},{qi:301}]){
    assert.equal(groundedNarutoGroundUTarget({...a,...patch},stage,true,true,true),null);
  }
});

test("only the real F135–138 zhao1 grant can cancel J1, never without the held U level",()=>{
  const root=createLocalStockActor("ichigo",{x:400,y:570,facing:1,slot:"p1"});
  const actor={...root,active:"attack",pose:"attack",actionLabel:"砍1",actionState:10,
    actionGrants:{attack:"砍2",zhao1:"招1"},frame:135};
  const context={mode:40,stage,actionEnabled:true,animation:false};
  for(const frame of [135,136,137,138]){
    const next=enterLocalIchigoGroundU({...actor,frame},{skill:true},context);
    assert(isStockIchigoGroundUAction(next));assert.equal(next.frame,274);
    assert.deepEqual(next.actionGrants,{});
  }
  for(const frame of [127,134,139,152]){
    assert.equal(enterLocalIchigoGroundU({...actor,frame},{skill:true},context),null);
  }
  assert.equal(enterLocalIchigoGroundU({...actor,actionGrants:{}},{skill:true},context),null);
  for(const sample of [{},{attack:true,skill:true},{up:true,skill:true},{down:true,skill:true},{skill:true,super:true}]){
    assert.equal(enterLocalIchigoGroundU(actor,sample,context),null);
  }
  // No catch or movement grant at F135, and J+K vetoes the neutral J branch.
  for(const sample of [{skill:true,left:true},{skill:true,right:true},{skill:true,attack:true,jump:true}]){
    assert(isStockIchigoGroundUAction(enterLocalIchigoGroundU(actor,sample,context)));
  }
  assert.equal(enterLocalIchigoGroundU(actor,{skill:true},{...context,mode:22}),null);
});

test("the detached training hit may consume a warmed standing hurt body, not cold or locked targets",()=>{
  const a={...createLocalStockActor("naruto",{x:600,y:570,facing:-1,slot:"p2"}),qi:300,hpMax:1000,hp:960,
    active:"hurt",pose:"hurt",frame:1040,cachedBodyFrame:1040,actionState:21,actionLabel:"被打",hitGap:0};
  const hurt=groundedNarutoGroundUTarget(a,stage,true,true,true);
  assert(hurt);
  assert.equal(groundedNarutoGroundUTarget({...a,frame:1033,cachedBodyFrame:1033},stage,true,true,true),null);
  assert.equal(groundedNarutoGroundUTarget({...a,cachedBodyFrame:null},stage,true,true,true),null);
  assert.equal(groundedNarutoGroundUTarget({...a,hitGap:1},stage,true,true,true),null);
  assert.equal(groundedNarutoGroundUTarget({...a,qi:0},stage,true,true,false),null);
});

test("Mode40 low and zero HP use normal living reaction and full authored force, never an ordinary KO",()=>{
  for(const hp of [80,60,0]){
    for(const facing of [1,-1]){
      const owner={...createLocalStockActor("ichigo",{x:500,y:570,facing,slot:"p1"}),qi:300,hpMax:1000};
      const a={...createLocalStockActor("naruto",{x:500+75*facing,y:570,facing:-facing,slot:"p2"}),hp,hpMax:1000,qi:300};
      const target=groundedNarutoGroundUTarget(a,stage,true,true,true);
      assert(target);
      assert.equal(groundedNarutoGroundUTarget({...a,qi:0},stage,true,true,false),null);
      const c={mode:40,actionEnabled:true,animation:true,stage};
      const shot=advanceStockGroundProjectile(createStockGroundProjectile(STOCK_ICHIGO_GROUND_U.projectile,owner,"test-"+hp),c);
      // Bullet.setHitVO mirrors the local marker, then adds the root offset.
      assert(Math.abs(shot.x-(owner.x+1+facing*73.7))<1e-8);
      assert.equal(admitIchigoGroundUHit(shot,target,owner,{...c,mode:22}),null);
      const result=admitIchigoGroundUHit(shot,target,owner,c);
      assert(result);
      assert.deepEqual([result.hit.hpBefore,result.hit.hpAfter,result.hit.hpLost,result.hit.rawDamage],[hp,0,hp,80]);
      assert.equal(result.hit.kind,"hit");
      assert.equal(result.hit.hurtVelocity.x,facing*3);
      assert.equal(result.hit.trainingLivingZero,true);
      let reaction=beginStockNarutoGroundUFly(target,result.hit);
      assert(reaction);
      const seen=new Set();
      for(let i=0;i<180&&reaction.state.phase!=="idle";i++){
        assert.equal(reaction.state.hp,0);assert(reaction.state.alive);
        seen.add(reaction.state.frame);
        reaction=stepStockNarutoGroundUFly(reaction.state,{animation:i%2===0});
      }
      for(const frame of [1046,1061,1070,1079])assert(seen.has(frame));
      assert.equal(reaction.state.phase,"idle");
      assert.equal(reaction.state.hp,0);
      assert(reaction.state.alive);
    }
  }
});

test("forest U uses exact original platform cache, strict edge and lower landing rather than an Xianshi substitute",()=>{
  const forest=JSON.parse(readFileSync(new URL("../assets/senlin/stage.json",import.meta.url))).geometry;
  const [lower,upper,high]=forest.floors;
  const original=(x,f)=>({...createLocalStockActor("naruto",{x,y:f.y,facing:-1,slot:"p2"}),qi:300,hpMax:1000,
    isTouchBottom:false,platformContact:f,gravity:4});
  const a=original(1399,upper);
  assert(isTrainingIchigoGroundFloor(a,forest));
  assert(!isTrainingIchigoGroundFloor({...a,x:upper.xTo},forest));
  assert(isTrainingIchigoGroundFloor({...a,x:upper.xTo-.001},forest));
  assert(!isTrainingIchigoGroundFloor({...a,platformContact:{...upper}},forest));
  assert(isTrainingIchigoGroundFloor(original(950,high),forest));
  assert(!isTrainingIchigoGroundFloor({...a,grounded:false,inAir:true},forest));
  const target=groundedNarutoGroundUTarget(a,forest,true,true,true);
  assert(target);
  assert.equal(groundedNarutoGroundUTarget({...a,qi:0},forest,true,true,false),null);
  const owner={...createLocalStockActor("ichigo",{x:a.x-75,y:a.y,facing:1,slot:"p1"}),platformContact:upper};
  const c={mode:40,actionEnabled:true,animation:true,stage:forest};
  const shot=advanceStockGroundProjectile(createStockGroundProjectile(STOCK_ICHIGO_GROUND_U.projectile,owner,"forest-edge"),c);
  assert.equal(admitIchigoGroundUHit(shot,target,owner,{...c,stage}),null);
  const hit=admitIchigoGroundUHit(shot,target,owner,c);
  assert(hit);
  let reaction=beginStockNarutoGroundUFly(target,hit.hit),land=null,bounce=null,crossed=false;
  for(let i=0;i<180&&reaction.state.phase!=="idle";i++){
    const r=stepStockNarutoGroundUFly(reaction.state,{animation:i%2===0});
    crossed||=r.state.x>upper.xTo&&r.state.y>upper.y&&r.state.y<lower.y&&r.state.inAir;
    if(r.receipt.events.some(e=>e.type==="fly-land"))land=r.state;
    if(r.receipt.events.some(e=>e.type==="normal-bounce"))bounce=r.state;
    reaction=r;
  }
  assert(crossed&&land&&bounce);
  assert.equal(land.y,lower.y);assert.equal(bounce.y,lower.y);
  assert.equal(land.platformContact,lower);
  assert.equal(reaction.state.phase,"idle");
  assert.equal(reaction.state.y,forest.playerBottom);
  assert.equal(reaction.state.hp,920);
});

test("Konoha west roof and stacked east roofs preserve their distinct signed floor geometry",()=>{
  const village=JSON.parse(readFileSync(new URL("../assets/muyecun/stage.json",import.meta.url))).geometry;
  const [west,,,eastHigh,eastLow]=village.floors;
  const original=(x,f)=>({...createLocalStockActor("naruto",{x,y:f.y,facing:-1,slot:"p2"}),qi:300,hpMax:1000,
    isTouchBottom:false,platformContact:f,gravity:4});
  const targetActor=original(134.1,west);
  for(const x of [west.xFrom,west.xTo])assert(!isTrainingIchigoGroundFloor({...targetActor,x},village));
  for(const x of [west.xFrom+.001,west.xTo-.001])assert(isTrainingIchigoGroundFloor({...targetActor,x},village));
  assert(isTrainingIchigoGroundFloor(original(850,eastHigh),village));
  assert(isTrainingIchigoGroundFloor(original(850,eastLow),village));
  assert(!isTrainingIchigoGroundFloor({...original(850,eastHigh),platformContact:eastLow},village));
  assert(!isTrainingIchigoGroundFloor({...targetActor,platformContact:null},village));
  const target=groundedNarutoGroundUTarget(targetActor,village,true,true,true);
  assert(target);
  const owner={...createLocalStockActor("ichigo",{x:59.1,y:west.y,facing:1,slot:"p1"}),platformContact:west};
  const c={mode:40,actionEnabled:true,animation:true,stage:village};
  const shot=advanceStockGroundProjectile(createStockGroundProjectile(STOCK_ICHIGO_GROUND_U.projectile,owner,"west-roof"),c);
  const hit=admitIchigoGroundUHit(shot,target,owner,c);
  assert(hit);
  let reaction=beginStockNarutoGroundUFly(target,hit.hit),land=null,bounce=null,crossed=false;
  for(let i=0;i<180&&reaction.state.phase!=="idle";i++){
    const r=stepStockNarutoGroundUFly(reaction.state,{animation:i%2===0});
    crossed||=r.state.x>west.xTo&&r.state.y>west.y&&r.state.y<village.playerBottom&&r.state.inAir;
    if(r.receipt.events.some(e=>e.type==="fly-land"))land=r.state;
    if(r.receipt.events.some(e=>e.type==="normal-bounce"))bounce=r.state;
    reaction=r;
  }
  assert(crossed&&land&&bounce);
  assert.equal(land.y,village.playerBottom);
  assert.equal(bounce.y,village.playerBottom);
  assert.equal(reaction.state.phase,"idle");
  assert.equal(reaction.state.y,village.playerBottom);
  assert.equal(reaction.state.hp,920);
  const lower={...targetActor,y:village.playerBottom,platformContact:null,isTouchBottom:true};
  const lowerTarget=groundedNarutoGroundUTarget(lower,village,true,true,true);
  assert(lowerTarget);
  assert.equal(admitIchigoGroundUHit(shot,lowerTarget,owner,c),null);
});

test("Soul Society upper roof hits fall through both independently authored edges",()=>{
  const village=JSON.parse(readFileSync(new URL("../assets/liuhunjie/stage.json",import.meta.url))).geometry;
  const [,,lower,upper,eastLow,eastHigh]=village.floors;
  const original=(x,f)=>({...createLocalStockActor("naruto",{x,y:f.y,facing:-1,slot:"p2"}),qi:300,hpMax:1000,
    isTouchBottom:false,platformContact:f,gravity:4});
  const a=original(708,upper);
  for(const x of [upper.xFrom,upper.xTo,lower.xFrom,lower.xTo]){
    const f=(x===upper.xFrom||x===upper.xTo)?upper:lower;
    assert(!isTrainingIchigoGroundFloor(original(x,f),village));
  }
  assert(isTrainingIchigoGroundFloor(original(upper.xTo-.001,upper),village));
  assert(isTrainingIchigoGroundFloor(original(lower.xTo-.001,lower),village));
  assert(isTrainingIchigoGroundFloor(original(900,eastLow),village));
  assert(isTrainingIchigoGroundFloor(original(900,eastHigh),village));
  assert(!isTrainingIchigoGroundFloor({...a,platformContact:lower},village));
  const owner={...createLocalStockActor("ichigo",{x:a.x-75,y:a.y,facing:1,slot:"p1"}),platformContact:upper};
  const c={mode:40,actionEnabled:true,animation:true,stage:village};
  const target=groundedNarutoGroundUTarget(a,village,true,true,true);
  const shot=advanceStockGroundProjectile(createStockGroundProjectile(STOCK_ICHIGO_GROUND_U.projectile,owner,"soul-roof"),c);
  const hit=admitIchigoGroundUHit(shot,target,owner,c);
  assert(hit);
  let reaction=beginStockNarutoGroundUFly(target,hit.hit),land,bounce,down,crossA=false,crossB=false;
  for(let i=0;i<200&&reaction.state.phase!=="idle";i++){
    const r=stepStockNarutoGroundUFly(reaction.state,{animation:i%2===0});
    crossA||=r.state.x>upper.xTo&&r.state.y>upper.y&&r.state.y<lower.y&&r.state.inAir;
    crossB||=r.state.x>lower.xTo&&r.state.y>lower.y&&r.state.y<village.playerBottom&&r.state.inAir;
    if(r.receipt.events.some(e=>e.type==="fly-land"))land=r.state;
    if(r.receipt.events.some(e=>e.type==="normal-bounce"))bounce=r.state;
    if(r.receipt.events.some(e=>e.type==="normal-down"))down=r.state;
    reaction=r;
  }
  assert(crossA&&crossB&&land&&bounce&&down);
  assert.equal(land.y,lower.y);assert.equal(land.platformContact,lower);
  assert.equal(bounce.y,lower.y);assert.equal(down.y,village.playerBottom);
  assert.equal(reaction.state.phase,"idle");assert.equal(reaction.state.hp,920);
  const ground={...a,y:village.playerBottom,platformContact:null,isTouchBottom:true};
  const targetGround=groundedNarutoGroundUTarget(ground,village,true,true,true);
  assert(targetGround);
  assert.equal(admitIchigoGroundUHit(shot,targetGround,owner,c),null);
});

test("Sword Tomb stable physical walls take the real one-contact projectile, and its empty boundary naturally removes",()=>{
  const sword=JSON.parse(readFileSync(new URL("../assets/jianchang/stage.json",import.meta.url))).geometry;
  assert.deepEqual(sword.floors,[]);assert.equal(sword.playerBottom,554);
  for(const facing of [-1,1]){
    const x=facing===1?sword.right-10:sword.left+10;
    const a={...createLocalStockActor("naruto",{x,y:554,facing:-facing,slot:"p2"}),qi:300,hpMax:1000,
      isTouchBottom:true,isTouchSide:true,platformContact:null,gravity:4};
    const target=groundedNarutoGroundUTarget(a,sword,true,true,true);
    assert(target);
    assert.equal(groundedNarutoGroundUTarget({...a,x:500},sword,true,true,true),null);
    assert.equal(groundedNarutoGroundUTarget({...a,vecX:1},sword,true,true,true),null);
    const owner=createLocalStockActor("ichigo",{x:x-70*facing,y:554,facing,slot:"p1"});
    const c={mode:40,actionEnabled:true,animation:true,stage:sword};
    const shot=advanceStockGroundProjectile(createStockGroundProjectile(STOCK_ICHIGO_GROUND_U.projectile,owner,"wall"+facing),c);
    const found=admitIchigoGroundUHit(shot,target,owner,c);
    assert(found);
    assert.equal(found.hit.hpAfter,920);
    assert.equal(found.hit.hurtVelocity.x,3*facing);
    let impacted=found.projectile;
    const hitX=impacted.x;
    for(let i=0;i<2;i++){
      impacted=advanceStockGroundProjectile(impacted,c);
      assert.equal(impacted.x,hitX);
    }
    assert.equal(advanceStockGroundProjectile(impacted,c),null);
    let reaction=beginStockNarutoGroundUFly(target,found.hit),land;
    for(let i=0;i<180&&reaction.state.phase!=="idle";i++){
      const r=stepStockNarutoGroundUFly(reaction.state,{animation:i%2===0});
      if(r.receipt.events.some(e=>e.type==="fly-land"))land=r.state;
      reaction=r;
    }
    assert.equal(land.y,554);assert.equal(land.x,x+1.5*facing);
    assert.equal(reaction.state.phase,"idle");assert.equal(reaction.state.hp,920);assert.equal(reaction.state.y,554);
    const away={...owner,x,facing}; // outward projectile origin already outside ±20
    const gone=advanceStockGroundProjectile(createStockGroundProjectile(STOCK_ICHIGO_GROUND_U.projectile,away,"exit"+facing),c);
    assert.equal(gone,null);
    assert.equal(groundedNarutoGroundUTarget({...a,y:440,grounded:false,inAir:true},sword,true,true,true),null);
  }
});
