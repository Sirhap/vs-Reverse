import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",process.env.BVN_PREVIEW_URL).href);
 const proof=await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs"),J=await import("./stock-kenshin-first-j.mjs"),G=await import("./stock-kenshin-defense.mjs");
  const e=await R.loadOriginalArcadeSecondFighter({id:"kenshin",seat:2,training:true}),h=H.createTrainingCandidateHooks(e);
  const mk=(id,slot,x,facing,qi=0)=>({...A.createLocalStockActor(id,{slot,x,y:570,facing}),qi,energy:100,energyMax:100,fzqi:100});
  const c=(outer,tick=outer)=>({mode:40,stage:S.XIANSHI_STAGE,animation:outer%2===0,actionEnabled:true,tick,outerTick:outer,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}}),DJ={down:true,attack:true};
  const summarize=z=>({id:z.id,frame:z.sourceFrame,kind:z.kind,damage:z.hpBefore-z.hpAfter,energy:z.energyAfter??null,hitType:z.hitType,velocity:z.hurtVelocity,ownGuard:z.kenshinOwnGuard===true});
  const traces=[],paths=[],own=[],pack=e.kenshinDownJ;
  for(const d of [-1,1])for(const gap of [20,40,65,90,150,300,550])for(const guard of [false,true]){
   let p1=mk("ichigo","p1",500+gap*d,-d),p2=mk("kenshin","p2",500,d),freeze=0,tick=0;
   const rows=[],hits=[];
   for(let outer=1;outer<240;outer++){
    if(freeze>1){freeze--;continue;}tick++;
    const w=c(outer,tick);p1=h.stepActor(p1,p2,{down:guard},w);p2=h.stepActor(p2,p1,tick===1?DJ:{},w);
    ({p1,p2}=h.pushBodies(p1,p2,w));const pair=h.resolveContacts(p1,p2,w);({p1,p2}=pair);freeze=pair.freeze;
    for(const z of pair.contacts)hits.push(summarize(z));
    rows.push([p2.frame,p2.x,p2.qi,p2.energy,p2.candidateJ?.qiDelta??0,p2.candidateJ?.earlyFrom??null,p2.candidateJ?.checkArmed??false,p2.vecX]);if(tick>10&&p2.frame===1&&!p2.candidateJ&&p1.active!=="hurt")break;
   }
   traces.push({d,gap,guard,hits,end:[p2.frame,p2.qi,p2.energy,p1.hp,p1.energy],gains:rows.filter(r=>r[4]),early:rows.filter(r=>r[0]===234).at(0),frames:[...new Set(rows.map(r=>r[0]))]});
  }
  for(const d of [-1,1]){
   let p1=mk("ichigo","p1",500+350*d,-d),p2=mk("kenshin","p2",500,d);
   const dir=d===1?{right:true}:{left:true};p2=h.stepActor(p2,p1,dir,c(1));const walked={frame:p2.frame,pose:p2.pose,vecX:p2.vecX};
   p2=h.stepActor(p2,p1,DJ,c(2));const walkDown={frame:p2.frame,active:p2.active,grant:G.hasKenshinDefenseGrant(e,p2)};
   p2=h.stepActor(p2,p1,DJ,c(3));const walkThenDown={frame:p2.frame,active:p2.active,grant:G.hasKenshinDefenseGrant(e,p2)};
   p2=mk("kenshin","p2",500,d);for(let n=1;n<12;n++)p2=h.stepActor(p2,p1,{down:true},c(n));
   const held={frame:p2.frame,active:p2.active,guard:p2.defenseActive,grant:G.hasKenshinDefenseGrant(e,p2)};
   const fake={...p2,kenshinDefenseGrant:Object.freeze({frame:p2.frame})};
   const deny=J.enterKenshinFirstJ(fake,DJ,{alive:true,grounded:true,mode:40,roleEntry:e,actorSnapshot:fake})===null;
   p2=h.stepActor(p2,p1,DJ,c(12));const heldDown={frame:p2.frame,active:p2.active,guard:p2.defenseActive};
   p2=mk("kenshin","p2",500,d);for(let n=1;n<12;n++)p2=h.stepActor(p2,p1,{down:true},c(n));
   let recoveryTick=12;while(p2.frame!==837&&recoveryTick<40){p2=h.stepActor(p2,p1,{},c(recoveryTick));recoveryTick++;}
   const recover={frame:p2.frame,grant:G.hasKenshinDefenseGrant(e,p2)};p2=h.stepActor(p2,p1,DJ,c(recoveryTick));
   const recoveryDown={frame:p2.frame,active:p2.active};paths.push({d,walked,walkDown,walkThenDown,held,heldDown,recover,recoveryDown,deny});
   p1=mk("ichigo","p1",500+28*d,-d);p2=mk("kenshin","p2",500,d);
   let freeze=0,tick=0,hitTick=null,issued=false,after=null,rows=[],hits=[];
   for(let outer=1;outer<280;outer++){
    if(freeze>1){freeze--;continue;}tick++;
    const w=c(outer,tick);p1=h.stepActor(p1,p2,{attack:tick===14},w);
    const during=hitTick!==null&&tick===hitTick+1,ready=hitTick!==null&&!issued&&tick>hitTick+1&&G.hasKenshinDefenseGrant(e,p2);
    if(ready)issued=true;
    p2=h.stepActor(p2,p1,during||ready?DJ:{down:true},w);
    if(during)after=[p2.frame,p2.active,p2.defenseHiting];
    ({p1,p2}=h.pushBodies(p1,p2,w));const pair=h.resolveContacts(p1,p2,w);({p1,p2}=pair);freeze=pair.freeze;
    for(const z of pair.contacts){hits.push(summarize(z));if(z.kenshinOwnGuard)hitTick=tick;}
    rows.push([p2.frame,p2.active,p2.energy,p2.defenseHold??0,p2.defenseHiting]);
    if(issued&&p2.frame===1&&p2.active==="move")break;
   }
   own.push({d,hits,after,issued,end:[p2.hp,p2.energy,p2.frame],entry:rows.find(r=>r[0]===221||r[0]===222)});
  }
  const seed={id:"kenshin",actorSymbol:618,x:500,y:570,facing:1,vecX:0,vecY:0,frame:1,pose:"idle"},opt={alive:true,grounded:true,roleEntry:e,mode:40};
  const valid=J.enterKenshinFirstJ(seed,DJ,opt),deny=[J.enterKenshinFirstJ({...seed,pose:"walk",frame:10,vecX:12},DJ,{...opt,fromWalk:true}),J.enterKenshinFirstJ({...seed,actorSymbol:1411},DJ,opt),J.enterKenshinFirstJ(seed,DJ,{...opt,grounded:false}),J.enterKenshinFirstJ(seed,DJ,{...opt,mode:20}),J.enterKenshinFirstJ(seed,DJ,{...opt,roleEntry:{kenshinDownJ:{...pack}}})].every(q=>q===null);
  const step=(s,input={},animation=true,targetBody=null)=>J.stepKenshinFirstJ(s,{animation,input,chainPack:e.kenshinChain,downPack:pack,targetBody});
  let s=valid;while(s.frame!==223)s=step(s);const gate=s,mark=pack.checkerArea(s.frame,s.x,s.y,s.facing);
  const early=step(gate,{},false,{x:mark.x+10,y:mark.y+1,width:12,height:10});let damage=early;while(damage.frame!==235)damage=step(damage);
  let cancel=damage;while(cancel.frame!==245)cancel=step(cancel);const follow=step(cancel,{attack:true},false).frame;
  const signed=[valid.frame,early.frame,early.earlyFrom,J.readKenshinFirstJHitVO(pack,gate),J.readKenshinFirstJHitVO(pack,early),J.readKenshinFirstJHitVO(pack,damage).power,follow];
  const forged=J.readKenshinFirstJHitVO(pack,{...damage}),priority=J.enterKenshinFirstJ(seed,{...DJ,skill:true},opt)?.frame,upperPriority=J.enterKenshinFirstJ(seed,{...DJ,up:true},opt)?.frame;e.dispose();return {traces,paths,own,signed,deny,forged,priority,upperPriority};
 });
 console.log(JSON.stringify(proof));
 assert(proof.deny&&proof.forged===null);assert.equal(proof.priority,221);assert.equal(proof.upperPriority,274);assert.deepEqual(proof.signed,[221,234,223,null,null,50,194]);
 for(const d of [-1,1]){
  const own=proof.traces.filter(t=>t.d===d),get=(gap,guard)=>own.find(t=>t.gap===gap&&t.guard===guard);
  assert(own.some(t=>!t.guard&&t.early?.[5]&&t.hits.some(h=>h.id==="kj1"&&h.damage===50)));
  for(const t of own){assert.equal(t.end[0],1);assert.equal(t.end[2],100);assert.equal(t.gains.length,1);assert.equal(t.gains[0][4],10);assert(t.hits.every(h=>h.frame>=235&&h.frame<=244));}
  for(const gap of [20,40,65]){assert.equal(get(gap,false).early[5],223);assert.deepEqual(get(gap,false).hits.map(x=>[x.frame,x.damage]),[[235,50]]);}
  assert.deepEqual(get(90,false).hits.map(x=>x.frame),[235,239,243]);assert.equal(get(150,false).early[5],226);
  assert.equal(get(300,false).early[5],null);assert.deepEqual(get(300,false).hits.map(x=>x.frame),[237,241]);
  assert.deepEqual(get(550,false).hits,[]);assert.equal(get(550,false).end[1],10);assert(get(550,false).frames.includes(233)&&get(550,false).frames.includes(234));
  const path=proof.paths.find(x=>x.d===d);assert(path.walked.pose==="walk"&&path.walkDown.active==="kenshin-guard"&&path.walkDown.grant&&path.walkThenDown.active==="candidate-j"&&path.held.guard&&path.held.grant&&path.heldDown.active==="candidate-j"&&path.recover.frame===837&&path.recover.grant&&path.recoveryDown.active==="candidate-j"&&path.deny);
  const def=proof.own.find(x=>x.d===d);assert(def.hits.some(h=>h.ownGuard&&h.kind==="block"&&h.damage===2));assert(def.after[1]==="kenshin-guard"&&def.after[2]&&def.issued&&def.entry);assert(def.hits.filter(h=>h.id==="kj1").every(h=>h.frame>=235&&h.frame<=244));
 }
}finally{await b.close();}
