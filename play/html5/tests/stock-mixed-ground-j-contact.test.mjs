import test from "node:test";
import assert from "node:assert/strict";
import {resolveLocalStockContacts} from "../core/local-duel-contact.mjs";
import {readNarutoSecondJTargetBody,resolveStockSecondJContact} from "../core/stock-second-j.mjs";
import {STOCK_FIRST_J_SOURCE as first,stockFirstJSourceRect as sourceRect} from "./stock-first-j-source-fixture.mjs";
import {STOCK_SECOND_J_SOURCE as second} from "./stock-second-j-source-fixture.mjs";

const actor=(id,slot,frame,x,facing,label)=>({
  id,slot,frame,x,y:570,facing,actionLabel:label,actionState:label==="站立"?0:10,
  active:label==="站立"?"move":"attack",pose:label==="站立"?"idle":"attack",
  cachedBodyFrame:frame,alive:true,grounded:true,inAir:false,hp:1000,hpMax:1000,hitGap:0,canBeHit:true,qi:0,
});
function pair(aFrame=148,bFrame=132,gap=34,facing=1){
  return [actor("ichigo","p1",aFrame,0,facing,"砍2"),
    actor("naruto","p2",bFrame,gap*facing,-facing,bFrame===1?"站立":"砍1")];
}
function geometry(a){
  if(a.actionLabel==="砍2")
    return {body:second.ichigo.body.rect,attack:[148,149].includes(a.frame)?second.ichigo.k2.rect:null};
  const p=first.fighters[a.id];
  const mark=a.frame===1?p.body.idleMatrix:p.body.placements.find(g=>
    a.frame>=g.framesInclusive[0]&&a.frame<=g.framesInclusive[1]).matrix;
  const body=sourceRect(p.outerMatrix,mark);
  return {body,attack:a.frame>=p.attack.framesInclusive[0]&&a.frame<=p.attack.framesInclusive[1]?p.attack.rect:null};
}
function world(r,a){
  if(!r)return null;
  const [x,y,width,height]=r;
  return {x:a.x+(a.facing===1?x:-x-width),y:a.y+y,width,height};
}
function intersection(a,b){
  if(!a||!b)return null;
  const x=Math.max(a.x,b.x),y=Math.max(a.y,b.y),
    width=Math.min(a.x+a.width,b.x+b.width)-x,height=Math.min(a.y+a.height,b.y+b.height)-y;
  return width>0&&height>0?{x,y,width,height}:null;
}
function independentOverlaps(a,b){
  const A=geometry(a),B=geometry(b);
  return [intersection(world(A.attack,a),world(B.body,b)),intersection(world(B.attack,b),world(A.body,a))];
}
const context={animation:true,mode:40,trackQi:true};
const near=(actual,expected)=>assert(Math.abs(actual-expected)<1e-8,`${actual} versus ${expected}`);
function assertPair(a,b,[ab,ba],options=context){
  Object.freeze(a);Object.freeze(b);
  const resolved=resolveLocalStockContacts(a,b,options);
  const expect=[ab&&["p1","p2","k2",1,950,a.frame,2*a.facing,ab],
    ba&&["p2","p1","k1",2,980,b.frame,2*b.facing,ba]].filter(Boolean);
  assert.deepEqual([resolved.p1.hp,resolved.p2.hp],[ba?980:1000,ab?950:1000]);
  assert.equal(resolved.contacts.length,expect.length);
  assert.equal(resolved.freeze??0,expect.length?3:0);
  for(const [i,[owner,target,id,type,hp,frame,vx,rect]] of expect.entries()){
    const got=resolved.contacts[i];
    assert.deepEqual([got.attacker,got.target,got.id,got.hitType,got.hpAfter,got.sourceFrame,got.hurtVelocity.x],
      [owner,target,id,type,hp,frame,vx]);
    assert.equal(got.hurtVelocity.y,0);
    for(const key of ["x","y","width","height"])near(got.hitRect[key],rect[key]);
    near(got.hitCenter.x,rect.x+rect.width/2);near(got.hitCenter.y,rect.y+rect.height/2);
  }
  for(const [side,hit,source,stateFrame] of [
    ["p1",ba,a,777],["p2",ab,b,1033],
  ]){
    const got=resolved[side];
    if(hit){
      assert.deepEqual([got.active,got.actionState,got.frame,got.cachedBodyFrame,got.hitGap],
        ["hurt",21,stateFrame,null,4]);
      assert.equal(got.hurtHold,side==="p1"?12:15);
    }else{
      assert.equal(got.actionLabel,source.actionLabel);assert.equal(got.frame,source.frame);
    }
  }
  if(options.trackQi){
    near(resolved.p1.qi,(ab?8.5:0)+(ba?1.6:0));
    near(resolved.p2.qi,(ab?4:0)+(ba?3.4:0));
  }
  assert.deepEqual([a.hp,b.hp,a.qi,b.qi],[1000,1000,0,0],"source snapshots remain unchanged");
  return resolved;
}

