// Source-clock audit. Native mode-40 entry and HP etc. belong to the consumer.
import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(url.hostname));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});await page.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());
 await page.goto(new URL("core/stock-byakuya-air.mjs",url).href);
 const rows=await page.evaluate(async()=>{
  const A=await import("./stock-byakuya-air.mjs"),O=await import("./original-stock-byakuya.mjs"),J=await import("./jump-preview-state.mjs"),
   {createStockWalk}=await import("./stock-walk.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),p=await O.loadOriginalByakuyaAir(),ground=await O.loadOriginalByakuyaGroundU(),
   G=await import("./stock-byakuya-ground-u.mjs"),results=[];
  const check=(x,n)=>{if(!x)throw Error(n);};
  // Exercise the same role adapters as practice, with an authenticated
  // jump and a signed victim. Check the gap independently of hitstop.
  const {ground:role}=await import("./stock-training-byakuya.mjs"),
   {applyLocalStockHurt}=await import("./local-duel-actors.mjs"),
   {readStockFirstJHitVO}=await import("./stock-first-j.mjs");
  const e={movement:await O.loadOriginalByakuyaMotion(),reactions:await O.loadOriginalByakuyaReactions(),byakuyaAir:p};
  let move=J.createJumpPreviewState(createStockWalk("byakuya",{x:500,y:570,facing:-1}));
  for(let t=1;t<=34;t++)move=J.stepJumpPreview(move,{jump:t===1},{world:t,animation:t%2===0});
  const actor={...move.actor,slot:"p2",actorSymbol:640,alive:true,hp:1000,active:"move",move,cachedBodyFrame:56};
  const ichigo={slot:"p1",id:"ichigo",active:"attack",alive:true,actionLabel:"砍1",frame:131,cachedBodyFrame:131,x:470,y:475,facing:1};
  const body=b=>e.movement.bodyArea(b.frame,b.x,b.y,b.facing);
  const sample=(a=ichigo,b=actor,mode=40)=>role.contact(e,a,b,mode,body);
  const mark=sample();check(mark?.rect.width>0&&mark.hitVO===readStockFirstJHitVO("ichigo"),"warm counter");
  check(!sample({...ichigo,x:250})&&!sample({...ichigo,cachedBodyFrame:130})&&!sample(ichigo,actor,22),"range, warm and mode");
  for(const bad of [{hitGap:1},{cachedBodyFrame:null},{actorSymbol:1054},{canBeHit:false},{isAllowBeHit:false},{inAir:false}])
   check(!sample(ichigo,{...actor,...bad}),"invalid victim "+JSON.stringify(bad));
  const hit={kind:"hit",attacker:"p1",target:"p2",hpAfter:960,hitVO:mark.hitVO,hurtVelocity:{x:3,y:-3}};
  const src=role.airHurtState(e,actor,hit);
  check(src&&!role.airHurtState(e,actor,{...hit,hitVO:{...hit.hitVO}}),"HitVO identity");
  let victim={...applyLocalStockHurt(actor,hit),...src,active:"candidate-hurt",frame:878};
  const ctx={mode:40,stage,worldRan:true,animation:true};
  check(!role.stepVictim(e,{...victim,byakuyaAirHurt:{...victim.byakuyaAirHurt}},ctx),"copied receipt");
  check(role.stepVictim(e,victim,{...ctx,worldRan:false})===victim,"hitstop");
  for(let n=1;n<=26;n++){
   victim=role.stepVictim(e,victim,{...ctx,tick:34+n,animation:n%2===0});
   const age=Math.floor(n/2);
   if(n<26)check(victim.frame===878+Math.min(7,age)&&victim.hitGap===Math.max(0,4-age)&&
    victim.canBeHit===(age>=4)&&victim.isAllowBeHit===(age>=4),"original hurt callback "+n);
  }
  check(victim.frame===61&&victim.move.jumpState.jumpTimes===1&&victim.move.jumpState.airHitTimes===1&&
   !victim.isAllowBeHit&&!role.prepareHurtResume(e,victim,{animation:false})&&role.prepareHurtResume(e,victim,ctx).isAllowBeHit,"hurtResume");
  e.movement.dispose();e.reactions.dispose();
  for(const face of [-1,1])for(const phase of [0,1])for(const route of ["jump-j","jump-u","j-u","wu-j","wu-u"]){
   let t=0,base=J.createJumpPreviewState(createStockWalk("byakuya",{x:520,y:570,facing:face}));
   const cfg=t=>({world:t,tick:t,worldRan:true,stage,groundUPack:ground,animation:t%2===phase,targetX:520+face*300});
   const actor=move=>({...move.actor,actorSymbol:640,slot:"p2",alive:true,move,active:"move"});
   let a=actor(base),input=route.endsWith("-u")&&route!=="j-u"?{skill:true}:{attack:true};
   check(!A.enterByakuyaAir(p,a,input,cfg(t)),"standing");
   if(route.startsWith("wu")){
    let s=G.enterByakuyaGroundU(ground,{...a,grounded:true,actionState:0,frame:1,vecY:0},{skill:true,up:true});
    check(s,"native ground upper skill entry");while(s.frame<402&&t<160){s=G.stepByakuyaGroundU(ground,s,cfg(++t));if(s.frame===401)check(!A.enterByakuyaAir(p,{...a,...s,active:"byakuya-ground-u",byakuyaGroundU:s},input,cfg(t)),"early upper branch");}
    a={...a,...s,id:"byakuya",active:"byakuya-ground-u",byakuyaGroundU:s};check(s.frame===402&&s.actionState===40,"WU F402");
    check(!A.enterByakuyaAir(p,{...a,byakuyaGroundU:{...s}},input,cfg(t)),"not a forged source");
   }else{
    while(++t<100){base=J.stepJumpPreview(base,{jump:t===2},cfg(t));if(base.jumpState?.phase==="midair"&&base.actor.frame===56)break;}
    a=actor(base);check(t<100&&base.jumpState.airHitTimes===1,"original midair strike allowance "+JSON.stringify([route,face,phase,t,base.actor.frame,base.jumpState?.airHitTimes]));
    check(!A.enterByakuyaAir(p,{...a,move:{...base}},input,cfg(t)),"cloned jump");
   }
   check(!A.enterByakuyaAir({...p},a,input,cfg(t))&&!A.enterByakuyaAir(p,a,input,{...cfg(t),actionEnabled:false}),"owned/disabled");
   let s=A.enterByakuyaAir(p,a,input,cfg(++t)),list=[],cues=[],casts=[],hits=[],trail=[],grant=new Set(),poses=new Set(),chain=false,guard=0;
   const observe=()=>{
    if(s.soundFrame)cues.push(s.soundFrame);
    poses.add(s.phase);if(s.phase==="air-j"&&s.skillGrant)grant.add(s.frame);
    if(s.frame===90&&s.fireFrame)check(s.vecX===-4*face&&s.vecY===-4&&s.dampingX===.2&&s.dampingY===.2,"authored recoil and damp");
    check(s.jumpTimes===0&&s.airHitTimes===0&&s.isApplyG===(s.phase==="air-j"),"source cast gravity and quotas at "+s.frame);
    if(s.fireFrame){
     const upper=s.fireFrame===110,owner={...a,x:s.x,y:s.y,facing:face,frame:s.frame},target={id:"ichigo",slot:"p1",alive:true,x:s.x+370*face,y:s.y+(upper?-80:320)};
     const q=A.fireByakuyaAirAttacker(p,s,owner,target);check(q&&q.x===s.x+face*(upper?150:100)&&q.y===target.y+(upper?0:200),"target ranges");
     check(!A.fireByakuyaAirAttacker(p,s,owner,target),"one detach");
     check(q.scaleY===(upper?116084/65536:1)&&q.frame===1,"retained display scale, independent position");
     casts.push([s.frame,q.symbol]);list.push(q);
    }
    const next=[];
    for(const old of list){
     check(A.stepByakuyaAirAttacker(p,old,{...cfg(t),worldRan:false})===old,"child paused");const q=A.stepByakuyaAirAttacker(p,old,cfg(t));
     if(!q){trail.push([old.symbol,old.frame]);continue;}next.push(q);if(!cfg(t).animation)continue;
     const r=p.childArea(q.symbol,q.frame,q.x,q.y,face),b={slot:"p1",alive:true,frame:1,cachedBodyFrame:1},target={x:q.x-1000,y:q.y-1000,width:2000,height:2000};
     const hit=A.sampleByakuyaAirAttacker(p,q,b,target,cfg(t));
     if(r){check(hit&&!A.sampleByakuyaAirAttacker(p,q,b,{...r,x:r.x+r.width},cfg(t))&&!A.sampleByakuyaAirAttacker(p,q,{...b,cachedBodyFrame:null},r,cfg(t)),"strict contact and cold/equal edge");hits.push([q.symbol,q.frame,hit.hitVO.id,hit.hitVO.power,hit.hitVO.hitType,+hit.ownerQiGain.toFixed(1)]);}else check(!hit,"no fabricated contact");
    }
    list=next;
   };
   while(s.phase!=="return"&&guard++<150){
    check(A.stepByakuyaAir(p,s,{}, {...cfg(t),worldRan:false})===s&&!A.stepByakuyaAir(p,{...s},{},cfg(t)),"freeze/clone");observe();
    const k=route==="j-u"&&s.frame>=95&&!chain?{skill:true}:{};
    if(k.skill&&s.skillGrant)chain=true;
    s=A.stepByakuyaAir(p,s,k,cfg(++t));
   }
   check(s.phase==="return"&&s.move.actor.frame===61&&s.move.jumpState.airHitTimes===0,"original return through fall");
   let m=s.move;while(++t<520&&m.actor.pose!=="idle"){const c=cfg(t);m=J.stepJumpPreview(m,{},c);list=list.flatMap(q=>{const z=A.stepByakuyaAirAttacker(p,q,c);if(z)return [z];trail.push([q.symbol,q.frame]);return [];});}check(m.actor.frame===1&&m.actor.y===570,"native landing after recovery");
   results.push({face,phase,route,cues,casts,hits,trail,poses:[...poses],grant:[...grant],exit:s.fromFrame});
  }return results;
 });
 assert.equal(rows.length,20);
 for(const r of rows){
  const combo=r.route==="j-u",u=r.route.endsWith("-u"),j=!u||combo;assert.deepEqual(r.cues,[...(j?[88]:[]),...(u?[110]:[])]);
  assert.deepEqual(r.casts,[...(j?[[90,63]]:[]),...(u?[[110,104]]:[])]);assert.equal(r.exit,u?130:100);
  assert.deepEqual(r.hits,[...(j?[4,5].map(n=>[63,n,"tk",30,1,3.9]):[]),...(u?[9,10].map(n=>[104,n,"tz",70,6,9.1]):[])]);
  assert.deepEqual(r.trail,[...(j?[[63,10]]:[]),...(u?[[104,13]]:[])]);if(r.route==="jump-j")assert.deepEqual(r.grant,[96,97,98,99]);
 }
 console.log(JSON.stringify({runs:rows.length,routes:[...new Set(rows.map(r=>r.route))],cues:[88,110],detach:[90,110],window:[[63,4,5],[104,9,10]]}));
}finally{await browser.close();}
