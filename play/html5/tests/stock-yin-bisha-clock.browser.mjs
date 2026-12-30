import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-yin-bisha.mjs",base).href);
 const v=await p.evaluate(async()=>{
  const O=await import("./original-stock-yin.mjs"),B=await import("./stock-yin-bisha.mjs"),J=await import("./stock-yin-first-j.mjs"),G=await import("./stock-yin-ground.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const groups=["neutral-bisha","upper-bisha","super-bisha"],e={yinBisha:Object.fromEntries(await Promise.all(groups.map(async g=>[g,await O.loadOriginalYinBisha(g)]))),yinDirectionJ:await O.loadOriginalYinDirection("direction-j"),yinDirectionU:await O.loadOriginalYinDirection("direction-u"),yinChain:await O.loadOriginalYinChain()},out=[];
  if(Object.values(e.yinBisha).some(p=>!p)||!e.yinChain||!e.yinDirectionJ||!e.yinDirectionU)throw Error("missing source clocks");
  for(const face of [-1,1]){
   const a={id:"yin",slot:"p2",actorSymbol:435,alive:true,grounded:true,inAir:false,active:"move",pose:"idle",actionLabel:"站立",actionState:0,frame:1,x:500,y:stage.playerBottom,facing:face,qi:300,vecX:0,vecY:0,vec2X:0,vec2Y:0};
   let j=J.enterYinFirstJ(a,{attack:true},{alive:true,grounded:true});
   for(const grant of [156,188,214]){while(j.frame<grant)j=J.stepYinFirstJ(j,{animation:true,chainPack:e.yinChain});j=J.stepYinFirstJ(j,{chainPack:e.yinChain,input:{attack:true}});}
   while(j.frame<245)j=J.stepYinFirstJ(j,{animation:true,chainPack:e.yinChain});
   const chain={...a,...j,active:"candidate-j",candidateJ:j};
   const target={x:700,y:a.y,inAir:false},c={stage,animation:true};
   let g=G.tickYinGround(e,a,target,{down:true,attack:true},c);
   while(g.frame<333){g=G.tickYinGround(e,{...a,...g,active:"yin-ground",yinGround:g,grounded:!g.inAir},target,{},c);}
   const down={...a,...g,active:"yin-ground",yinGround:g,grounded:!g.inAir},walk={...a,frame:10,pose:"walk",actionLabel:"走",vecX:10*face,vec2X:2*face,damping2X:.5};
   for(const [i,group] of groups.entries()){
    const pack=e.yinBisha[group],cost=i===2?300:100,input=i===0?{super:true}:i===1?{super:true,up:true}:{super:true,down:true};
    const fromChain=B.enterYinBisha(e,chain,input),fromDown=B.enterYinBisha(e,down,input),fromWalk=B.enterYinBisha(e,walk,input);
    if(fromChain?.from!=="砍4"||(i===0?fromDown?.from!=="砍技1":!!fromDown)||(i===2?!!fromWalk:fromWalk?.from!=="walk"||fromWalk.x!==a.x+6*face||fromWalk.vec2X!==1.5*face))throw Error("wrong source grant "+group);
    const denied=[B.enterYinBisha(e,{...a,qi:cost-.001},input),B.enterYinBisha(e,{...a,actorSymbol:0},input),
     B.enterYinBisha(e,{...a,slot:"p1"},input),B.enterYinBisha(e,{...a,grounded:false,inAir:true},input),B.enterYinBisha(e,{...a,active:"candidate-hurt"},input),
     B.enterYinBisha(e,a,input,{enabled:false}),B.enterYinBisha({...e,yinBisha:{...e.yinBisha,[group]:{...pack}}},a,input)];
    if(denied.some(Boolean))throw Error("wrong source refusal "+group);
    let s=B.enterYinBisha(e,{...a,qi:cost},input),frames=[],bodyEmpty=[],casterFrames=[],cues=[],startCut=[],endCut=[],shines=[],hits=[],endFrames=[],first=s?.frame;
    if(!s||s.qi!==0)throw Error("wrong source payment");
    while(s.pose==="bisha"){
     if(s.qi!==0||s.x!==a.x||s.y!==a.y||s.vecX!==0)throw Error("non-source motion or qi");
     frames.push(s.frame);if(!s.bodyWarm)bodyEmpty.push(s.frame);if(s.casterOnly)casterFrames.push(s.frame);
     if(s.soundFrame!==null)cues.push(s.soundFrame);if(s.cutInStart)startCut.push(s.frame);if(s.cutInEnd)endCut.push(s.frame);if(s.shine)shines.push(s.frame);if(s.actionState===40)endFrames.push(s.frame);
     const mark=pack.attackArea(s.frame,s.x,s.y,s.facing),actor={...a,...s,cachedBodyFrame:s.frame};
     if(mark){const hit=B.sampleYinBisha(pack,s,actor,mark,{animation:true})?.hitVO;if(!hit)throw Error("missing source hit "+s.frame);
      hits.push([s.frame,hit.id,hit.power,hit.hitType,hit.hitx,hit.hity,hit.hurtTime,hit.hurtType,hit.isBreakDef,hit.isBisha]);
      if(B.sampleYinBisha(pack,s,actor,{...mark,x:mark.x+mark.width+100},{animation:true})||B.sampleYinBisha(pack,{...s},actor,mark,{animation:true})||B.sampleYinBisha(pack,s,actor,mark,{animation:false}))throw Error("invalid source hit");
     }
     if(!B.isYinBisha(pack,s)||B.isYinBisha({...pack},s)||B.isYinBisha(pack,{...s})||B.stepYinBisha(pack,s,{animation:true,worldRan:false,paused:true})!==s)throw Error("fake receipt or paused source");
     if(!s.casterOnly&&B.stepYinBisha(pack,s,{animation:true,worldRan:false})!==s)throw Error("world frozen source advanced");
     s=B.stepYinBisha(pack,s,{animation:true,worldRan:!s.casterOnly});
    }
    out.push({face,group,first,frames,bodyEmpty,casterFrames,cues,startCut,endCut,shines,endFrames,hits,final:[s.frame,s.pose,s.actionState,s.qi],denied:denied.length,grants:[fromChain.from,fromDown?.from??null,fromWalk?.from??null]});
   }
   // Original floor priority tries SUPER before UP; if the walk state does
   // not authorize SUPER, both keys still allow its genuine UP grant.
   const both={super:true,up:true,down:true};if(B.enterYinBisha(e,a,both)?.group!=="super-bisha"||B.enterYinBisha(e,walk,both)?.group!=="upper-bisha"||
     B.enterYinBisha(e,{...a,qi:100},both)?.group!=="upper-bisha")throw Error("native floor priority");
  }
  for(const p of [...Object.values(e.yinBisha),e.yinDirectionJ,e.yinDirectionU,e.yinChain])p.dispose();return out;
 });
 const specs={
  "neutral-bisha":[596,662,599,622,600,623,[602,624],[626],634,[[627,629,"bs",300,5,20,0,0,1,false,true]]],
  "upper-bisha":[671,763,671,695,673,695,[696,701],[],742,[[698,734,"sbs",30,1,0,-1,500,0,false,true],[735,741,"sbs1",50,1,8,-8,0,1,false,true]]],
  "super-bisha":[786,916,786,822,789,821,[790,821,823],[823,885],890,[[823,881,"cbs1",20,4,5,0,500,0,false,true],[885,887,"cbs",300,5,20,0,0,1,true,true]]]
 };
 const span=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
 for(const q of v){
  const [start,idle,bodyFrom,bodyTo,cut,cutEnd,cues,shines,end,hits]=specs[q.group];
  assert.equal(q.first,start);assert.deepEqual(q.frames,span(start,idle-1));assert.deepEqual(q.bodyEmpty,span(bodyFrom,bodyTo));
  assert.deepEqual(q.casterFrames,span(cut,cutEnd-1));assert.deepEqual(q.cues,cues);assert.deepEqual(q.shines,shines);assert.deepEqual(q.startCut,[cut]);assert.deepEqual(q.endCut,[cutEnd]);assert.deepEqual(q.endFrames,span(end,idle-1));
  assert.deepEqual(q.hits,hits.flatMap(([a,b,...row])=>span(a,b).map(f=>[f,...row])));assert.deepEqual(q.final,[1,"idle",0,0]);assert.equal(q.denied,7);
  console.log(JSON.stringify({face:q.face,group:q.group,first:q.first,bodyEmpty:q.bodyEmpty,casterFrames:q.casterFrames,cues:q.cues,shines:q.shines,hitCount:q.hits.length,final:q.final,grants:q.grants}));
 }
}finally{await b.close();}
