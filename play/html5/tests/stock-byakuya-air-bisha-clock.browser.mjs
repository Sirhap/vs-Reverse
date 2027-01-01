// Signed source-clock receipts in both directions/animation phases. Damage,
// cut-in scene rendering, shared world slowdown and actual input belong to the host.
import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"}),external=[];
 await page.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():(external.push(r.request().url()),r.abort()));
 await page.goto(new URL("core/stock-byakuya-air-bisha.mjs",url).href);
 const result=await page.evaluate(async()=>{
  const B=await import("./stock-byakuya-air-bisha.mjs"),O=await import("./original-stock-byakuya.mjs"),
   J=await import("./jump-preview-state.mjs"),A=await import("./stock-byakuya-air.mjs"),
   {createStockWalk}=await import("./stock-walk.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const pack=await O.loadOriginalByakuyaAirBisha(),air=await O.loadOriginalByakuyaAir(),check=(v,m)=>{if(!v)throw Error(m);},rows=[];
  const eq=(a,b,msg)=>check(JSON.stringify(a)===JSON.stringify(b),msg+":"+JSON.stringify(a));
  const c={mode:40,stage,worldRan:true,actionEnabled:true,animation:false,tick:0};
  const makeMove=(dir,phase,low)=>{
   let m=J.createJumpPreviewState(createStockWalk("byakuya",{x:500,y:570,facing:dir}));
   for(let t=1;t<120;t++){
    m=J.stepJumpPreview(m,{jump:t===1},{world:t,animation:t%2===phase});
    if(J.hasStockAirStrikeGrant(m,"byakuya")&&m.actor.frame===56&&(!low||m.actor.y>=530&&m.actor.vecY>=0))return m;
   }throw Error("no signed air grant");
  };
  for(const dir of [-1,1])for(const phase of [0,1])for(const low of [false,true]){
   const move=makeMove(dir,phase,low),a={...move.actor,slot:"p2",id:"byakuya",actorSymbol:640,alive:true,active:"move",move,grounded:false,qi:low?100:300};
   const context={...c,animation:phase===1},input={super:true};
   const enter=(object=pack,actor=a,keys=input,ct=context)=>B.enterByakuyaAirBisha(object,actor,keys,ct);
   for(const bad of [{qi:99.9},{qi:NaN},{qi:301},{actorSymbol:1054},{slot:"p1"},{id:"byakuya_wanjie"},{alive:false},{inAir:false},{grounded:true},{frame:55},{move:{...move}},{active:"byakuya-air"}])
    check(!enter(pack,{...a,...bad}),"bad admission "+JSON.stringify(bad));
   check(!enter({...pack})&&!enter(air)&&!enter(pack,a,{super:true,attack:true})&&!enter(pack,a,{super:true,skill:true})&&
    !enter(pack,a,{},context)&&!enter(pack,a,input,{...context,mode:22})&&!enter(pack,a,input,{...context,actionEnabled:false})&&
    !enter(pack,a,input,{...context,worldRan:false})&&!enter(pack,a,input,{...context,paused:true}),"pack/input/world refusal");
   // A controller-issued return from an actual ordinary air U still has 0 air strikes.
   let spend=A.enterByakuyaAir(air,a,{skill:true},context);check(!!spend,"original U");
   for(let i=0;i<70&&spend.phase!=="return";i++)spend=A.stepByakuyaAir(air,spend,{}, {...c,animation:true,tick:i+1});
   const spent=spend.move;check(spent&&!enter(pack,{...a,...spent.actor,move:spent,grounded:!spent.actor.inAir}),"spent air-hit budget must refuse");
   let s=enter(),q=null;check(B.isByakuyaAirBisha(pack,s)&&s.qi===a.qi-100&&s.airHitTimes===0&&s.jumpTimes===move.jumpState.jumpTimes,"air I budget");
   check(!B.isByakuyaAirBisha(pack,{...s})&&!B.stepByakuyaAirBisha(pack,{...s},c),"cloned cast");
   const ev=[...s.events],frames=new Set([s.frame]),warm=new Set(s.bodyWarm?[s.frame]:[]),sample=[],children=[],freeze=[],casterY=s.casterOnly?s.y:null;
   let y=casterY,bodyFrameAtReturn,childBorn=0,slowLeft=0,slowWall=0,slowAnimation=0;
   for(let t=1;t<=240;t++){
    const prev=s,slow=slowLeft>0,animation=slow?(++slowWall%3===0):t%2===phase,ctx={...c,tick:t,animation,worldRan:!s.casterOnly,speedPlus:slow?1/3:.5};
    if(slow){slowLeft--;if(animation)slowAnimation++;}
    if(s.casterOnly){
     if(y===null)y=s.y;
     check(s.y===y&&B.stepByakuyaAirBisha(pack,s,{...ctx,paused:true})===s,"cinematic freeze + manual pause");
    }else check(B.stepByakuyaAirBisha(pack,s,{...ctx,worldRan:false})===s,"non-cinematic freeze");
    s=B.stepByakuyaAirBisha(pack,s,ctx);
    if(s===prev)continue;
    ev.push(...s.events);if(s.events.some(e=>e.type==="slow"))slowLeft=30;
    if(s.phase==="return"){
      bodyFrameAtReturn=s.move.actor.frame;
      check(s.fromFrame===564&&s.qi===a.qi-100&&s.move.jumpState.airHitTimes===0&&s.move.jumpState.jumpTimes===move.jumpState.jumpTimes,"original fall resume");
      break;
    }
    frames.add(s.frame);if(s.bodyWarm)warm.add(s.frame);
    if(s.frame>=520)check(!s.casterOnly&&!s.isApplyG,"end cinematic and disable G");
    if(s.frame>=561)check(s.actionState===40,"endAct F561");
    const b={id:"ichigo",slot:"p1",alive:true,x:300+t/3,y:570-t/10,frame:1,cachedBodyFrame:1};
    if(s.fireFrame===521){
      const actor={...a,frame:s.frame,x:s.x,y:s.y};
      check(!B.fireByakuyaAirBisha(pack,{...s},actor,b),"cloned birth");
      check(!B.fireByakuyaAirBisha(pack,s,{...actor,actorSymbol:1054},b),"wrong form birth");
      q=B.fireByakuyaAirBisha(pack,s,actor,b);childBorn++;
      check(q&&B.isByakuyaAirBishaChild(pack,q)&&!B.fireByakuyaAirBisha(pack,s,actor,b),"exact single birth");
      check(q.frame===1&&q.facing===dir&&Math.abs(q.x-(actor.x-1.5))<1e-7&&Math.abs(q.y-(actor.y-27.4))<1e-7,"init native offset");
    }
    if(q){
      const old=q;check(B.stepByakuyaAirBishaChild(pack,q,b,{...ctx,worldRan:false})===q&&B.stepByakuyaAirBishaChild(pack,q,b,{...ctx,paused:true})===q,"child freeze");
      check(!B.stepByakuyaAirBishaChild(pack,{...q},b,ctx),"cloned child");
      q=B.stepByakuyaAirBishaChild(pack,q,b,ctx);if(!q){freeze.push(old.frame);continue;}
      children.push(q.frame);check(q.x===b.x&&q.y===b.y,"follow current opponent every world");
      const body={x:b.x-10,y:b.y-30,width:20,height:30},hit=B.sampleByakuyaAirBishaChild(pack,q,b,body,ctx);
      for(const bad of [{cachedBodyFrame:2},{canBeHit:false},{isAllowBeHit:false},{hitGap:1}])
       check(!B.sampleByakuyaAirBishaChild(pack,q,{...b,...bad},body,ctx),"cold victim");
      check(!B.sampleByakuyaAirBishaChild(pack,q,b,{...body,x:body.x+1000},ctx)&&
       !B.sampleByakuyaAirBishaChild(pack,{...q},b,body,ctx)&&!B.sampleByakuyaAirBishaChild(pack,q,b,body,{...ctx,animation:false}),"geometry/clone/animation refusal");
      const mark=pack.childArea(416,q.frame,q.x,q.y,q.facing);
      if(mark){const edge={x:mark.x+mark.width,y:mark.y,width:10,height:10};check(!B.sampleByakuyaAirBishaChild(pack,q,b,edge,ctx),"edge only");}
      if(hit)sample.push([q.frame,hit.hitVO.id,hit.hitVO.power,hit.hitVO.hitType,hit.hitVO.hitx,hit.hitVO.hity,hit.hitVO.hurtTime,hit.hitVO.hurtType,hit.hitVO.isBisha,hit.ownerQiGain]);
    }
   }
   check(bodyFrameAtReturn===61,"F564 fall");
   const seen=[...frames];check(seen.length===85-Number(phase===1)&&seen.at(-1)===563,"all authored roots");
   eq([...warm],[...(phase===0?[479]:[]),...Array.from({length:37},(_,i)=>527+i)],"original body windows");
   eq(ev.map(e=>[e.type,e.frame]),[["request",479],["sound",480],["bisha-start",480],["sound",510],["bisha-end",520],["slow",520],["sound",521],["fire",521],["shine",522],["end-act",561],["return",564]],"source event clock");
   eq(ev.find(e=>e.type==="slow"),{type:"slow",frame:520,factor:1.5,durationMs:500,frames:30},"source slow window");
   check(slowWall===30&&slowAnimation===10,"source 20fps/500ms cadence");
   check(childBorn===1&&children.includes(2)&&children.includes(38)&&!children.includes(39)&&freeze[0]===38,"live child end");
   eq(sample.map(row=>row[0]),Array.from({length:27},(_,i)=>i+7),"detached sample window");
   for(const row of sample){const first=row[0]<=29;eq(row.slice(1,-1),first?["bs",30,1,0,0,500,0,true]:["bs1",80,6,10,0,0,1,true],"raw hit VO");check(Math.abs(row.at(-1)-(first?3.9:10.4))<1e-8,"source Qi gain");}
   rows.push({dir,phase,low,qi:a.qi-100,jumps:move.jumpState.jumpTimes,frames:seen.length,body:[...warm].length,children:[...new Set(children)].length,hit:sample.length,slow:[slowWall,slowAnimation],fall:bodyFrameAtReturn});
  }
  const segment=pack.soundSegment(521);check(segment.offset===153/44100&&Math.abs(segment.duration-(27703/22050-153/44100))<1e-10,"source sound offset");
  pack.dispose();air.dispose();check(!B.enterByakuyaAirBisha(pack,{}, {super:true},c),"retired pack");
  return {rows,offset:segment.offset};
 });
 assert.equal(result.rows.length,8);assert.deepEqual(external,[]);
 console.log(JSON.stringify(result));
}finally{await browser.close();}
