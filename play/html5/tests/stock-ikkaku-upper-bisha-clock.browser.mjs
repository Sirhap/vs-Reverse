import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage();await page.goto(new URL("core/stock-ikkaku-upper-bisha.mjs",url).href);
 const out=await page.evaluate(async()=>{
  const O=await import("./original-stock-ikkaku.mjs"),B=await import("./stock-ikkaku-upper-bisha.mjs"),
    p=await O.loadOriginalIkkakuUpperBisha(),D=await import("./stock-ikkaku-direction.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),
    dj=await O.loadOriginalIkkakuDirectionJ(),du=await O.loadOriginalIkkakuDirectionU(),
    e={ikkakuUpperBisha:p,ikkakuDirectionJ:dj,ikkakuDirectionU:du},rows=[];
  for(const face of [-1,1]){
   const a={id:"ikkaku",actorSymbol:437,slot:"p2",alive:true,grounded:true,inAir:false,pose:"idle",active:"move",
    actionState:0,frame:1,x:500,y:470,facing:face,qi:100,vecX:0,vecY:0},input={super:true,up:true},start=v=>B.enterIkkakuUpperBisha(e,v,input);
   const rejected=[start({...a,qi:99.99}),start({...a,actorSymbol:729}),start({...a,slot:"p1"}),start({...a,grounded:false,inAir:true}),
    B.enterIkkakuUpperBisha(e,a,{super:true}),B.enterIkkakuUpperBisha(e,a,{super:true,up:true,down:true}),B.enterIkkakuUpperBisha({...e,ikkakuUpperBisha:{...p}},a,input)];
   let actor={...a,y:570},q,didSecond=false,grant,closed,early,wrong;
   for(let i=0;i<500;i++){
    const cmd=i===0?{attack:true,up:true}:!didSecond&&q?.frame===257?(didSecond=true,{attack:true,up:true}):{};
    q=D.tickIkkakuDirection(e,actor,cmd,{animation:i%2===0,stage});
    if(!q)throw Error("direction source not admitted");
    actor={...actor,...q,active:"ikkaku-direction",ikkakuDirection:q,grounded:!q.inAir};
    if(q.group==="up-j"&&q.frame===257)wrong=!!start(actor);
    if(q.group==="up-j-22"&&q.frame===281)early=!!start(actor);
    if(q.group==="up-j-22"&&q.frame===282)grant=start(actor)?.from;
    if(q.group==="up-j-22"&&q.frame===287){closed=!!start(actor);break;}
   }
   let s=start(a),forged=false;try{B.stepIkkakuUpperBisha(p,{...s},{animation:true});}catch{forged=true;}
   const frozen=B.stepIkkakuUpperBisha(p,s,{animation:true,worldRan:false})===s;
   const hist=[],hits=[],misses=[];
   for(let i=0;i<160&&s.pose!=="idle";i++){
    const actor={...a,...s,cachedBodyFrame:s.frame},mark=p.attackArea(s.frame,s.x,s.y,s.facing);
    const row=B.sampleIkkakuUpperBisha(p,s,actor,mark,{animation:true});
    if(row)hits.push([s.frame,row.hitVO]);
    if(mark)misses.push(!B.sampleIkkakuUpperBisha(p,s,actor,{...mark,y:mark.y+mark.height+.01},{animation:true}));
    hist.push([s.frame,s.x,s.vecX,s.casterOnly,s.cutInStart,s.cutInEnd,s.shine,s.soundFrame,s.actionState]);
    if(B.stepIkkakuUpperBisha(p,s,{animation:true,paused:true})!==s)throw Error("pause advanced");
    s=B.stepIkkakuUpperBisha(p,s,{animation:i%2===0,worldRan:!s.casterOnly});
   }
   rows.push({face,rejected:rejected.filter(Boolean).length,grant,closed,early,wrong,forged,frozen,hist,hits,misses,end:[s.frame,s.pose,s.qi,s.x]});
  }p.dispose();dj.dispose();du.dispose();return rows;
 });
 for(const r of out){
  assert.equal(r.rejected,0);assert.equal(r.grant,"砍技22");assert.equal(r.closed,false);assert.equal(r.early,false);assert.equal(r.wrong,false);assert(r.forged&&r.frozen);
  assert(r.misses.every(Boolean));assert.deepEqual([...new Set(r.hits.map(x=>x[0]))],[661,662,663,664,665,666,667,668]);
  assert(r.hits.every(([,h])=>h.id==="sbs"&&h.power===300&&h.hitType===5&&h.hitx===5&&h.hity===-10&&h.hurtType===1&&!h.isBreakDef&&h.isBisha));
  assert(r.hist[0][0]===631&&r.hist[0][6]);assert(r.hist.some(x=>x[0]===633&&x[3]&&x[4]));assert(r.hist.some(x=>x[0]===658&&!x[3]&&x[5]));
  assert.deepEqual(r.hist.filter(x=>x[6]).map(x=>x[0]),[631,661]);assert.deepEqual(r.hist.filter(x=>x[7]!==null).map(x=>x[7]),[660,662]);
  assert(r.hist.some(x=>x[0]===676&&x[8]===40));assert.deepEqual(r.end,[1,"idle",0,500]);
  console.log(JSON.stringify({face:r.face,rejected:7,grant:r.grant,denials:[r.early,r.wrong,r.closed],hitFrames:[...new Set(r.hits.map(x=>x[0]))],shine:[631,661],cues:r.hist.filter(x=>x[7]!==null).map(x=>x[7]),end:r.end}));
 }
}finally{await b.close();}
