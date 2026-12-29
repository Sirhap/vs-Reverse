import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert.equal(url.hostname,"127.0.0.1");
const br=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{
 const page=await br.newPage();await page.goto(new URL("core/stock-sasuke-zy-bisha.mjs",url).href);
 const r=await page.evaluate(async()=>{
  const {enterSasukeZyBisha:enter,stepSasukeZyBisha:step,sampleSasukeZyBisha:sample,ownsSasukeZyBisha:owns}=await import(location.href);
  const m=await import("./original-stock-sasuke-zy.mjs"),p=await m.loadOriginalSasukeZyGroundBisha(),q=await m.loadOriginalSasukeZyUpperBisha(),entry={zyGroundBisha:p,zyUpperBisha:q};
  const a={id:"sasuke_zy",actorSymbol:966,slot:"p2",alive:true,grounded:true,pose:"idle",active:"move",actionState:0,frame:1,x:700,y:570,qi:100,facing:-1,vecX:0,vecY:0},target={id:"ichigo",slot:"p1",alive:true,grounded:true,x:400,y:540,cachedBodyFrame:1,frame:1,hitGap:0};
  const results=[];for(const [kind,pack,up] of [["ground",p,false],["upper",q,true]])for(const facing of [-1,1]){
   const x=700,s0=enter(entry,{...a,x,facing},{super:true,up}),events=[],hit=[],positions=[],freeze=[];
   if(!owns(pack,s0)||s0.qi!==0||enter(entry,{...a,qi:99.999},{super:true,up})||enter(entry,{...a,grounded:false},{super:true,up})||enter(entry,{...a,id:"sasuke"},{super:true,up})||enter({...entry,[up?"zyUpperBisha":"zyGroundBisha"]:{...pack}},a,{super:true,up}))throw Error("entry bounds");
   let s=s0;while(s.pose!=="idle"){
    if(step(pack,s,{worldRan:false,animation:true,paused:true})!==s)throw Error("pause");
    if(!s.casterOnly&&step(pack,s,{worldRan:false,animation:true})!==s)throw Error("frozen non-caster");
    s=step(pack,s,{animation:true,worldRan:!s.casterOnly,target});if(s.casterOnly)freeze.push(s.frame);
    if(s.bishaEvent||s.cues.length||s.shine!=null)events.push([s.frame,s.bishaEvent,[...s.cues],s.shine]);
    if([543,547,589,592,631].includes(s.frame))positions.push([s.frame,s.x,s.y,s.vecX,s.dampingX,s.isApplyG]);
    const f=s.frame,m=pack.attackArea(f,s.x,s.y,s.facing);if(m){const actual=sample(pack,s,{...a,...s},target,{...m},{animation:true}),far=sample(pack,s,{...a,...s},target,{...m,x:m.x+m.width},{animation:true});
     if(!actual||far||owns(pack,{...s}))throw Error("live geometry "+kind+f);if(hit.at(-1)?.[1]!==actual.hitVO.id)hit.push([f,actual.hitVO.id,actual.hitVO.power,actual.hitVO.hitType,actual.hitVO.hurtType]);
    }
   }results.push({kind,facing,events,positions,hit,freeze});
  }return results;
 });
 for(const x of r){const ground=x.kind==="ground";assert.deepEqual(x.hit,ground?[[553,"bs1",60,9,0],[555,"bs",30,4,0],[585,"bs2",30,4,1]]:[[635,"sbs",280,7,1]]);assert.equal(x.freeze.length,ground?29:13);assert.deepEqual(x.events.filter(v=>v[1]).map(v=>v.slice(0,2)),ground?[[518,"start"],[547,"end"]]:[[617,"start"],[630,"end"]]);assert.deepEqual(x.events.flatMap(v=>v[2]),ground?[8,519,534,551,553]:[8,629,630]);if(ground){assert.deepEqual(x.positions[0],[543,400-150*x.facing,540,0,0,false]);assert.equal(x.positions[1][3],10*x.facing);assert.equal(x.positions[2][5],true);}else assert.equal(x.positions[0][3],-10*x.facing);}
 console.log(JSON.stringify(r));
}finally{await br.close();}
