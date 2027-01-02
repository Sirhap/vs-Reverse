import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",process.env.BVN_PREVIEW_URL).href);
 const proof=await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs"),T=await import("./stock-throw-input.mjs");
  const e=await R.loadOriginalArcadeSecondFighter({id:"kenshin",seat:2,training:true}),h=H.createTrainingCandidateHooks(e);
  const c=t=>({mode:40,stage:S.XIANSHI_STAGE,animation:t%2===0,actionEnabled:true,tick:t,outerTick:t,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}});
  const mk=(id,slot,x,y,f)=>({...A.createLocalStockActor(id,{slot,x,y,facing:f}),actorSymbol:id==="kenshin"?618:642,energy:100,energyMax:100,qi:0});
  const mark=a=>({frame:a.frame,active:a.active,facing:a.facing,reserved:a.kenshinCatchReserved??null,j:a.kenshinCatchJ?.left??null,u:a.kenshinCatchU?.left??null,hp:a.hp,qi:a.qi,energy:a.energy});
  const cases=[];
  for(const d of [-1,1]){
   const dir=d===1?{right:true}:{left:true};
   for(const [name,gap,away,buttons,y] of [
    ["farJ",300,false,{attack:true},570],["farU",300,false,{skill:true},570],
    ["nearJ",15,false,{attack:true},570],["nearU",15,false,{skill:true},570],["nearBoth",15,false,{attack:true,skill:true},570],
    ["wrongJ",15,true,{attack:true},570],["wrongU",15,true,{skill:true},570],
    ["farWJ",300,false,{up:true,attack:true,jump:true},570],["farSJ",300,false,{down:true,attack:true,jump:true},570],
    ["farSU",300,false,{down:true,skill:true,jump:true},570],["farWSJ",300,false,{up:true,down:true,attack:true},570],
    ["farWSU",300,false,{up:true,down:true,skill:true},570],["farJUK",300,false,{attack:true,skill:true,jump:true},570]
   ]){
    let a=mk("kenshin","p2",500,570,away?-d:d),b=mk("ichigo","p1",500+d*gap,y,-d);
    for(let i=1;i<=4;i++){a=h.stepActor(a,b,{},c(i));b=h.stepActor(b,a,{},c(i));}
    const input={...dir,...buttons},prior=mark(a);let n=h.stepActor(a,b,input,c(5));
    const hold=[];if(name.startsWith("near"))for(let t=6;t<=13;t++){n=h.stepActor(n,b,input,c(t));hold.push(mark(n));}
    cases.push({d,name,prior,entry:hold.length?null:mark(n),hold,reserved:hold.length?mark(h.stepActor(a,b,input,c(5))):null});
   }
  }
  const extras=[];
  for(const d of [-1,1]){
   const dir=d===1?{right:true}:{left:true},fresh=(gap=15)=>[mk("kenshin","p2",500,570,d),mk("ichigo","p1",500+d*gap,570,-d)];
   const warm=(pair)=>{let [a,b]=pair;for(let t=1;t<=4;t++){a=h.stepActor(a,b,{},c(t));b=h.stepActor(b,a,{},c(t));}return [a,b];};
   for(const delay of [1,5,6]){
    let [a,b]=warm(fresh());a=h.stepActor(a,b,{attack:true,jump:true},c(5));
    const edges=[];for(let t=6;t<=5+delay;t++){a=h.stepActor(a,b,t===5+delay?dir:{},c(t));edges.push(mark(a));}
    extras.push({d,name:"delay"+delay,last:edges.at(-1)});
   }
   for(const kind of ["hurt","uncached","vertical","disabled"]){
    let [a,b]=warm(fresh());
    if(kind==="hurt") b={...b,actionState:21};
    if(kind==="uncached") b={...b,cachedBodyFrame:null};
    if(kind==="vertical") b={...b,y:569};
    extras.push({d,name:kind,last:mark(h.stepActor(a,b,{...dir,attack:true},{...c(5),actionEnabled:kind!=="disabled"}))});
   }
   // The actual original walking pose and real guard are entered via input.
   let [a,b]=warm(fresh(350));a=h.stepActor(a,b,dir,c(5));
   extras.push({d,name:"walkJ",last:mark(h.stepActor(a,b,{...dir,attack:true},c(6)))});
   extras.push({d,name:"walkU",last:mark(h.stepActor(a,b,{...dir,skill:true},c(6)))});
   extras.push({d,name:"walkWSJ",last:mark(h.stepActor(a,b,{up:true,down:true,attack:true},c(6)))});
   extras.push({d,name:"walkSJ",last:mark(h.stepActor(a,b,{down:true,attack:true},c(6)))});
   [a,b]=warm(fresh(350));for(let t=5;t<=12;t++)a=h.stepActor(a,b,{down:true},c(t));
   const guard=a;
   extras.push({d,name:"guardWSJK",last:mark(h.stepActor(guard,b,{up:true,down:true,attack:true,jump:true},c(13)))});
   extras.push({d,name:"guardWSUK",last:mark(h.stepActor(guard,b,{up:true,down:true,skill:true,jump:true},c(13)))});
   [a,b]=warm(fresh());let t=5;
   for(;t<120;t++){
    const i=a.frame===1||a.frame===164||a.frame===180?{attack:true,...(a.frame===1?{}:dir)}:{};
    a=h.stepActor(a,b,i,c(t));
    if([174,194,203].includes(a.frame))extras.push({d,name:"chain"+a.frame,last:mark(a)});
    if(a.frame===203){extras.push({d,name:"j3NoCatch",last:mark(h.stepActor(a,b,{...dir,attack:true,skill:true},c(t+1)))});break;}
   }
  }
  let s;const buffer=[];for(let t=20;t<=28;t++){s=T.sampleStockThrowButton(s,true,{wall:t,poll:t!==22});buffer.push(s.left);}
  e.dispose();return {cases,buffer,extras};
 });
 console.log(JSON.stringify(proof));assert.deepEqual(proof.buffer,[6,5,4,3,2,1,0,0,0]);
 const expected={farJ:156,farU:316,wrongJ:156,wrongU:316,farWJ:274,farSJ:221,farSU:376,farWSJ:274,farWSU:444,farJUK:316};
 for(const x of proof.cases){
  if(x.hold.length){
   // Both signed throws now implement the same source gate.
   if(x.name==="nearU"){assert.equal(x.reserved.active,"kenshin-throw",x.name);assert([488,489].includes(x.reserved.frame));assert(x.hold.every(z=>z.active==="kenshin-throw"&&z.reserved===null&&z.hp===1000),x.name);}
   else {assert.equal(x.reserved.active,"kenshin-throw",x.name);assert([471,472].includes(x.reserved.frame));assert(x.hold.every(z=>z.active==="kenshin-throw"&&z.reserved===null&&z.hp===1000),x.name);}
  }
  else {assert.equal(x.entry.frame,expected[x.name],x.name);assert.equal(x.entry.reserved,null,x.name);}
 }
 const extrasExpected={delay1:1,delay5:1,delay6:0,hurt:156,uncached:156,vertical:156,disabled:1,walkJ:157,walkU:317,walkWSJ:275,walkSJ:829,guardWSJK:221,guardWSUK:376,chain174:174,chain194:194,chain203:203,j3NoCatch:204};
 for(const x of proof.extras){
  if(x.name.startsWith("delay"))assert.equal(x.last.active==="kenshin-throw"?1:0,extrasExpected[x.name],x.name);
  else {assert.equal(x.last.reserved,null,x.name);if(x.name==="j3NoCatch")assert([203,204].includes(x.last.frame));else assert.equal(x.last.frame,extrasExpected[x.name],x.name);}
 }
}finally{await b.close();}
