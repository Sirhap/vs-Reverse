import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage();await page.goto(new URL("core/stock-ikkaku-super-bisha.mjs",url).href);
 const out=await page.evaluate(async()=>{
  const O=await import("./original-stock-ikkaku.mjs"),B=await import("./stock-ikkaku-super-bisha.mjs"),J=await import("./stock-ikkaku-first-j.mjs"),
    p=await O.loadOriginalIkkakuSuperBisha(),chain=await O.loadOriginalIkkakuChain(),D=await import("./stock-ikkaku-direction.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),
    dj=await O.loadOriginalIkkakuDirectionJ(),du=await O.loadOriginalIkkakuDirectionU(),
    e={ikkakuSuperBisha:p,ikkakuDirectionJ:dj,ikkakuDirectionU:du},rows=[];
  for(const face of [-1,1]){
   const a={id:"ikkaku",actorSymbol:437,slot:"p2",alive:true,grounded:true,inAir:false,pose:"idle",active:"move",
    actionState:0,frame:1,x:500,y:470,facing:face,qi:300,vecX:0,vecY:0},input={super:true,down:true},start=v=>B.enterIkkakuSuperBisha(e,v,input);
   const rejected=[start({...a,qi:299.99}),start({...a,pose:"walk",frame:11}),start({...a,actorSymbol:729}),start({...a,slot:"p1"}),start({...a,grounded:false,inAir:true}),
    B.enterIkkakuSuperBisha(e,a,{super:true}),B.enterIkkakuSuperBisha(e,a,{super:true,up:true}),B.enterIkkakuSuperBisha({...e,ikkakuSuperBisha:{...p}},a,input)];
   const simultaneous=!!B.enterIkkakuSuperBisha(e,a,{...input,up:true});
   let j=J.enterIkkakuFirstJ(a,{attack:true},{alive:true,grounded:true});
   const goTo=f=>{while(j.frame!==f)j=J.stepIkkakuFirstJ(j,{animation:true,chainPack:chain});};
   goTo(161);j=J.stepIkkakuFirstJ(j,{animation:true,chainPack:chain,input:{attack:true}});
   goTo(181);const early=!!start({...a,...j,active:"candidate-j",candidateJ:j});goTo(182);
   const grant=start({...a,...j,active:"candidate-j",candidateJ:j})?.from;goTo(187);
   const late=!!start({...a,...j,active:"candidate-j",candidateJ:j});
   let actor={...a,y:570},q,directional;
   for(let i=0;i<300;i++){
    q=D.tickIkkakuDirection(e,actor,i===0?{attack:true,up:true}:{},{animation:i%2===0,stage});
    if(!q)throw Error("direction source not admitted");
    actor={...actor,...q,active:"ikkaku-direction",ikkakuDirection:q,grounded:!q.inAir};
    if(q.frame===257){directional=start(actor)?.from;break;}
   }
   let s=start(a),forged=false;try{B.stepIkkakuSuperBisha(p,{...s},{animation:true});}catch{forged=true;}
   const frozen=B.stepIkkakuSuperBisha(p,s,{animation:true,worldRan:false})===s;
   const hist=[],hits=[],misses=[];
   for(let i=0;i<220&&s.pose!=="idle";i++){
    const actor={...a,...s,cachedBodyFrame:s.frame},mark=p.attackArea(s.frame,s.x,s.y,s.facing);
    const row=B.sampleIkkakuSuperBisha(p,s,actor,mark,{animation:true});
    if(row)hits.push([s.frame,row.hitVO]);
    if(mark)misses.push(!B.sampleIkkakuSuperBisha(p,s,actor,{...mark,x:mark.x+mark.width+.01},{animation:true}));
    hist.push([s.frame,s.x,s.casterOnly,s.cutInStart,s.cutInEnd,s.soundFrame,s.soundCount,s.actionState,s.bodyWarm]);
    if(B.stepIkkakuSuperBisha(p,s,{animation:true,paused:true})!==s)throw Error("pause advanced");
    s=B.stepIkkakuSuperBisha(p,s,{animation:i%2===0,worldRan:!s.casterOnly});
   }
   rows.push({face,rejected:rejected.filter(Boolean).length,grant,directional,early,late,simultaneous,forged,frozen,hist,hits,misses,end:[s.frame,s.pose,s.qi,s.x]});
  }p.dispose();chain.dispose();dj.dispose();du.dispose();return rows;
 });
 for(const r of out){
  assert.equal(r.rejected,0);assert.equal(r.grant,"砍2");assert.equal(r.directional,"砍技21");assert(!r.early&&!r.late&&r.simultaneous&&r.forged&&r.frozen);
  assert(r.misses.every(Boolean));assert.deepEqual([...new Set(r.hits.map(x=>x[0]))],Array.from({length:19},(_,i)=>775+i));
  for(const [f,h] of r.hits)assert.deepEqual([h.id,h.power,h.hitType,h.hitx,h.hity,h.hurtTime,h.hurtType,h.isBreakDef,h.isBisha],f<=787?["cbs1",100,6,5,0,1000,0,false,true]:["cbs",100,7,15,-5,0,1,true,true]);
  assert(r.hist.some(x=>x[0]===729&&x[2]&&x[3]&&x[7]===13));assert(r.hist.some(x=>x[0]===771&&!x[2]&&x[4]));
  assert(r.hist.filter(x=>x[0]<772).every(x=>!x[8])&&r.hist.some(x=>x[0]===772&&x[8]));
  assert.deepEqual(r.hist.filter(x=>x[5]!==null).map(x=>x.slice(5,7)),[[738,1],[741,1],[775,2]]);
  assert(r.hist.some(x=>x[0]===807&&x[7]===40));assert.deepEqual(r.end,[1,"idle",0,500]);
  console.log(JSON.stringify({face:r.face,rejected:8,j2:r.grant,wj:r.directional,denied:[r.early,r.late],superPriority:r.simultaneous,first:[775,787],final:[788,793],cues:r.hist.filter(x=>x[5]!==null).map(x=>x.slice(5,7)),end:r.end}));
 }
}finally{await b.close();}
