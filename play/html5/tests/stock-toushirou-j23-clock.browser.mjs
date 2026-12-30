import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const base=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(base.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),errors=[],external=[];
 p.on("pageerror",e=>errors.push(e.message));await p.route("**/*",r=>{if(new URL(r.request().url()).origin===base.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/stock-toushirou-first-j.mjs",base).href);
 const results=await p.evaluate(async()=>{
  const C=await import("./stock-toushirou-first-j.mjs"),M=await import("./original-stock-toushirou.mjs"),W=await import("./original-stock-toushirou-wanjie.mjs");
  const [first,pack,wrong]=await Promise.all([M.loadOriginalToushirouFirstJ(),M.loadOriginalToushirouJ23(),W.loadOriginalToushirouWanjieFirstJ()]);
  if(!M.isOriginalToushirouJ23(pack)||!M.isOriginalToushirouFirstJ(first))throw Error("unsigned sources");
  const input={attack:true},source={chainPack:pack},enter=facing=>C.enterToushirouFirstJ({id:"toushirou",actorSymbol:612,pose:"idle",frame:1,x:400,y:570,facing,vecX:0,vecY:0},input,{alive:true,grounded:true});
  const advance=(s,o)=>C.stepToushirouFirstJ(s,{...source,...o});
  const to=(s,f)=>{for(let i=0;i<100&&s.frame<f;i++)s=advance(s,{animation:true});if(s.frame!==f)throw Error("missed frame "+f);return s;};
  const row=s=>[s.frame,s.vecX,s.dampingX,s.soundFrame,s.actionState,s.x];
  const allGrants=["砍2","砍3","砍技1","砍技2","招1","招2","招3","必杀","上必杀","超必杀","瞬步","砍4","防御"];
  const grants=s=>allGrants.filter(a=>C.hasToushirouChainGrant(s,a));
  const list=[];
  for(const facing of [1,-1]){
   for(const animation of [false,true]){
    let s=to(enter(facing),155);
    const before=grants(s);s=advance(s,{animation:true,input});if(s.frame!==156)throw Error("premature J2");
    const g1=grants(s),blocked=[{attack:true,up:true},{attack:true,down:true},{attack:true,jump:true}].map(input=>advance(s,{input}).frame);
    if(C.hasToushirouChainGrant({...s},"砍2"))throw Error("copied authority");
    const pause=advance(s,{worldRan:false,animation:true,input})===s;
    const legacy=C.stepToushirouFirstJ(s,{input,chainPack:wrong});
    if(legacy.pose!=="handoff"||C.readToushirouJ23HitVO(pack,legacy))throw Error("unsigned chain admitted");
    s=advance(s,{input:{...input,left:true},animation});const entry2=row(s);
    const entry2Source=s.chainEntry;
    s=to(s,172);const r2=row(s),hit2=C.readToushirouJ23HitVO(pack,s),wrong2=C.readToushirouFirstJHitVO(first,s)??C.readToushirouJ23HitVO(wrong,s);
    const target={id:"ichigo",actorSymbol:642,frame:1,cachedBodyFrame:1,actionState:0,grounded:true,alive:true,facing:-facing,x:s.x+34*facing,y:s.y};
    const sample=C.sampleToushirouFirstJContact(pack,s,target,{animationTick:true,opposingPair:true}),far=C.sampleToushirouFirstJContact(pack,s,{...target,x:s.x+500*facing},{animationTick:true,opposingPair:true});
    const noMarker=C.sampleToushirouFirstJContact(pack,to(s,174),target,{animationTick:true,opposingPair:true});
    let pre=to(s,175);const a2=advance(pre,{animation:true,input});if(a2.frame!==176)throw Error("premature J3");
    const g2=grants(a2);let end2=to(a2,182);const denied2=grants(end2);
    const idle2=to(end2,190);if(advance(idle2,{animation:true}).frame!==1)throw Error("J2 no idle");
    s=advance(a2,{input,animation});const entry3=row(s),entry3Source=s.chainEntry;
    s=to(s,194);const sound194=s.soundFrame;s=to(s,195);const r3=row(s);s=to(s,196);const hit3=C.readToushirouJ23HitVO(pack,s);
    s=to(s,201);const g3=grants(s),next=advance(s,{animation:true,input}).frame;
    s=to(s,208);const denied3=grants(s),end3=row(s);
    s=to(s,212);const idle3=row(advance(s,{animation:true}));
    let throws=false;try{C.stepToushirouFirstJ(a2,{chainPack:{...pack},animation:true});}catch{throws=true;}
    list.push({facing,animation,before,g1,g2,g3,blocked,pause,entry2,entry2Source,r2,hit2,wrong2,sample:sample?.hitVO?.id??null,far:!!far,noMarker:!!noMarker,
      denied2,entry3,entry3Source,sound194,r3,hit3,next,denied3,end3,idle3,throws});
   }
  }
  first.dispose();pack.dispose();wrong.dispose();return list;
 });
 assert.equal(results.length,4);
 for(const r of results){
  assert.deepEqual(r.before,[]);assert.deepEqual(r.g1,["砍2","招1","必杀"]);
  assert.deepEqual(r.g2,["砍3","砍技2","超必杀"]);assert.deepEqual(r.g3,["砍技1","招3","上必杀","瞬步"]);
  assert.deepEqual(r.blocked,[156,156,156]);assert(r.pause&&r.throws);
  assert.equal(r.entry2[0],168+Number(r.animation));assert.equal(r.entry2Source,168);assert.equal(r.entry2[1],0);
  assert.deepEqual(r.r2.slice(0,5),[172,8*r.facing,.8,172,10]);assert.equal(r.sample,"k2");assert(!r.far&&!r.noMarker&&!r.wrong2);
  assert.deepEqual(r.hit2,{id:"k2",power:40,hitType:1,hitx:3,hity:0,hurtTime:500,hurtType:0,isBreakDef:false});
  assert.equal(r.entry3[0],193+Number(r.animation));assert.equal(r.entry3Source,193);assert.equal(r.entry3[1],0);
  assert.equal(r.sound194,194);assert.deepEqual(r.r3.slice(0,5),[195,4*r.facing,.16,195,10]);
  assert.deepEqual(r.hit3,{id:"k3",power:70,hitType:6,hitx:5,hity:-5,hurtTime:400,hurtType:0,isBreakDef:false});
  assert.equal(r.next,202);assert.deepEqual(r.denied2,[]);assert.deepEqual(r.denied3,[]);
  assert.equal(r.end3[4],40);assert.deepEqual(r.idle3.slice(0,5),[1,0,0,null,0]);
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log(JSON.stringify(results));
}finally{await b.close();}