test("independent original mixed J geometry admits both, one or neither after the same snapshot",()=>{
  const counts={};
  for(const af of [148,149])for(const bf of [132,133])for(const mirror of [-1,1])for(const gap of [34,60,200]){
    const [a,b]=pair(af,bf,gap,mirror),hits=independentOverlaps(a,b);
    const key=hits.map(Boolean).join(",");counts[key]=(counts[key]??0)+1;
    assertPair(a,b,hits);
  }
  assert(counts["true,true"]&&counts["true,false"]&&counts["false,false"]);
});
test("each direction uses the actual facing and receives independent vulnerability",()=>{
  for(const mirror of [-1,1]){
    const [a,b]=pair(148,132,34,mirror);
    const [ab,ba]=independentOverlaps(a,b);assert(ab&&ba);
    assertPair({...a,canBeHit:false},b,[ab,null]);
    assertPair(a,{...b,hitGap:1},[null,ba]);
    assertPair({...a,hitGap:1},{...b,canBeHit:false},[null,null]);
    // P1 facing away: Naruto's real marker can still hit the P1 body.
    const reverse={...a,facing:-mirror},hits=independentOverlaps(reverse,b);
    assert.equal(Boolean(hits[0]),false);assert(hits[1]);
    assertPair(reverse,b,hits);
  }
});
test("original geometric right-edge tangency fails closed; thin positive area still hits",()=>{
  for(const mirror of [-1,1]){
    const [a,seed]=pair(148,132,0,mirror);
    const A=world(geometry(a).attack,a),B=world(geometry(seed).body,seed);
    const tangent=mirror===1?A.x+A.width-B.x:A.x-(B.x+B.width);
    for(const delta of [-.001,.001]){
      const b={...seed,x:tangent+delta*mirror},hits=independentOverlaps(a,b);
      assert.equal(Boolean(hits[0]),delta<0);
      assertPair(a,b,hits);
    }
    // In the negative-facing arrangement these signed values have an exact
    // representable tangent, not a 1e-14 rounding overlap.
    if(mirror===-1){
      const b={...seed,x:tangent},hits=independentOverlaps(a,b);
      assert.equal(hits[0],null);
      assertPair(a,b,hits);
    }
  }
});
test("mixed branch respects current body cache, existing ordinary-lane admission and no duplicate contact",()=>{
  const [a,b]=pair();
  for(const options of [{mode:21},{mode:22},{timeoutHpLocked:true},{animation:false},{suppressContacts:true},{konOwnerBuff:{finished:false}}]){
    assert.equal(resolveLocalStockContacts(a,b,{...context,...options}).contacts.length,0);
  }
  for(const [x,y] of [[{...a,cachedBodyFrame:null},b],[a,{...b,cachedBodyFrame:131}],
    [{...a,isTouchSide:true},b],[a,{...b,isTouchSide:true}],[{...a,actionState:40},b],
    [a,{...b,actionState:40}],[{...a,grounded:false},b]]){
    assert.equal(resolveLocalStockContacts(x,y,context).contacts.length,0);
  }
  const first=assertPair(a,b,independentOverlaps(a,b));
  const next=resolveLocalStockContacts(first.p1,first.p2,context);
  assert.deepEqual(next.contacts,[]);
  assert.deepEqual([next.p1.hp,next.p2.hp],[980,950],"applied hurt/cache cannot replay the sampled hit");
});

test("the new reciprocal grant does not widen existing target API or other J1 frames",()=>{
  const [a,b]=pair();
  const asSource=(a,actorSymbol)=>({...a,fighterId:a.id,actorSymbol,powerRate:1,defending:false,
    steel:false,hurtOverride:false,defenseRate:1,flatDefense:0});
  const attacker=asSource(a,642);
  for(const frame of [128,131,132,133,134,139]){
    const victim=asSource({...b,frame,cachedBodyFrame:frame},737);
    assert.equal(readNarutoSecondJTargetBody(frame),null);
    const options={animationTick:true,attacker,victim};
    assert.equal(resolveStockSecondJContact(options),null,"other existing callers keep the old target admission");
    assert.equal(Boolean(resolveStockSecondJContact({...options,allowReciprocalFirstJ:true})),[132,133].includes(frame));
  }
});
