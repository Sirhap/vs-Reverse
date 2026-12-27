import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);assert(["127.0.0.1","localhost"].includes(root.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-sasuke-super-branch.mjs",root).href);
 const out=await p.evaluate(async()=>{
  const M=await import(location.href),{loadOriginalSasukeSuperEntry:E}=await import("./original-stock-sasuke-super-entry.mjs"),{loadOriginalSasukeSuperSuccess:S}=await import("./original-stock-sasuke-super-success.mjs"),{loadOriginalSasukeSuperHuo:H}=await import("./original-stock-sasuke-super-huo.mjs"),[superEntry,superSuccess,superHuo]=await Promise.all([E(),S(),H()]),e={superEntry,superSuccess,superHuo},rows=[];
  const J=await import("./stock-sasuke-first-j.mjs"),j2=await(await import("./original-stock-sasuke-second-j.mjs")).loadOriginalSasukeSecondJ(),j3=await(await import("./original-stock-sasuke-third-j.mjs")).loadOriginalSasukeThirdJ();
  for(const d of [-1,1]){
   const a={id:"sasuke",actorSymbol:548,x:400,y:570,facing:d,vecX:0,vecY:0,active:"move",pose:"idle",frame:1,alive:true,grounded:true,actionState:0,qi:300},downI={super:true,down:true},grants=[];
   let j=J.enterSasukeFirstJ(a,{attack:true},{grounded:true,alive:true});
   while(j.pose!=="idle"){
    const caster={...a,...j,active:"candidate-j",candidateJ:j},s=M.enterSasukeSuper(e,caster,downI);
    if(s){grants.push(j.frame);if(s.qi!==0||M.enterSasukeSuper(e,{...caster,candidateJ:{...j}},downI)||M.enterSasukeSuper(e,{...caster,facing:-d},downI)||M.enterSasukeSuper(e,{...caster,frame:j.frame+1},downI)||M.enterSasukeSuper(e,{...caster,actionLabel:"砍3"},downI)||M.enterSasukeSuper(e,{...caster,qi:299.999},downI))throw Error("copied/mismatched/low-Qi J2 super grant");}
    j=J.stepSasukeFirstJ(j,{animation:true,input:{attack:j.actionLabel==="砍1"},chainPack:j2,j3Pack:j3});
   }
   if(grants.join(",")!=="203,204,205,206,207,208,209")throw Error("J2 down-I grant "+grants);
  }
  for(const dir of [-1,1])for(const success of [false,true]){
   const a={id:"sasuke",actorSymbol:548,x:400,y:500,alive:true,grounded:true,facing:dir,pose:"idle",active:"move",actionState:0,qi:300},input={super:true,down:true},enter=()=>M.enterSasukeSuper(e,a,input);
   if(M.enterSasukeSuper(e,{...a,qi:299},input)||M.enterSasukeSuper({...e,superSuccess:{}},a,input)||M.enterSasukeSuper(e,{...a,id:"sasuke_zy"},input)||M.enterSasukeSuper(e,a,{...input,up:true}))throw Error("grant");
   const target={slot:"p1",x:455,y:440,alive:true},marks=[],frames=[],cues=[],childHits=[],ctx=new OffscreenCanvas(700,650).getContext("2d");let s=enter(),other=enter(),receipt=null,shot=null,atSpawn=null,lastFire=null,cut=0,world=0;
   if(s.qi!==0)throw Error("cost");
   for(let wall=1;wall<420&&(s.pose!=="idle"||shot);wall++){
    const animation=wall%2===0,worldRan=!s.casterOnly;
    if(s.pose!=="idle"){
     if(s.casterOnly)cut++;else world++;
     const old=s;s=M.stepSasukeSuper(e,s,{animation,worldRan,target,hurtReceipt:receipt});if(!animation&&s.frame!==old.frame)throw Error("subframe");
     if(animation){frames.push(s.frame);if(s.cues.length)cues.push([s.frame,s.cues.map(x=>x.length)]);
      if(s.frame===669){const t=superEntry.area(s.frame,s.x,s.y,dir,"cbs1atm"),h=M.sampleSasukeSuper(e,s,t,target.slot),live={...h,kind:"hit",target:target.slot,hpBefore:1000,hpAfter:900};
       if(!h||M.acceptSasukeSuperHit(e,s,{...h},live)||M.acceptSasukeSuperHit(e,s,h,{...live,kind:"block"})||M.acceptSasukeSuperHit(e,other,h,live)||M.acceptSasukeSuperHit(e,s,h,{...live,hpBefore:50,hpAfter:0}))throw Error("contact ownership");if(success)receipt=M.acceptSasukeSuperHit(e,s,h,live);}
      if(s.frame===688){if(s.x!==target.x-30*dir||s.y!==target.y+30||s.vecX!==4*dir||s.vecY!==-5.6||s.gravityOn)throw Error("target snapshot");}
      if(s.frame>=684){const r=superSuccess.area(s.frame,s.x,s.y,dir,s.frame===725||s.frame===726?"cbs3atm":"cbs2atm");if(r){const h=M.sampleSasukeSuper(e,s,r,target.slot);if(!h)throw Error("collision");marks.push([s.frame,h.hitVO.power]);}
       if(superSuccess.draw(ctx,s.frame,s.x,s.y,dir)!==![686,687].includes(s.frame))throw Error("filtered drawing");}
     }
    }
    if(shot){shot=M.stepSasukeSuperFire(e,shot,{animation,worldRan});if(Math.abs(shot.x-atSpawn.x)>1e-9||Math.abs(shot.y-atSpawn.y)>1e-9)throw Error("fire followed parent");
     if(shot.removed){lastFire=shot.frame;shot=null;}else if(animation){
      const r=superHuo.area(shot.frame,shot.x,shot.y,dir);if(r){const v=M.sampleSasukeSuperFire(e,shot,r,target.slot);if(v.hitVO.id!=="cbs"||v.hitVO.power!==280||!v.hitVO.hurtType||v.hitVO.hity!==20)throw Error("independent VO");childHits.push(shot.frame);}
      if(shot.frame===14&&shot.attacking)throw Error("endAct");}
    }
    if(s.fire){shot=s.fire;atSpawn={x:s.x-1.65*dir-.55,y:s.y-34.6};if(Math.abs(shot.y-atSpawn.y)>1e-9)throw Error("detached origin");}
   }
   rows.push({dir,success,cut,end:frames.at(-1),branch:frames.includes(684),count:marks.length,childHits,lastFire,cues});
  }return rows;
 });
 for(const r of out){assert.equal(r.cut,24);assert.equal(r.end,1);assert.equal(r.branch,r.success);assert.equal(r.count,r.success?14:0);assert.deepEqual(r.childHits,r.success?[3,4,5,6,7,8]:[]);assert.equal(r.lastFire,r.success?34:null);assert.deepEqual(r.cues.map(x=>x[0]),r.success?[667,690,700,708,718,725,738,739]:[667]);}console.log(JSON.stringify(out));
}finally{await b.close();}
