import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-yin-throws.mjs",base).href);
 const rows=await p.evaluate(async()=>{
  const {loadOriginalYinThrows,loadOriginalYinMotion}=await import("./original-stock-yin.mjs"),
   {yinFloorThrows:T}=await import("./stock-yin-throws.mjs"),{sampleStockThrowButton:B}=await import("./stock-throw-input.mjs"),
   {readStockFirstJFrame}=await import("./stock-first-j.mjs"),{stockSecondJWorldRect}=await import("./stock-second-j.mjs");
  const pack=await loadOriginalYinThrows(),motion=await loadOriginalYinMotion(),out=[];
  if(!pack||!motion)throw Error("missing source");
  for(const facing of [-1,1]){
   const y=570,x=500,actor={id:"yin",slot:"p2",actorSymbol:435,alive:true,grounded:true,inAir:false,active:"move",pose:"idle",actionState:0,frame:1,cachedBodyFrame:1,x,y,facing,vecX:0};
   const target={id:"ichigo",slot:"p1",actorSymbol:642,alive:true,grounded:true,inAir:false,actionState:0,frame:1,cachedBodyFrame:1,x:x+20*facing,y,facing:-facing};
   const body=motion.bodyArea(1,x,y,facing),rect=t=>{const r=stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,t);return {x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top};};
   const targetBody=rect(target),input=facing===1?{right:true}:{left:true},j=B(null,true,{wall:20}),u=B(null,true,{wall:20}),empty=B(null,false,{wall:20}),
     opts={body,targetBody,enabled:true,animation:false,attackBuffer:j,skillBuffer:empty};
   const call=(kind,a=actor,t=target,o=opts,i=input)=>T.enter(kind,pack,a,t,i,o);
   const wrong=[
    call(1,{...actor,facing:-facing}),call(1,actor,{...target,actionState:21}),call(1,actor,{...target,y:y+1}),
    call(1,actor,{...target,cachedBodyFrame:null}),call(1,actor,{...target,x:x+200*facing},{...opts,targetBody:rect({...target,x:x+200*facing})}),
    call(1,actor,target,{...opts,attackBuffer:B(j,false,{wall:26})}),call(1,actor,target,{...opts,enabled:false}),
    call(1,actor,target,opts,{}),call(2,actor,target,{...opts,skillBuffer:u}),T.enter(1,{...pack},actor,target,input,opts),
   ];
   if(wrong.some(Boolean))throw Error("invalid throw gate "+wrong.findIndex(Boolean));
   for(const kind of [1,2]){
    const options=kind===1?opts:{...opts,attackBuffer:empty,skillBuffer:u};
    let s=call(kind,actor,target,options),qi=0,sounds=[],hits=[],states=[],before=s?.frame;
    if(!s)throw Error("valid catch refused");
    while(s.phase==="throw"){
     if(s.cueFrames.length)sounds.push(s.frame);qi+=s.qiDelta;
     const mark=pack.attackArea(s.frame,s.x,s.y,s.facing);
     const a={...actor,...s,cachedBodyFrame:s.frame};
     if(mark){
      const hit=T.read(kind,pack,s,a,target,mark,{animation:true})?.hitVO;
      if(!hit)throw Error("source mark refused "+s.frame);
      if(T.read(kind,pack,{...s},a,target,mark,{animation:true})||T.read(kind,pack,s,a,{...target,hitGap:1},mark,{animation:true})||
       T.read(kind,pack,s,a,target,{...mark,x:mark.x+900},{animation:true})||T.read(kind,pack,s,a,target,mark,{animation:false}))throw Error("forged source hit");
      hits.push([s.frame,hit.id,hit.power,hit.hitType,hit.hitx,hit.hity,hit.hurtTime,hit.hurtType,hit.isBreakDef]);
     }
     if(s.frame===before+1){
      if(T.step(kind,pack,s,{worldRan:false,animation:true})!==s)throw Error("paused source advanced");
      if(!T.isClock(pack,s)||T.isClock({...pack},s)||T.isClock(pack,{...s}))throw Error("bad source ownership");
     }
     states.push([s.frame,s.qiDelta,s.vecX,s.vecY,s.bodyWarm]);
     s=T.step(kind,pack,s,{animation:true});
    }
    out.push({facing,kind,before,qi,hits,sounds,states,final:[s.frame,s.pose,s.actionState],refused:wrong.length});
   }
  }
  pack.dispose();motion.dispose();return out;
 });
 for(const v of rows){
  assert.equal(v.refused,10);assert.equal(v.qi,10);assert.deepEqual(v.sounds,[]);assert.deepEqual(v.final,[1,"idle",0]);
  const start=v.kind===1?535:553,stop=v.kind===1?546:586;assert.equal(v.before,start);
  assert.deepEqual(v.states,Array.from({length:stop-start},(_,i)=>[start+i,i===1?10:0,0,0,i>0]));
  const catchRow=f=>[f,v.kind===1?"sh1":"sh2",0,11,0,0,1000,0,true];
  const after=v.kind===1?[[541,"sh12",50,3,5,0,1000,0,false],[542,"sh12",50,3,5,0,1000,0,false]]:
   [...Array.from({length:13},(_,i)=>[560+i,"sh22",30,1,0,0,300,0,false]),...Array.from({length:3},(_,i)=>[576+i,"sh23",30,1,10,0,0,1,false])];
  assert.deepEqual(v.hits,[catchRow(start+1),catchRow(start+2),...after]);console.log(JSON.stringify(v));
 }
}finally{await b.close();}
