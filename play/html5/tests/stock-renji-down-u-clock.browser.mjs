import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const root=new URL("core/",url).href,p=await browser.newPage();await p.goto(new URL("assets/stock-renji-down-u/manifest.json",url).href);
 const proof=await p.evaluate(async root=>{
  const src=await import(root+"original-stock-renji.mjs"),j=await import(root+"stock-renji-first-j.mjs"),m=await import(root+"stock-renji-down-u.mjs"),{XIANSHI_STAGE:stage}=await import(root+"xianshi-stage.mjs");
  const first=await src.loadOriginalRenjiFirstJ(),chain=await src.loadOriginalRenjiJ23({firstJ:first}),pack=await src.loadOriginalRenjiDownU({j23:chain});
  const a={id:"renji",actorSymbol:696,x:320,y:570,facing:1,pose:"idle",frame:1,vecX:0,vecY:0},opt={alive:true,grounded:true},traces=[];
  for(const facing of [1,-1]){
   let s=m.enterRenjiDownU(pack,{...a,facing},{skill:true,down:true},opt),prior={...a,renjiDownUShots:[]},target={id:"ichigo",alive:true,x:480,y:570},events=[],shotFrames=[],hits=[],grants=[],removed=null;
   for(let i=0;i<100;i++){
    const animated=i%2===1;if(s.pose!=="idle")s=m.stepRenjiDownU(pack,s,{animation:animated});
    const actor={...s,renjiDownU:s},bank=m.stepRenjiDownUAttackers(pack,prior,actor,target,{animation:animated,stage});
    if(s.pose!=="idle"&&animated){
     if(s.soundFrame||s.qiDelta||s.spawn)events.push([s.frame,s.qiDelta,s.soundFrame,s.spawn]);
     if([343,355,363].includes(s.frame))grants.push([s.frame,s.actionState,s.upBishaGrant]);
    }
    if(bank[0]&&animated){
     const shot=bank[0],box={x:470,y:520,width:20,height:45};
     shotFrames.push([s.frame,shot.frame,shot.x,shot.y,shot.applyG]);
     const hit=m.sampleRenjiDownUAttacker(pack,shot,target,box,{animation:true});if(hit)hits.push([shot.frame,hit.hitVO,m.sampleRenjiDownUAttacker(pack,{...shot},target,box,{animation:true}),m.sampleRenjiDownUAttacker(pack,shot,{...target,hitGap:4},box,{animation:true}),m.sampleRenjiDownUAttacker(pack,shot,target,{...box,x:640},{animation:true})]);
     if(shot.frame===2)target={...target,x:650};
    }else if(prior.renjiDownUShots.length&&!bank.length)removed=[s.frame,prior.renjiDownUShots[0].frame];
    prior={...actor,renjiDownUShots:bank};if(s.pose==="idle"&&!bank.length)break;
   }
   traces.push({facing,events,grants,shotFrames,hits,removed,final:[s.frame,s.pose,s.x]});
  }
  const grant=[];
  for(const frame of [137,156,185,193]){
   let s=j.enterRenjiFirstJ(a,{attack:true},opt);while(s.frame!==frame)s=j.stepRenjiFirstJ(s,{animation:true,chainPack:chain,input:frame>143&&s.frame===137||frame>=185&&s.frame===156?{attack:true}:{}});
   grant.push([frame,!!m.enterRenjiDownU(pack,s,{skill:true,down:true},{...opt,chain:s}),!!m.enterRenjiDownU(pack,s,{skill:true,down:true},{...opt,chain:{...s}})]);
  }
  const walking=m.enterRenjiDownU(pack,{...a,pose:"walk",frame:12,vecX:8},{skill:true,down:true},opt);
  pack.dispose();chain.dispose();first.dispose();return {traces,grant,walking};
 },root);
 const expected={id:"zh2",power:110,hitType:6,hitx:4,hity:-10,hurtTime:800,hurtType:0,isBreakDef:false};
 for(const t of proof.traces){
  assert.deepEqual(t.events,[[332,10,null,false],[333,0,333,false],[336,0,336,true]]);
  assert.deepEqual(t.grants,[[343,40,false],[355,40,true],[363,40,true]]);
  assert.deepEqual(t.shotFrames[0],[336,2,480,570,false]);assert(t.shotFrames.every(s=>s[2]===480&&s[3]===570&&s[4]===false));
  assert.deepEqual(t.hits.map(h=>h[0]),[5,6,7]);assert(t.hits.every(h=>JSON.stringify(h[1])===JSON.stringify(expected)&&h[2]===null&&h[3]===null&&h[4]===null));
  assert.equal(t.shotFrames.at(-1)[1],35);assert.deepEqual(t.removed,[1,35]);assert.deepEqual(t.final,[1,"idle",320]);
 }
 assert.deepEqual(proof.grant,[[137,false,false],[156,false,false],[185,true,false],[193,false,false]]);
 assert.equal(proof.walking,null);console.log(JSON.stringify({traces:proof.traces.map(t=>({...t,shotFrames:[t.shotFrames[0],t.shotFrames.at(-1)]})),grant:proof.grant,walking:proof.walking}));
}finally{await browser.close();}
