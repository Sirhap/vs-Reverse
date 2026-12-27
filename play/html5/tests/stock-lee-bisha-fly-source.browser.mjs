import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const root=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(root.hostname)&&!root.search);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-naruto-zhao3-victim.mjs",root).href);
 const victimId=process.env.BVN_TEAM_SOURCE_VICTIM==="renji"?"renji":"lee";
 const rows=await p.evaluate(async victimId=>{
  const {beginStockLeeBishaVictim,beginStockRenjiBishaVictim,stepNarutoZhao3Victim:step,releaseNarutoZhao3HurtResume:resume}=await import(location.href);
  const leeRole=victimId==="lee",begin=leeRole?beginStockLeeBishaVictim:beginStockRenjiBishaVictim;
  const {loadOriginalLeeEncounter,loadOriginalLeeMotion}=await import("./original-stock-lee.mjs"),{loadOriginalRenjiReactions,loadOriginalRenjiMotion}=await import("./original-stock-renji.mjs");
  const {createLocalStockActor}=await import("./local-duel-actors.mjs");
  const {loadOriginalSasukeGroundBisha}=await import("./original-stock-sasuke-ground-bisha.mjs"),{loadOriginalSasukeUpBisha}=await import("./original-stock-sasuke-up-bisha.mjs");
  const {enterSasukeGroundBisha,stepSasukeGroundBisha,sampleSasukeGroundBishaHit}=await import("./stock-sasuke-ground-bisha.mjs");
  const {enterSasukeUpBisha,stepSasukeUpBisha,sampleSasukeUpBisha}=await import("./stock-sasuke-up-bisha.mjs");
  const [lee,move,I,up]=await Promise.all([(leeRole?loadOriginalLeeEncounter:loadOriginalRenjiReactions)(),(leeRole?loadOriginalLeeMotion:loadOriginalRenjiMotion)(),loadOriginalSasukeGroundBisha(),loadOriginalSasukeUpBisha()]);
  if(!lee||!move||!I||!up)throw Error("missing source");
  const ctx=new OffscreenCanvas(800,600).getContext("2d"),rows=[];
  for(const dir of [-1,1])for(const upper of [false,true]){
   const src=upper?up:I,enter=upper?enterSasukeUpBisha:enterSasukeGroundBisha,advance=upper?stepSasukeUpBisha:stepSasukeGroundBisha,sample=upper?sampleSasukeUpBisha:sampleSasukeGroundBishaHit;
   const caster={...createLocalStockActor("sasuke",{slot:"p2",x:430,y:570,facing:dir}),qi:100};
   const initial={...createLocalStockActor(victimId,{slot:"p1",x:430+dir*(upper?25:70),y:570,facing:-dir}),hp:500};
   const target=move.bodyArea(1,initial.x,initial.y,initial.facing);
   let s=enter(src,caster,{super:true,up:upper}),authored=null;
   for(let wall=0;wall<180&&s.pose==="bisha";wall++){
    s=advance(src,s,{animation:wall%2===0,worldRan:!s.casterOnly,targetBody:target});
    if(wall%2===0&&(authored=sample(src,s,target)))break;
   }
   if(!authored)throw Error("expected exact overlap "+upper+":"+dir+" "+JSON.stringify(target));
   const vo=authored.hitVO,hit={...authored,kind:"hit",attacker:"p2",target:"p1",hpBefore:initial.hp,hpAfter:initial.hp-vo.power,
      hurtVelocity:{x:vo.hitx*dir,y:vo.hity<0?vo.hity-6:vo.hity}};
   let a=begin(lee,initial,hit);
   if(!a||begin({...lee},initial,hit)||begin(lee,initial,{...hit,hpAfter:0})||
      begin(lee,{...initial,id:"ichigo"},hit)||begin(lee,initial,{...hit,hurtVelocity:{x:1,y:0}}))throw Error("scope refused");
   const frames=new Set(),events=[],points=[],painted=[];
   for(let wall=0;wall<250&&a.active!=="move";wall++){
    frames.add(a.frame);events.push(...a.zhao3Events);points.push([a.x,a.y,a.frame,a.actionState]);
    if(!lee.draw(ctx,a.frame,a.x,a.y,a.facing,Math.max(0,(a.childFrame??1)-1)))throw Error("source draw failed "+a.frame);
    if(a.frame>=(leeRole?1000:1048)&&lee.bodyArea(a.frame,a.x,a.y,a.facing))throw Error("fabricated fly body");
    painted.push(a.frame);
    if(step(a,{animation:true,worldRan:false})!==a)throw Error("pause moved Lee");
    a=step(a,{animation:wall%2===1,dashJump:true});
    if(a.breakfallWitness?.admitted)throw Error("damage >240 cannot breakfall");
   }
   const released=resume(a,true);
   if(released.frame!==1||released.actionState!==0||!released.alive||!released.canBeHit||released.hp!==initial.hp-vo.power)throw Error("not source idle");
   rows.push({dir,upper,hit:[authored.sourceFrame,vo.power,vo.hity],frames:[...frames],events:events.map(e=>[e.type,e.soundId]),voice:lee.voice("hurt")?.length,painted:painted.length,yMin:Math.min(...points.map(x=>x[1])),final:released.hp});
  }
  for(const x of [lee,move,I,up])x.dispose();
  return rows;
 },victimId);
 for(const row of rows){
  assert.equal(row.final,row.upper?250:200);assert.equal(row.voice,victimId==="lee"?12744:18432);
  assert((victimId==="lee"?[987,1000,1005,1015,1024,1033,1037]:[1035,1048,1053,1063,1072,1081,1088]).every(f=>row.frames.includes(f)));
  assert.deepEqual(row.events,[["victim-voice",1],["normal-floor",16],["low-floor",22]]);
  assert(row.painted>50);if(row.upper)assert(row.yMin<540);
 }
 console.log(JSON.stringify(rows));
}finally{await browser.close();}
