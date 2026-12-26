import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(root.hostname)&&!root.search);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-sasuke-ground-bisha.mjs",root).href);
 const result=await p.evaluate(async()=>{
  const {enterSasukeGroundBisha:enter,stepSasukeGroundBisha:step,sampleSasukeGroundBishaHit:hit}=await import(location.href),pack=await(await import("./original-stock-sasuke-ground-bisha.mjs")).loadOriginalSasukeGroundBisha();
  const {enterSasukeFirstJ,stepSasukeFirstJ}=await import("./stock-sasuke-first-j.mjs");
  const j2=await(await import("./original-stock-sasuke-second-j.mjs")).loadOriginalSasukeSecondJ(),j3=await(await import("./original-stock-sasuke-third-j.mjs")).loadOriginalSasukeThirdJ();
  const a={id:"sasuke",actorSymbol:548,x:400,y:570,facing:1,vecX:0,vecY:0,active:"move",pose:"idle",frame:1,alive:true,grounded:true,inAir:false,actionState:0,qi:100},I={super:true},rows=[];
  let j=enterSasukeFirstJ(a,{attack:true},{grounded:true,alive:true}),grants=[];
  while(j.pose!=="idle"){
   const q=enter(pack,{...a,...j,active:"candidate-j"},I,{chain:j});if(q)grants.push(j.frame);
   j=stepSasukeFirstJ(j,{animation:true,input:{attack:true},chainPack:j2,j3Pack:j3});
  }
  const neutralGrants=[];let unchained=enterSasukeFirstJ(a,{attack:true},{grounded:true,alive:true});
  while(unchained.pose!=="idle"){if(enter(pack,{...a,...unchained,active:"candidate-j"},I,{chain:unchained}))neutralGrants.push(unchained.frame);
   unchained=stepSasukeFirstJ(unchained,{animation:true});}
  if(enter(pack,{...a,qi:99.99},I)||enter(pack,{...a,inAir:true},I)||enter(pack,{...a,actorSymbol:966},I)||enter(pack,a,{...I,down:true})||
     enter(pack,{...a,frame:169,actionState:10,active:"candidate-j"},I,{chain:{frame:169,actionLabel:"砍1"}}))throw Error("bad admission");
  for(const dir of [-1,1])for(const positive of [false,true]){
   let s=enter(pack,{...a,facing:dir},I),wall=0,cinema=0;const seen=[],cues=[],hits=[],events=[];
   while(s.pose==="bisha"&&wall<180){
    if(step(pack,s,{paused:true,animation:true})!==s)throw Error("pause changed state");
    if(s.casterOnly){if(s.bodyWarm||s.x!==400)throw Error("cut-in advanced physics");cinema++;}
    if(!s.casterOnly&&step(pack,s,{worldRan:false,animation:true})!==s)throw Error("normal world gate");
    const fresh=++wall%2===1,adv=s.x+s.vecX*.5,m=pack.area(s.frame,adv,s.y,dir,"bs10atm");
    const target=m&&{...m,x:positive&&s.frame===559?m.x:m.x+m.width};
    const prior=s;
    s=step(pack,s,{animation:fresh,worldRan:!s.casterOnly,targetBody:target});
    if(s.cues.length)cues.push(...s.cues.map(id=>[s.frame,id]));if(s.branch)events.push([s.frame,s.x,s.vecX,s.steel,s.shadow]);
    if(!seen.includes(s.frame))seen.push(s.frame);
    const r=pack.area(s.frame,s.x,s.y,dir,"bsatm");
    if(r&&fresh){const strike=hit(pack,s,r);if(!strike||hit(pack,{...s},r)||hit(pack,s,{...r,x:r.x+r.width}))throw Error("strict strike");hits.push([s.frame,strike.hitVO]);}
    if(prior.frame===540&&s.frame===541&&!s.casterOnly)throw Error("missing cinematic");if(s.frame===558&&(!s.steel||!s.shadow||s.vecX!==24*dir))throw Error("launch");
   }
   rows.push({dir,positive,cinema,qi:s.qi,seen,cues,hits,events,x:s.x});
  }
  pack.dispose();j2.dispose();j3.dispose();return {grants,neutralGrants,rows};
 });
 // J1 can already be chained at F169, J3 at F233. The held-J fixture elects J2 immediately at F169.
 assert.deepEqual(result.neutralGrants,[169,170,171,172,173,174]);
 assert.deepEqual(result.grants,[169,...Array.from({length:7},(_,i)=>233+i)]);
 for(const row of result.rows){assert.equal(row.qi,0);assert.equal(row.cinema,34);const {dir}=row;
  if(!row.positive){assert.deepEqual(row.cues,[[541,8]]);assert(!row.events.length&&!row.hits.length);assert.equal(row.x,400+384*dir);assert(!row.seen.includes(575));}
  else{assert.deepEqual(row.cues.map(x=>x[1]),[8,285,288]);assert.deepEqual(row.events,[[575,400+36*dir,0,true,false]]);
   assert.deepEqual(row.hits.map(h=>h[0]),Array.from({length:9},(_,i)=>577+i));assert(row.hits.every(h=>h[1].hitType===9&&h[1].power===300&&h[1].hurtType===1));
   assert.equal(row.x,400+36*dir);assert(!row.seen.includes(560));}}
 console.log(JSON.stringify(result));
}finally{await b.close();}
