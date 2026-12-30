import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/stock-ikkaku-ground-bisha.mjs",url).href);
 const out=await p.evaluate(async()=>{
  const O=await import("./original-stock-ikkaku.mjs"),B=await import("./stock-ikkaku-ground-bisha.mjs"),
    J=await import("./stock-ikkaku-first-j.mjs"),p=await O.loadOriginalIkkakuGroundBisha(),
    chain=await O.loadOriginalIkkakuChain(),D=await import("./stock-ikkaku-direction.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),
    dj=await O.loadOriginalIkkakuDirectionJ(),du=await O.loadOriginalIkkakuDirectionU(),
    e={ikkakuGroundBisha:p,ikkakuDirectionJ:dj,ikkakuDirectionU:du},rows=[];
  for(const face of [-1,1]){
   const a={id:"ikkaku",actorSymbol:437,slot:"p2",alive:true,grounded:true,inAir:false,pose:"idle",active:"move",
    actionState:0,frame:1,x:500,y:470,facing:face,qi:100,vecX:0,vecY:0};
   const start=i=>B.enterIkkakuGroundBisha(e,i,{super:true});
   const rejected=[start({...a,qi:99.99}),start({...a,actorSymbol:729}),start({...a,slot:"p1"}),start({...a,grounded:false,inAir:true}),
    B.enterIkkakuGroundBisha(e,a,{super:true,up:true}),B.enterIkkakuGroundBisha(e,a,{super:true,down:true}),B.enterIkkakuGroundBisha({...e,ikkakuGroundBisha:{...p}},a,{super:true})];
   let j=J.enterIkkakuFirstJ(a,{attack:true},{alive:true,grounded:true});
   const goTo=(f)=>{while(j.frame!==f)j=J.stepIkkakuFirstJ(j,{animation:true,chainPack:chain});};
   goTo(161);j=J.stepIkkakuFirstJ(j,{animation:true,chainPack:chain,input:{attack:true}});goTo(182);j=J.stepIkkakuFirstJ(j,{animation:true,chainPack:chain,input:{attack:true}});goTo(205);
   const grant=start({...a,...j,active:"candidate-j",candidateJ:j});
   const closed=start({...a,...j,frame:210,active:"candidate-j",candidateJ:j});
   const directional=[];
   for(const [input,want] of [[{attack:true,up:true},257],[{attack:true,down:true},347]]){
    let actor={...a,y:570},q;
    for(let w=0;w<300;w++){
     q=D.tickIkkakuDirection(e,actor,w===0?input:{},{animation:w%2===0,stage});
     if(!q)throw Error("direction source not admitted");
     actor={...actor,...q,active:"ikkaku-direction",ikkakuDirection:q,grounded:!q.inAir};
     if(q.frame===want)break;
    }
    directional.push([q.frame,start(actor)?.from]);
   }
   let s=start(a),forged=false;try{B.stepIkkakuGroundBisha(p,{...s},{animation:true});}catch{forged=true;}
   const frozen=B.stepIkkakuGroundBisha(p,s,{animation:true,worldRan:false})===s;
   const hist=[],hits=[],rejects=[];
   for(let i=0;i<150&&s.pose!=="idle";i++){
    const actor={...a,...s,cachedBodyFrame:s.frame},mark=p.attackArea(s.frame,s.x,s.y,s.facing);
    const row=B.sampleIkkakuGroundBisha(p,s,actor,mark,{animation:true});
    if(row)hits.push([s.frame,row.hitVO]);
    if(mark)rejects.push(!B.sampleIkkakuGroundBisha(p,s,actor,{...mark,x:mark.x+mark.width+.01},{animation:true}));
    hist.push([s.frame,s.x,s.vecX,s.casterOnly,s.cutInStart,s.cutInEnd,s.shine,s.dust,s.soundFrame,s.actionState]);
    s=B.stepIkkakuGroundBisha(p,s,{animation:i%2===0,worldRan:!s.casterOnly});
   }
   rows.push({face,rejected:rejected.filter(Boolean).length,grant:grant?.from,directional,closed:!!closed,forged,frozen,hist,hits,rejects,end:[s.frame,s.pose,s.qi,s.x]});
  }p.dispose();chain.dispose();dj.dispose();du.dispose();return rows;
 });
 for(const r of out){
  assert.equal(r.rejected,0);assert.equal(r.grant,"砍3");assert.deepEqual(r.directional,[[257,"砍技21"],[347,"砍技1"]]);assert.equal(r.closed,false);assert(r.forged&&r.frozen);
  assert(r.rejects.every(Boolean));assert.deepEqual([...new Set(r.hits.map(x=>x[0]))],[599,600,601,602,603,604,605,606]);
  assert(r.hits.every(([,h])=>h.id==="bs"&&h.power===250&&h.hitType===5&&h.hitx===15&&h.hity===0&&h.hurtType===1&&h.isBisha));
  assert(r.hist.some(x=>x[0]===574&&x[3]&&x[4]));assert(r.hist.some(x=>x[0]===597&&!x[3]&&x[5]&&x[6]));
  assert.deepEqual(r.hist.filter(x=>x[8]!==null).map(x=>x[8]),[598]);
  assert(r.hist.some(x=>x[0]===598&&x[7]));assert(r.hist.some(x=>x[0]===599&&x[2]===150*r.face));
  assert(r.hist.some(x=>x[0]===610&&x[9]===40));assert.deepEqual(r.end,[1,"idle",0,500+412.5*r.face]);
  console.log(JSON.stringify({face:r.face,rejected:7,grant:r.grant,directional:r.directional,hitFrames:[...new Set(r.hits.map(x=>x[0]))],distance:r.end[3]-500,cues:r.hist.filter(x=>x[8]!==null).map(x=>x[8]),end:r.end}));
 }
}finally{await b.close();}
