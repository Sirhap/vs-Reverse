import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{const page=await browser.newPage();await page.goto(new URL("assets/stock-arcade/mission.json",url).href);
const results=await page.evaluate(async root=>{
 const mod=n=>import(new URL("core/"+n+".mjs",root));const [m,e,k,h]=await Promise.all(["stock-arcade-mission","original-arcade-candidate-entry","stock-arcade-candidate-strike","stock-arcade-candidate-hurt"].map(mod));
 const catalog=await m.loadOriginalArcadeMission(),rows=[];
 for(const [id,roll] of [["sakura",.5],["sasuke",.95]]){
  const mission=m.createStockSingleArcade(catalog,{comicType:0,p1:"ichigo",assist:"kon"},()=>roll),entry=await e.loadOriginalArcadeCandidateEntry({id,seat:2,includeReactions:true});
  const actor=(who,x,facing)=>({id:who,actorSymbol:({ichigo:642,sakura:629,sasuke:548})[who],x,y:570,facing,grounded:true,alive:true,pose:"idle",
    frame:1,actionState:0,vecX:0,vecY:0,child:3,cachedBodyFrame:1,hitGap:0,isTouchSide:false,isTouchBottom:true,isAllowBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,hp:1000,hpMax:1000});
  for(const seat of [1,2])for(const face of [-1,1]){
   const attacker=actor(seat===1?"ichigo":id,400,face),victim=actor(seat===1?id:"ichigo",400+22*face,-face);
   const flags={hitEnabled:true,simultaneous:false,earlierContact:false},opt={mission,entry,seat,attacker,input:{attack:true},enabled:true,preempted:false};
   const open=()=>k.openArcadeCandidateStrike(opt);if(k.openArcadeCandidateStrike({...opt,mission:{...mission}})||k.openArcadeCandidateStrike({...opt,entry:{...entry}}))throw Error("forged");
   if(seat===1){
     const cold=k.openArcadeCandidateStrike({...opt,resources:{p1:{chain:{}},p2:{candidate:entry},mission},receipts:[]});
     while(cold.read().frame<135)cold.step({animationTick:true,worldRan:true});
     if(cold.step({animationTick:true,worldRan:true,input:{attack:true}})!==null||cold.read().frame!==135)throw Error("unsigned chain admitted");
     cold.retire();
   }
   let a=open(),hit;for(let i=0;i<28&&!hit;i++){
     a.step({animationTick:i%2===1,worldRan:true});
     if(a.contact({...victim,x:victim.x+900},flags)||a.contact({...victim,cachedBodyFrame:0},flags)||a.contact(victim,{...flags,simultaneous:true})||
       a.contact({...victim,hp:0},flags)||a.contact({...victim,steel:true},flags))throw Error("false positive");
     hit=a.contact(victim,flags);
   }
   if(!hit||a.contact(victim,flags))throw Error("missing/duplicate "+id+seat);
   if(h.beginArcadeCandidateHurt({hit:{...hit},victim,entry,mission})||h.beginArcadeCandidateHurt({hit,victim:{...victim},entry,mission}))throw Error("forged hurt");
   const hurt=h.beginArcadeCandidateHurt({hit,victim,entry,mission});if(!hurt||h.beginArcadeCandidateHurt({hit,victim,entry,mission})||hurt.body())throw Error("cold/replay");
   let snapshots=[hurt.read()];const frozen=hurt.step({worldRan:false,animation:true});if(frozen.age!==0||frozen.x!==victim.x)throw Error("freeze");
   const pic=document.createElement("canvas");pic.width=96;pic.height=96;const surface=pic.getContext("2d",{willReadFrequently:true});
   for(let i=0;i<14;i++){hurt.step({worldRan:true,animation:false});const s=hurt.step({worldRan:true,animation:true});snapshots.push(s);
     if(i<12&&(!hurt.body()||s.hitGap!==Math.max(0,3-i)))throw Error("warming "+JSON.stringify(s));
     if(i<12&&victim.id!=="ichigo"){surface.clearRect(0,0,96,96);
       if(!entry.draw(surface,{frame:s.frame,child:s.child,x:48,y:83,facing:victim.facing})||!surface.getImageData(0,0,96,96).data.some((v,j)=>j%4===3&&v))throw Error("missing real reaction art");}
   }
   rows.push({id,seat,face,...hit,hurtFrames:[snapshots[0].frame,snapshots[7].frame,snapshots[12].frame,snapshots[13].frame],reopened:snapshots[14].isAllowBeHit&&snapshots[14].finished,
     gap:snapshots.map(s=>s.hitGap),recoveryChild:snapshots[13].child,recoveryGated:!snapshots[13].isAllowBeHit&&snapshots[13].justHurtResume});
  }
  entry.dispose();if(k.openArcadeCandidateStrike({mission,entry,seat:1,attacker:actor("ichigo",400,1),input:{attack:true},enabled:true,preempted:false}))throw Error("disposed");
 }
 return rows;
},url.href);
for(const r of results){
  assert.equal(r.frame,r.seat===1?131:r.id==="sakura"?162:167);assert.equal(r.power,r.seat===1?40:r.id==="sakura"?30:20);
  assert.equal(r.hpAfter,1000-r.power);assert(r.rect.width>0&&r.rect.height>0);assert.equal(r.hurtTime,300);
  assert.equal(r.pushX,r.face*(r.seat===2&&r.id==="sasuke"?4:3));
  const first=r.seat===2?777:r.id==="sakura"?932:798;
  assert.deepEqual(r.hurtFrames,[first,first+7,first+7,1]);assert.deepEqual(r.gap.slice(0,6),[4,3,2,1,0,0]);assert(r.reopened&&r.recoveryGated);assert.equal(r.recoveryChild,2);
}
assert.equal(results.length,8);console.log(JSON.stringify(results.map(({id,seat,face,frame,hpAfter})=>({id,seat,face,frame,hpAfter}))));
}finally{await browser.close();}
