import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 await p.evaluate(async()=>{
 const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),K=await import("./local-duel-input.mjs"),S=await import("./xianshi-stage.mjs"),J=await import("./stock-first-j.mjs"),I=await import("./stock-second-j.mjs"),G=await import("./stock-ground-dash.mjs");
 const e=await R.loadOriginalArcadeSecondFighter({id:"chad",seat:2,training:true}),hooks=H.createTrainingCandidateHooks(e),input=K.bindLocalDuelInput(window,{p2Skill:true,dashSeat:"p2"});let w,rows;
 window.reset=(d,gap=420,energy=100,over=false)=>{rows=[];w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"chad",{...pos,x:500+(pos.slot==="p1"?gap*d:0),facing:pos.slot==="p1"?-d:d}),hp:1000,hpMax:1000,energy,energyCooldown:320,energyOverLoad:over,qi:0,fzqi:100})});};
 window.run=(n,f)=>{for(let i=0;i<n;i++){w=D.stepLocalDuel(w,input.sample(),hooks);const a=w.p2,c=w.p1,m=J.readStockFirstJFrame("ichigo",c.frame)?.attack,bb=a.active==="dash"&&e.dash.body(a),overlap=m&&bb&&I.stockSecondJIntersection(I.stockSecondJWorldRect(m,c),{left:bb.x,right:bb.x+bb.width,top:bb.y,bottom:bb.y+bb.height}),r=a.chadDash,v={f:a.frame,active:a.active,x:a.x,vx:a.vecX,d:a.dampingX,energy:a.energy,over:a.energyOverLoad,cross:a.isCross,allow:a.isAllowBeHit,p:a.facing,g:a.grounded,px:c.x,raw:!!overlap,contacts:w.contacts.map(h=>[h.attacker,h.kind,h.hpAfter,h.sourceFrame]),owned:G.isChadDashReceipt(r),phase:r?.phase,events:r?.events.map(e=>e.type)};
 rows.push(v);if(a.frame===f)break;}return rows;};
 });
 const run=(n,f)=>p.evaluate(([n,f])=>window.run(n,f),[n,f]),reset=(...a)=>p.evaluate(a=>window.reset(...a),a),dash="Numpad3";
 const outcomes=[];for(const d of [1,-1])for(const f of [230,231,235,236]){
  await reset(d);await p.keyboard.down("Numpad1");assert.equal((await run(180,225)).at(-1).f,225);await p.keyboard.up("Numpad1");let before=(await run(60,f)).at(-1);assert.equal(before.f,f);
  await p.keyboard.down(dash);const st=(await run(1)).at(-1);await p.keyboard.up(dash);const ok=f===231||f===235;assert.equal(st.active==="dash",ok);outcomes.push([d,f,st.active]);
  if(ok){assert(st.owned&&[32,33].includes(st.f));assert.equal(st.energy,80);assert.equal(st.x,before.x+before.vx*.5);const hist=await run(60,1),go=hist.findLast(v=>v.events?.includes("dash-launch"));assert(go);const stop=hist.find(v=>v.f===44&&v.active==="dash");assert(go.cross&&!go.allow&&go.vx===18*d);assert(!stop.cross&&stop.allow&&stop.vx===18*d&&stop.d===9);const end=hist.at(-1);assert(end.owned&&end.phase==="idle");assert(Math.abs(end.x-st.x-211.5*d)<1e-7,JSON.stringify([d,f,st,end]));}
 }
 for(const d of [1,-1]){
  for(const [e,over,ok] of [[20,false,true],[19.999,false,true],[19.999,true,false]]){
   await reset(d,90,e,over);await p.keyboard.down(dash);const st=(await run(1)).at(-1);await p.keyboard.up(dash);assert.equal(st.active==="dash",ok);if(!ok)continue;assert.equal(st.energy,0);assert.equal(st.over,e<20);const hist=await run(46,1);assert(hist.some(q=>q.cross&&(q.x-q.px)*d>0));assert(hist.filter(q=>q.cross).every(q=>q.px===500+90*d));
  }
  await reset(d);const side=d===1?"ArrowRight":"ArrowLeft";await p.keyboard.down(side);await run(10,10);const before=(await run(2)).at(-1);await p.keyboard.down(dash);const first=(await run(1)).at(-1);await p.keyboard.up(dash);await p.keyboard.up(side);assert.equal(before.vx,d*6);assert.equal(first.x,before.x+3*d);assert.equal(first.active,"dash");
  await reset(d);await p.keyboard.down("ArrowDown");await p.keyboard.down(dash);const down=await run(8);await p.keyboard.up(dash);await p.keyboard.up("ArrowDown");assert(!down.some(r=>r.owned));
  await reset(d);await p.evaluate(()=>window.dispatchEvent(new KeyboardEvent("keydown",{code:"Numpad3",key:"3",bubbles:true})));assert(!(await run(8)).some(q=>q.owned));
  // renderFloorAction tries registered dash before jump.
  await reset(d);await p.keyboard.down("Numpad2");await p.keyboard.down(dash);assert.equal((await run(1)).at(-1).active,"dash");await p.keyboard.up(dash);await p.keyboard.up("Numpad2");
  // Trusted key samples against actual signed BDMN, not synthetic contacts.
  let early=null,late=null;for(const [gap,when] of [[110,35],[150,38],[185,40],[195,41],[210,42],[220,43],[240,44]]){
   await reset(d,gap);await p.keyboard.down(dash);await run(30,when);await p.keyboard.up(dash);await p.keyboard.down("KeyJ");const r=await run(35);await p.keyboard.up("KeyJ");
   const warm=r.find(q=>q.raw&&q.cross&&!q.allow&&!q.contacts.length);
   if(warm&&!early)early=[gap,when,warm.f];const hit=r.find(q=>q.phase==="hurt"&&q.contacts.some(h=>h[0]==="p1"&&h[2]===960));if(hit&&!late)late=[gap,when,hit.contacts];
  }console.log("collision",JSON.stringify({d,early,late}));assert(early&&late);
 }
 console.log(JSON.stringify({windows:outcomes,travel:211.5,spend:20,crossAndBrake:true}));
}finally{await b.close();}
