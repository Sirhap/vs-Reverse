import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const root=new URL("core/",url).href,p=await browser.newPage();await p.goto(new URL("assets/stock-renji-j23/manifest.json",url).href);
 const proof=await p.evaluate(async root=>{
  const src=await import(root+"original-stock-renji.mjs"),m=await import(root+"stock-renji-first-j.mjs"),a=await src.loadOriginalRenjiFirstJ(),c=await src.loadOriginalRenjiJ23({firstJ:a});
  const traces=[];
  for(const dir of [1,-1]){
   const initial={id:"renji",actorSymbol:696,x:300,y:570,facing:dir,pose:"idle",frame:1,vecX:0,vecY:0};
   let s=m.enterRenjiFirstJ(initial,{attack:true},{alive:true,grounded:true}),transitions=[],sounds=[],hits=[],motion=[],i=0;
   for(;i<250&&s.pose!=="idle";i++){
    const animated=i%2===1;s=m.stepRenjiFirstJ(s,{animation:animated,input:{attack:true},chainPack:c});
    if(s.chainEntry)transitions.push([s.chainEntry,s.frame,s.x,s.vecX]);
    if(s.soundFrame)sounds.push(s.soundFrame);
    if(animated&&s.pose!=="idle"){
     const pack=s.actionLabel==="砍1"?a:c,box=pack.attackArea(s.frame,s.x,s.y,dir),vo=s.actionLabel==="砍1"?m.readRenjiFirstJHitVO(pack,s):m.readRenjiJ23HitVO(pack,s);
     if(box)hits.push([s.frame,vo.id,vo.power,vo.hitType,vo.hitx,vo.hurtTime]);
     if([175,186,193].includes(s.frame))motion.push([s.frame,s.vecX,s.dampingX,s.actionState]);
    }
   }
   traces.push({dir,transitions,sounds,hits,motion,final:[s.frame,s.pose,s.x],copied:m.readRenjiJ23HitVO(c,{...s})});
  }
  // F162 shuts J3. Releasing at real F156 and trying late must not insert it.
  let s=m.enterRenjiFirstJ({id:"renji",actorSymbol:696,x:300,y:570,facing:1,pose:"idle",frame:1,vecX:0,vecY:0},{attack:true},{alive:true,grounded:true});
  while(s.actionLabel==="砍1")s=m.stepRenjiFirstJ(s,{animation:true,input:{attack:true},chainPack:c});
  while(s.frame<162)s=m.stepRenjiFirstJ(s,{animation:true,chainPack:c});
  let late=false;while(s.pose!=="idle"){s=m.stepRenjiFirstJ(s,{animation:true,input:{attack:true},chainPack:c});late||=s.actionLabel==="砍3";}
  a.dispose();c.dispose();return {traces,late};
 },root);
 for(const r of proof.traces){
  assert.deepEqual(r.transitions.map(x=>x[0]),[150,173]);assert(r.transitions.every(x=>x[3]===0));
  assert.deepEqual(r.sounds,[135,154,175,176,182]);
  assert.deepEqual(r.hits,[[135,"k1",20,1,2,400],[136,"k1",20,1,2,400],[154,"k2",30,1,5,400],[155,"k2",30,1,5,400],[177,"k3",30,1,4,400],[178,"k3",30,1,4,400],[183,"k3",30,1,4,400],[184,"k3",30,1,4,400]]);
  assert.deepEqual(r.motion[0],[175,8*r.dir,0,10]);assert.equal(r.motion[1][2],.8);assert.equal(r.motion[2][3],40);
  assert.deepEqual(r.final.slice(0,2),[1,"idle"]);assert.equal(r.copied,null);
 }
 assert.equal(proof.late,false);console.log(JSON.stringify(proof));
}finally{await browser.close();}
