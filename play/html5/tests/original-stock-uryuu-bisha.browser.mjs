import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-uryuu.mjs",url).href);
 const proof=await p.evaluate(async()=>{
  const m=await import("./original-stock-uryuu.mjs"),clock=await import("./stock-uryuu-bisha.mjs"),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{createStockJump}=await import("./stock-jump.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const [uryuuGroundBisha,uryuuAirBisha]=await Promise.all([m.loadOriginalUryuuBisha("ground"),m.loadOriginalUryuuBisha("air")]),entry={uryuuGroundBisha,uryuuAirBisha},cv=document.createElement("canvas");cv.width=800;cv.height=600;const ctx=cv.getContext("2d"),out=[];let rotated=0;const draw=ctx.drawImage;ctx.drawImage=function(...a){if(Math.abs(this.getTransform().b)>.1)rotated++;return draw.apply(this,a);};
  for(const kind of ["ground","air"])for(const d of [-1,1]){
   const air=kind==="air",pack=air?uryuuAirBisha:uryuuGroundBisha;assertSource(m.isOriginalUryuuBisha(pack,kind));
   const target={id:"ichigo",slot:"p1",alive:true,x:500+d*50,y:570},a={...createLocalStockActor("uryuu",{slot:"p2",x:500,y:air?350:570,facing:d}),actorSymbol:387,qi:100};
   if(air)Object.assign(a,{active:"move",pose:"jump",grounded:false,inAir:true,move:{jumpState:createStockJump("uryuu",{x:a.x,y:a.y,facing:d,phase:"fall",inAir:true,controllerOnFloor:false,gravity:4,jumpTimes:1,airHitTimes:1})}});
   const opts={stage,enabled:true};assertSource(!clock.enterUryuuBisha(entry,{...a,qi:99},target,{super:true},opts));assertSource(Boolean(clock.enterUryuuBisha(entry,a,target,{super:true,up:true},opts))===air);if(air)assertSource(!clock.enterUryuuBisha(entry,a,target,{super:true,attack:true},opts));
   let s=clock.enterUryuuBisha(entry,a,target,{super:true},opts);assertSource(s&&s.qi===0);const trace=[],cues=[],hits=[];let only=0;
   for(let i=0;i<180&&s.phase==="bisha";i++){
    const row=pack.row(s.frame);assertSource(row&&pack.draw(ctx,s.frame,400,400,s.facing,s.childTick));trace.push([s.frame,s.x,s.y,s.vecX,s.vecY,s.casterOnly,!!row.body]);if(s.casterOnly)only++;
    const marker=pack.attackArea(s.frame,s.x,s.y,s.facing);
    if(marker){const h=clock.sampleUryuuBisha(pack,s,{...a,frame:s.frame,x:s.x,y:s.y,facing:s.facing},marker);assertSource(h);hits.push([s.frame,h.hitVO]);}
    s=clock.stepUryuuBisha(pack,s,target,{...opts,animation:true,worldRan:!s.casterOnly});if(s.soundFrame){const z=pack.sound(s.soundFrame);assertSource(z);cues.push([s.soundFrame,z.sampleRate,z.length]);}
   }
   out.push({kind,d,only,trace,cues,hits,phase:s.phase,facing:s.facing,face:[pack.face("bisha").width,pack.face("bisha").height]});
  }
  function assertSource(x){if(!x)throw Error("source bisha gate or marker");}return {out,rotated};
 });
 for(const x of proof.out){const g=x.kind==="ground";assert.equal(x.only,g?24:19);assert.deepEqual(x.face,[169,120]);assert.deepEqual(x.hits.map(a=>a[0]),Array.from({length:g?11:10},(_,i)=>(g?552:634)+i));assert(x.hits.every(h=>h[1].power===(g?300:280)&&h[1].hity===(g?0:10)));assert.deepEqual(x.cues,g?[[533,22050,15346],[552,22050,27078]]:[[607,11025,9792],[621,22050,21697],[634,22050,27078]]);if(g){assert.equal(x.trace.find(r=>r[0]===551)[3],-15*x.d);assert(!x.trace.filter(r=>r[0]<=550).some(r=>r[6]));}else{assert.equal(x.facing,-1);assert.equal(x.trace.find(r=>r[0]===607)[2],370);assert.equal(x.trace.find(r=>r[0]===631)[4],-15);}}
 assert(proof.rotated>0);const blocked=[];for(const [kind,file] of [["ground","manifest.json"],["ground","actor.png"],["ground","bisha-face.png"],["ground","sound-238.wav"],["air","actor.png"],["air","bisha-face.png"],["air","sound-252.wav"],["air","sound-267.wav"]]){const glob=`**/assets/stock-uryuu-${kind}-bisha/${file}`;let denied=0;await p.route(glob,r=>{denied++;return r.abort();});assert.equal(await p.evaluate(async k=>(await (await import("./original-stock-uryuu.mjs")).loadOriginalUryuuBisha(k))===null,kind),true);assert(denied);await p.unroute(glob);blocked.push([kind,file]);}console.log(JSON.stringify({...proof,blocked}));
}finally{await b.close();}
