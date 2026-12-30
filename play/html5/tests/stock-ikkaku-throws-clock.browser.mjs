import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/stock-ikkaku-throws.mjs",url).href);
 const cases=await p.evaluate(async()=>{
  const O=await import("./original-stock-ikkaku.mjs"),M=await import("./stock-ikkaku-throws.mjs"),
    I=await import("./stock-first-j.mjs"),{stockSecondJWorldRect}=await import("./stock-second-j.mjs");
  const pack=await O.loadOriginalIkkakuThrows(),motion=await O.loadOriginalIkkakuMotion(),entry={ikkakuThrows:pack},rows=[];
  const body=a=>{
   if(a.id==="ikkaku")return motion.bodyArea(1,a.x,a.y,a.facing);
   const r=stockSecondJWorldRect(I.readStockFirstJFrame("ichigo",1).body,a);
   return {x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top};
  };
  for(const face of [-1,1])for(const kind of [1,2]){
   const a={id:"ikkaku",actorSymbol:437,slot:"p2",pose:"idle",active:"move",frame:1,cachedBodyFrame:1,alive:true,
    grounded:true,inAir:false,actionState:0,x:500,y:570,facing:face,vecX:0,vecY:0,vec2X:0};
   const b={...a,id:"ichigo",actorSymbol:642,slot:"p1",x:500,facing:-face};
   const A=body(a),B=body(b),edge=face===1?A.x+A.width-B.x:A.x-B.x-B.width;
   b.x+=edge+1.99*face;
   const dir=face===1?"right":"left",button=kind===1?"attack":"skill",inp={[dir]:true,[button]:true},
    context={animation:false,worldRan:true,outerTick:1,speedPlus:.5,actionEnabled:true};
   const enter=(e,actor,target,input,opts=context)=>M.pollIkkakuThrow(e,actor,target,input,opts,body,actor.x);
   const gate=enter(entry,a,b,inp);
   const denied=[
    enter({ikkakuThrows:{...pack}},a,b,inp).next,
    enter(entry,{...a,actorSymbol:729},b,inp).next,
    enter(entry,a,{...b,x:b.x+.02*face},inp).next,
    enter(entry,a,{...b,y:569},inp).next,
    enter(entry,a,{...b,actionState:21},inp).next,
    enter(entry,{...a,facing:-face},b,inp).next,
    enter(entry,a,b,{[button]:true}).next,
    enter(entry,a,b,inp,{...context,actionEnabled:false}).next
   ];
   const edgeOnly=enter(entry,a,b,{[button]:true});
   const expired=enter(entry,edgeOnly.actor,b,{[dir]:true},{...context,outerTick:7}).next;
   const inWindow=enter(entry,edgeOnly.actor,b,{[dir]:true},{...context,outerTick:6}).next;
   let s=gate.next;if(!s)throw Error("real signed body edge did not admit");
   const actorState=()=>({...gate.actor,...s,active:"ikkaku-throw",ikkakuThrow:s,cachedBodyFrame:s.frame});
   let forged=false;try{enter(entry,{...actorState(),ikkakuThrow:{...s}},b,{});}catch{forged=true;}
   const hold=enter(entry,actorState(),b,{}, {...context,worldRan:false,animation:true}).next;
   const hits=[],whiffs=[],seq=[];
   for(let i=0;i<65&&s.phase!=="idle";i++){
    const n=actorState(),marker=pack.attackArea(s.frame,s.x,s.y,s.facing);
    // Signed actor marker; the target-body argument is intentionally sampled at
    // marker center for timing, never taken as proof of a real settled throw.
    if(marker){
     const h=M.sampleIkkakuThrow(entry,n,b,marker,{animation:true});
     if(h)hits.push([s.frame,h.hitVO.id,h.hitVO.power,h.hitVO.hitType,h.hitVO.hitx,h.hitVO.hity,h.hitVO.hurtTime,h.hitVO.hurtType,h.hitVO.isBreakDef]);
     whiffs.push(!M.sampleIkkakuThrow(entry,n,b,{...marker,x:marker.x+marker.width+.001},{animation:true}));
     whiffs.push(!M.sampleIkkakuThrow(entry,n,b,marker,{animation:false}));
     whiffs.push(!M.sampleIkkakuThrow(entry,n,{...b,hitGap:1},marker,{animation:true}));
     whiffs.push(!M.sampleIkkakuThrow(entry,n,{...b,canBeHit:false},marker,{animation:true}));
     if(s.frame===513||s.frame===514||s.frame===538||s.frame===539)whiffs.push(!M.sampleIkkakuThrow(entry,n,{...b,grounded:false,inAir:true},marker,{animation:true}));
    }
    seq.push([s.frame,s.qiDelta,s.cueFrames,s.isCross]);
    s=enter(entry,n,b,{}, {...context,outerTick:i+2,animation:true}).next;
   }
   rows.push({face,kind,denied:denied.filter(Boolean).length,expired:!!expired,inWindow:!!inWindow,forged,held:hold===gate.next,
    hits,whiffs,seq,end:[s.phase,s.frame,s.pose,s.qiDelta]});
  }pack.dispose();motion.dispose();return rows;
 });
 for(const r of cases){
  assert.equal(r.denied,0);assert.equal(r.expired,false);assert(r.inWindow&&r.forged&&r.held);
  assert(r.whiffs.every(Boolean));assert.deepEqual(r.seq.map(x=>x[0]),Array.from({length:r.kind===1?15:21},(_,i)=>(r.kind===1?512:537)+i));
  assert(r.seq.every(x=>x[1]===0&&x[2].length===0&&x[3]===false));
  const base=r.kind===1?513:538,finish=r.kind===1?518:544,
   c=[r.kind===1?"sh1":"sh2",0,11,0,0,1000,0,true],
   f=r.kind===1?["sh12",50,3,5,0,1000,0,false]:["sh22",150,6,10,-10,0,1,false];
  assert.deepEqual(r.hits,[[base,...c],[base+1,...c],[finish,...f],[finish+1,...f]]);
  assert.deepEqual(r.end,["idle",1,"idle",0]);
  console.log(JSON.stringify({face:r.face,kind:r.kind,frames:r.seq.length,hits:r.hits,rejections:r.whiffs.length+8,expires:!r.expired,bufferAdmitted:r.inWindow,frozen:r.held,forgedRejected:r.forged}));
 }
}finally{await b.close();}
