import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert.equal(url.hostname,"127.0.0.1");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});await page.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const proof=await page.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import(location.href),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),U=await import("./stock-konan-air-u.mjs"),R=await import("./original-stock-konan.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"konan",seat:2,training:true}),h=createTrainingCandidateHooks(e),p=e.konanAirU,j=e.konanAirJ,out=[];
  if(!R.isOriginalKonanAirU(p))throw Error("missing original air U");
  const art={markers:[],body:[],sounds:[],draw:[],shared:p.sound(124)===e.konanJ3.sound(227),maxLayers:0};
  const cv=new OffscreenCanvas(400,200),g=cv.getContext("2d");
  for(let f=122;f<151;f++){
   const r=p.row(f);if(r.hits.length)art.markers.push([f,r.hits]);art.maxLayers=Math.max(art.maxLayers,r.paint.length);
   art.body.push(p.bodyArea(f,200,100,1));if(p.sound(f))art.sounds.push([f,p.sound(f).sampleRate,p.sound(f).length]);
   for(const d of [-1,1]){g.clearRect(0,0,400,200);if(!p.draw(g,f,200,100,d))throw Error("missing actual source shape");art.draw.push([f,d,g.getImageData(0,0,400,200).data.filter((x,i)=>i%4===3&&x>0).length]);}
  }
  for(const d of [-1,1])for(const mode of ["near","far","chain102","chain107","early","late"]){
   const direct=mode==="near"||mode==="far",chain=mode.startsWith("chain"),target=mode==="chain107"?107:mode==="early"?101:mode==="late"?108:102;
   let a={...createLocalStockActor("konan",{slot:"p2",x:500,y:570,facing:d}),actorSymbol:561,qi:0,energy:50,energyMax:100,energyCooldown:24,energyOverLoad:false},b={...createLocalStockActor("ichigo",{slot:"p1",x:500+d*(mode==="far"?280:30),y:570,facing:-d}),actorSymbol:642,qi:0},i=0,tick=0,freeze=0,entered=false,requested=false,seen=[],contacts=[],fake=null,markers=[],source=null;
   const ctx=()=>({stage,mode:40,tick,outerTick:i,actionEnabled:true,animation:i%2===0,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}}),record=()=>({f:a.frame,x:a.x,y:a.y,d:a.facing,v:[a.vecX,a.vecY],damp:[a.dampingX,a.dampingY],jump:a.konanAirU?.jumpTimes??a.move?.evidence.jumpTimes,air:a.konanAirU?.airHitTimes??a.move?.jumpState?.airHitTimes,active:a.active,state:a.actionState,ev:a.move?.evidence.event,qi:a.qi,energy:a.energy,p1hp:b.hp,p1y:b.y,p1vy:b.vecY,p1qi:b.qi,p1active:b.active,from:a.konanAirU?.from,sound:a.konanAirU?.soundFrame});
   for(i=1;i<320;i++){
    if(freeze>1){freeze--;continue;}tick++;
    const c=ctx();let input=tick===1?{jump:true}:{};
    if(!entered&&a.inAir&&a.frame===63&&a.vecY>=0&&a.y>545){
     entered=true;input=direct?{skill:true}:{attack:true};
     if(direct)fake=[U.enterKonanAirU(p,j,{...a,move:{...a.move}},input,c),U.enterKonanAirU(p,j,{...a,actorSymbol:539},input,c),U.enterKonanAirU(p,j,a,{...input,attack:true},c),U.enterKonanAirU(p,j,a,input,{...c,actionEnabled:false})].every(x=>x===null);
    }
    if(!direct&&!requested&&a.konanAirJ?.frame===target){requested=true;input={skill:true};source={frame:a.frame,ground:a.grounded,air:a.konanAirJ.airHitTimes};if(chain)fake=U.enterKonanAirU(p,j,{...a,konanAirJ:{...a.konanAirJ}},input,c)===null;}
    if(a.konanAirU&&a.frame===130&&!markers.length){
     const areas=p.attackAreas(130,a.x,a.y,a.facing);for(const {id,area} of areas){const probe={x:area.x+area.width/2,y:area.y+area.height/2,width:1,height:1};const target={...b,alive:true,cachedBodyFrame:b.frame,hitGap:0,canBeHit:true,isAllowBeHit:true};const r=U.sampleKonanAirU(p,{...a,cachedBodyFrame:130},target,probe,{...c,animation:true});markers.push([id,r?.hitVO.id,r?.hitVO.hitx,r?.hitVO.hity]);}
     const all={x:a.x-200,y:a.y-200,width:400,height:400},target={...b,alive:true,cachedBodyFrame:b.frame,hitGap:0,canBeHit:true,isAllowBeHit:true};markers.push(["first",U.sampleKonanAirU(p,{...a,cachedBodyFrame:130},target,all,{...c,animation:true})?.hitVO.id]);
     markers.push(["gap",U.sampleKonanAirU(p,{...a,cachedBodyFrame:130},{...target,hitGap:1},all,{...c,animation:true})===null]);
    }
    b=h.stepActor(b,a,{},c);a=h.stepActor(a,b,input,c);({p1:b,p2:a}=h.pushBodies(b,a,c));const pair=h.resolveContacts(b,a,c);({p1:b,p2:a}=pair);freeze=pair.freeze;
    for(const z of pair.contacts)contacts.push({...z,freeze:pair.freeze});
    seen.push(record());
    if(entered&&a.active==="move"&&a.pose==="idle"&&b.pose==="idle")break;
   }
   const rows=seen.filter(r=>r.active==="konan-air-u");out.push({d,mode,fake,source,contacts,initial:rows[0],motion:rows.find(r=>r.f===126),sounds:rows.filter(r=>r.sound).map(r=>r.sound),end:seen.at(-1),events:seen.filter(r=>r.ev&&r.active==="move").map(r=>[r.ev,r.f,r.jump,r.air]),frames:[...new Set(rows.map(r=>r.f))],markers});
  }
  e.dispose();return {art,out};
 });
 console.log(JSON.stringify(proof));
 assert.deepEqual(proof.art.sounds,[[124,22050,7267],[127,22050,29144]]);assert(proof.art.shared&&proof.art.maxLayers===5&&proof.art.body.every(v=>v.width>0)&&proof.art.draw.every(r=>r[2]>0));
 assert.deepEqual(proof.art.markers.map(r=>[r[0],r[1].map(x=>x[0])]),Array.from({length:12},(_,i)=>[126+i,i<4?["tz4"]:["tz","tz2","tz3","tz4"]]));
 for(const r of proof.out){
  if(["early","late"].includes(r.mode)){assert.equal(r.initial,undefined);assert.equal(r.source.frame,r.mode==="early"?101:108);continue;}
  assert(r.fake&&r.initial&&r.frames.includes(150));assert.equal(r.initial.jump,0);assert.equal(r.initial.air,0);assert.deepEqual(r.motion.v,[-r.d,-2]);assert.deepEqual(r.motion.damp,[.05,.05]);assert.deepEqual(r.sounds,[124,127]);
  assert.deepEqual(r.markers,[["tz","tz",-10,-5],["tz2","tz2",10,-5],["tz3","tz3",-10,5],["tz4","tz4",10,5],["first","tz"],["gap",true]]);
  assert(r.events.some(x=>x[0]==="land"&&x[2]===2&&x[3]===1)&&r.events.some(x=>x[0]==="idle"));assert.equal(r.end.y,570);
  if(r.mode.startsWith("chain")){assert.equal(r.initial.from,"跳砍");assert.equal(r.source.air,0);}else assert.equal(r.initial.from,"jump");
  if(r.mode==="far")assert(!r.contacts.length);
  if(r.mode==="near"||r.mode==="chain102"){assert.deepEqual(r.contacts.filter(x=>x.id.startsWith("tz")).map(x=>[x.id,x.hpBefore-x.hpAfter,x.hurtVelocity.x,x.hurtVelocity.y]),[["tz4",80,10*r.d,5]]);assert(Math.abs(r.end.qi-(r.mode==="near"?13.6:23.8))<1e-8);}
  if(r.mode==="chain107")assert(!r.contacts.some(x=>x.id.startsWith("tz")));
  assert(r.contacts.filter(x=>x.id.startsWith("tz")).every(x=>x.freeze===24&&x.hitVO.hurtType===1));
 }
 for(const file of ["manifest.json","actor.png","sound-96.wav"]){const bad=await browser.newPage({serviceWorkers:"block"});await bad.route("**/stock-konan-air-u/"+file+"*",r=>r.abort());await bad.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);const result=await bad.evaluate(async()=>{const E=await import("./original-arcade-second-stage.mjs"),p=await E.loadOriginalArcadeSecondFighter({id:"konan",seat:2,training:true});const x=[!!p.konanAirU,!!p.konanAirJ,!!p.firstJ];p.dispose();return x;});assert.deepEqual(result,[false,true,true]);await bad.close();}
 console.log(JSON.stringify({missingAirUPack:3,ordinaryPreserved:true}));
}finally{await browser.close();}
