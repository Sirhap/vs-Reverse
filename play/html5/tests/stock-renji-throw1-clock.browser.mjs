import assert from "node:assert/strict";
import {createRequire} from "node:module";
const chromium=createRequire(import.meta.url)("playwright").chromium,url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{const p=await browser.newPage();await p.goto(new URL("assets/stock-renji-throw1/manifest.json",url).href);
 for(const kind of [1,2]){const d=await p.evaluate(async({root,kind})=>{
  const api=await import(root+"original-stock-renji.mjs"),source=await import(root+"original-stock-renji-throw1.mjs"),m=await import(root+"stock-renji-throw1.mjs"),
    {sampleStockThrowButton}=await import(root+"stock-rukia-throws.mjs"),{readStockFirstJFrame}=await import(root+"stock-first-j.mjs"),{stockSecondJWorldRect}=await import(root+"stock-second-j.mjs");
  const move=await api.loadOriginalRenjiMotion(),j=await api.loadOriginalRenjiFirstJ(),j23=await api.loadOriginalRenjiJ23({firstJ:j}),direction=await api.loadOriginalRenjiDirectionJ({j23}),pack=kind===1?await source.loadOriginalRenjiThrow1({j23}):await source.loadOriginalRenjiThrow2({j23,direction});
  const enter=m["enterRenjiThrow"+kind],step=m["stepRenjiThrow"+kind],read=m["readRenjiThrow"+kind+"Hit"],button=kind===1?"attackBuffer":"skillBuffer";
  const runs=[];for(const face of [-1,1]){const x=485,targetX=x+face*19;
   const a={id:"renji",slot:"p2",active:"move",pose:"idle",actionState:0,grounded:true,inAir:false,alive:true,cachedBodyFrame:1,frame:1,x,y:570,facing:face,vecX:0,vec2X:0},
    t={...a,id:"ichigo",slot:"p1",x:targetX,facing:-face},body=move.bodyArea(1,x,570,face),
    targetAt=x=>{const r=stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,{...t,x});return {x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top};},targetBody=targetAt(targetX),
    key={left:face<0,right:face>0,[kind===1?"attack":"skill"]:true},newJ=sampleStockThrowButton(null,true),opts={[button]:newJ,body,targetBody};
   let s=enter(pack,a,t,key,opts);if(!s)throw Error("overlapping source bodies unavailable "+face+" "+JSON.stringify(opts));
   const oppositely={...a,facing:-face},cold={...a,cachedBodyFrame:null};const neg=[enter(pack,oppositely,t,key,opts),enter(pack,cold,t,key,opts),
    enter(pack,a,{...t,actionState:21},key,opts),enter(pack,a,{...t,y:569},key,opts),enter(pack,a,t,{},opts),
    enter(pack,a,t,key,{...opts,[button]:{left:0}}),enter(pack,a,t,key,{...opts,body:{...body,x:480,width:20},targetBody:{...targetBody,x:face===1?502:462,width:16}}),
    enter({...pack},a,t,key,opts)];if(kind===2)neg.push(enter(pack,a,t,key,{...opts,attackBuffer:newJ}));if(neg.some(Boolean))throw Error("admitted invalid geometric/input grant "+face+" "+neg.map(Boolean)+" "+JSON.stringify({body,targetBody}));
   const steps=[],hits=[],cues=[];for(let i=0;i<40&&s.phase==="throw";i++){
    if(step(pack,s,{worldRan:false})!==s)throw Error("frozen world tick mutated throw");
    const animation=i%2===1;s=step(pack,s,{animation});steps.push([s.frame,s.x,s.vecX,s.dampingX]);
    const actor={...a,frame:s.frame,cachedBodyFrame:s.frame,x:s.x};if(s.cueFrame)cues.push(s.cueFrame);
    const hit=read(pack,s,actor,t,targetBody,{animation});if(hit)hits.push([s.frame,hit.hitVO.id]);
    for(const [target,rec] of [[{...t,hitGap:2},targetBody],[t,targetAt(targetX+190*face)]])if(read(pack,s,actor,target,rec,{animation}))throw Error("fake contact/escaped target");
   }runs.push({face,steps,hits,cues});
  }for(const x of [pack,direction,j23,j,move])x.dispose();return runs;
 },{root:new URL("core/",url).href,kind});
 for(const c of d){if(kind===2){assert.deepEqual(c.cues,[456,457]);assert.deepEqual(c.hits,[[451,"sh2"],[452,"sh2"],[457,"sh22"],[458,"sh22"]]);assert(c.steps.every(r=>r[1]===485&&r[2]===0&&r[3]===0));assert.equal(c.steps.at(-1)[0],1);continue;}assert.deepEqual(c.cues,[428]);assert.deepEqual(c.hits,[[424,"sh2"],[425,"sh2"],[429,"sh12"],[430,"sh12"]]);assert.deepEqual(c.steps.find(r=>r[0]===428).slice(2),[8*c.face,1.6]);
  assert.equal(c.steps.at(-1)[0],1);assert(Math.abs(c.steps.at(-1)[1]-485-12*c.face)<1e-7);}
 console.log(JSON.stringify(d.map(r=>({face:r.face,dx:r.steps.at(-1)[1]-485,hits:r.hits,cues:r.cues}))));}
}finally{await browser.close();}
