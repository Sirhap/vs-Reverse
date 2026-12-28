import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/original-stock-kenpachi.mjs",url).href);
 const proof=await p.evaluate(async()=>{
  const m=await import("./original-stock-kenpachi.mjs"),g=await import("./stock-kenpachi-ground.mjs"),j=await import("./stock-kenpachi-first-j.mjs"),ids=["down-j","up-j","up-j-22","u"],packs=Object.fromEntries(await Promise.all(ids.map(async k=>[k,await m.loadOriginalKenpachiGround(k)]))),js=await m.loadOriginalKenpachiChain(),out=[];
  for(const face of [1,-1]){
   const a={id:"kenpachi",actorSymbol:503,slot:"p2",alive:true,grounded:true,inAir:false,active:"move",pose:"idle",actionState:0,frame:1,x:400,y:570,facing:face,vecX:0,vecY:0};
   const moving={...a,pose:"walk",frame:12,vecX:10*face};
   if(g.kenpachiGroundInput(packs,moving,{down:true,attack:true})||g.kenpachiGroundInput(packs,moving,{up:true,attack:true})!=="up-j"||g.kenpachiGroundInput(packs,moving,{skill:true})!=="u")throw Error("source walk grants");
   const walk=(input,stop)=>{let q=g.enterKenpachiGround(packs,a,input),rows=[];const pack=packs[q.group],target={x:500,y:570};while(q.frame!==stop){const f=q.frame;
     q=g.stepKenpachiGround(pack,q,{animation:true,stage:{right:1000},target,speedPlus:f>=258&&f<269?1/3:.5});rows.push({frame:q.frame,x:q.x,y:q.y,facing:q.facing,raw:q.vecX,damp:q.dampingX,qi:q.qiDelta,body:q.bodyWarm,shadow:q.shadow,dust:q.dustCue,slow:q.slowCue,shine:q.shine,steel:q.steelBody,cue:q.soundFrame,vo:g.readKenpachiGroundHitVO(pack,q)});
     if(rows.length>50)throw Error("clock");
    }return {q,rows};};
   const down=walk({down:true,attack:true},1),up=walk({up:true,attack:true},269),u=walk({skill:true},1);
   if(g.kenpachiGroundInput(packs,{...a,active:"kenpachi-ground",frame:269,kenpachiGround:up.q},{attack:true})!=="up-j-22")throw Error("F269 grant");
   let branch=g.enterKenpachiGround(packs,{...a,...up.q,active:"kenpachi-ground",kenpachiGround:up.q},{up:true,attack:true});const branchRows=[];
   while(branch.frame!==1){branch=g.stepKenpachiGround(packs[branch.group],branch,{animation:true});branchRows.push([branch.frame,branch.vecX,branch.qiDelta,branch.shadow,branch.soundFrame,g.readKenpachiGroundHitVO(packs[branch.group],branch)?.id??null]);}
   let jc=j.enterKenpachiFirstJ(a,{attack:true},{alive:true,grounded:true});
   while(jc.frame!==160)jc=j.stepKenpachiFirstJ(jc,{animation:true,input:{attack:true},chainPack:js});
   const short=g.enterKenpachiGround(packs,{...a,...jc,active:"candidate-j",candidateJ:jc},{up:true,attack:true});
   if(short.frame!==259||short.soundFrame!==259||short.bodyWarm||short.shadow||short.qiDelta)throw Error("J2 short");
   out.push({face,down:down.rows,up:up.rows,branch:branchRows,u:u.rows,short});
  }
  return out;
 });
 for(const q of proof){const get=(a,f)=>a.find(x=>x.frame===f);
  assert.equal(get(q.down,211).qi,5);assert.equal(get(q.down,217).raw,20*q.face);assert.equal(get(q.down,217).damp,2);
  assert.deepEqual(q.down.filter(x=>x.vo).map(x=>[x.frame,x.vo.power,x.vo.hitType]),[...Array.from({length:5},(_,i)=>[217+i,40,1]),...Array.from({length:4},(_,i)=>[223+i,60,7])]);
  assert(get(q.up,250).shadow);assert(get(q.up,253).dust);assert(!get(q.up,257).body);assert.equal(get(q.up,257).x,500+150*q.face);assert.equal(get(q.up,257).facing,-q.face);assert(get(q.up,258).slow);
  assert.deepEqual(q.up.filter(x=>x.vo).map(x=>x.frame),[265,266]);assert.deepEqual(q.branch.filter(x=>x[5]).map(x=>x[0]),[295,296,297]);
  assert.equal(get(q.u,334).qi,10);assert(get(q.u,338).steel);assert.equal(get(q.u,338).shine,16776960);assert.equal(get(q.u,339).raw,30*q.face);assert(!get(q.u,348).steel);assert.equal(get(q.u,350).damp,2);assert(!get(q.u,354).shadow);
 }
 console.log(JSON.stringify(proof.map(q=>({face:q.face,teleport:q.up.find(x=>x.frame===257),slow:q.up.find(x=>x.frame===258),short:q.short,branch:q.branch.filter(x=>x[5])}))));
}finally{await b.close()}
