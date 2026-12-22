// Boundary integration fixture: a real resource pack, real move clock and a fresh
// per-round fighter identity. These isolated HP boundary samples are not default-play evidence.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
  const p=await b.newPage();await p.goto(new URL("offline-shell.txt",url).href);
  const samples=await p.evaluate(async root=>{
    const mod=name=>import(new URL("core/"+name+".mjs",root));
    const [{loadOriginalNarutoZhao3},{startCpuNarutoZhao3,stepCpuNarutoZhao3,ownsCpuNarutoZhao3},{makeNarutoZhao3ContactResolver},
      {createLocalStockActor,makeLocalStockStep},{createStockGuard,ICHIGO_GUARD_PROFILE,isZeroHpGuardSurvivor},{resolveLocalStockContacts},
      {stepNarutoZhao3Victim,releaseNarutoZhao3HurtResume},{resetMode22FighterLife},{sampleZhao3Counter,combineZhao3Contacts},{wrapNarutoZhao3Actor},{createLocalDuel}]=await Promise.all(
        ["original-naruto-zhao3","stock-cpu-naruto-zhao3","stock-naruto-zhao3-contact","local-duel-actors","stock-guard","local-duel-contact","stock-naruto-zhao3-victim","stock-fighter-life","stock-naruto-zhao3-counter","local-naruto-zhao3","local-duel-state"].map(mod));
    const raw=(id,slot,x,facing)=>createLocalStockActor(id,{slot,x,y:570,facing});
    const pack=await loadOriginalNarutoZhao3();
    const go=makeNarutoZhao3ContactResolver(pack,{ownsAction:ownsCpuNarutoZhao3,fatalReady:()=>true});
    const ctx={mode:22,allowOrdinaryGroundKo:true,animation:true,trackQi:true};
    const world=createLocalDuel({mode:22,createActor:createLocalStockActor});
    const step=wrapNarutoZhao3Actor(makeLocalStockStep({capabilities:{p1:["walk","jump","ground-j1"],p2:[]}}),pack,()=>{});
    const playCtx={...ctx,stage:world.stage,camera:world.camera,tick:1000,actionEnabled:true};
    const orig=raw("naruto","p2",490,-1),moves=new Map();
    let state=startCpuNarutoZhao3(orig,{zhao3:true},{mode:22,actionEnabled:true});
    for(let i=0;i<20;i++){
      moves.set(state.frame,{...orig,active:"zhao3",actionLabel:"招3",actionState:11,frame:state.frame,cachedBodyFrame:state.frame,zhao3State:state,zhao3Cell:pack.frame(state.frame)});
      state=stepCpuNarutoZhao3(state,{worldRan:true,animation:true});
    }
    let all=[];
    for(const rate of [.5,1,5])for(const [f,chip,extra,cost] of [[496,1.5,3,6],[504,3,6,12]]){
      const base=resetMode22FighterLife(raw("ichigo","p1",460,1),rate);
      const g={...base,...createStockGuard(base,{profile:ICHIGO_GUARD_PROFILE}),active:"guard",pose:"guard",actionState:20,
        actionLabel:"防御",frame:756,cachedBodyFrame:756,defenseActive:true,qi:42};
      const m=moves.get(f),at=(hp,energy,opts={})=>go({...g,hp,energy,...opts},m,ctx);
      for(const energy of [0,cost,100]){
        const f=at(chip,energy),c=f?.contacts[0];
        all.push(["chip",rate,chip,energy,c?.firstChip,c?.kind,f?.p1.alive,f?.p1.energy,f?.ko?.loserQiBefore,f?.p1.allowLoseHP]);
      }
      for(const hp of [chip+.001,chip+extra]){
        const r=at(hp,cost-.1),c=r?.contacts[0];
        if(!r)throw Error("Missing native extra-chip-zero at "+[rate,f,hp]);
        const fresh={...resetMode22FighterLife(raw("ichigo","p1",460,1),rate),hp:0,zeroHpGuardBreak:c};
        const bare={...g,hp:0},copy={...r.p1,zeroHpGuardBreak:{...c}};
        all.push(["zero",rate,c?.kind,r.p1.hp,r.p1.alive,r.p1.energy,!!r.ko,isZeroHpGuardSurvivor(r.p1),
          isZeroHpGuardSurvivor(fresh),isZeroHpGuardSurvivor(copy),!!go(bare,m,ctx),!!go(fresh,m,ctx)]);
        const held=step(r.p1,orig,{attack:true},playCtx);
        let a=r.p1;
        for(let cb=1;cb<=43;cb++){a=stepNarutoZhao3Victim(a,{animation:false});a=stepNarutoZhao3Victim(a,{animation:true});}
        a=releaseNarutoZhao3HurtResume(a,true);
        const accepted=step(a,orig,{attack:true},playCtx);
        all.push(["input",held.active,held.hp,held.alive,accepted.active,accepted.attackEvent,accepted.hp,accepted.alive]);
        const b={...m,x:a.x+30,y:a.y};
        const ko=go(a,b,ctx),ctr=go(a,b,{...ctx,allowOrdinaryGroundKo:false});
        const jab={...orig,x:a.x+23,y:a.y,hpMax:1000,frame:132,cachedBodyFrame:132,active:"attack",actionState:10,actionLabel:"砍1"};
        const normal=resolveLocalStockContacts(a,jab,ctx);
        all.push(["later",rate,a.active,a.alive,a.hp,a.canBeHit,isZeroHpGuardSurvivor(a),ko?.contacts[0].hpBefore,
          ko?.p1.alive,!!ko?.ko,!!ctr,!!normal.ko,normal.contacts[0]?.hpBefore,!!go({...a,allowLoseHP:false},b,ctx),
          !!go(a,b,{...ctx,timeoutHpLocked:true}),!!go(a,b,{...ctx,suppressContacts:true})]);
      }
      const attack={...base,frame:131,cachedBodyFrame:131,active:"attack",pose:"attack",actionState:10,actionLabel:"砍1",hp:1};
      const first=sampleZhao3Counter(attack,m,ctx);
      if(!first)throw Error("Missing actual opposing J rectangle");
      const second=go(attack,m,{...ctx,opposingZhao3Strike:true,allowOrdinaryGroundKo:false});
      const trade=combineZhao3Contacts(attack,m,first,second);
      all.push(["trade",first.contacts.length,!!second.withheldDeathTrade,trade.p1===attack,trade.p2===m,trade.contacts.length,!!trade.ko]);
      for(const testTarget of [{...m,hp:40},{...m,isTouchSide:true}]){
        const reverse=sampleZhao3Counter(attack,testTarget,{...ctx,samplingBoth:true});
        const z=combineZhao3Contacts(attack,testTarget,reverse,second);
        all.push(["unissued",reverse?.withheldDeathTrade,z.p1===attack,z.p2===testTarget,z.contacts.length,!!z.ko]);
      }
      all.push(["positive",at(chip+extra+.125,cost-.1)?.p1.hp,at(chip+extra,cost)?.contacts[0].kind,!!go({...g,hp:chip},m,{...ctx,allowOrdinaryGroundKo:false})]);
    }
    pack.dispose();return all;
  },url.href);
  for(const [kind,...a] of samples){
    if(kind==="chip"){const [rate,chip,energy,...rest]=a;assert.deepEqual(rest,[chip,"ko",false,energy,42,false]);}
    if(kind==="zero")assert.deepEqual(a.slice(1),["break",0,true,0,false,true,false,false,false,false]);
    if(kind==="later")assert.deepEqual(a.slice(1),["move",true,0,true,true,0,false,true,false,true,0,false,false,false]);
    if(kind==="input")assert.deepEqual(a,["zhao3-hurt",0,true,"attack",127,0,true]);
    if(kind==="unissued")assert.deepEqual(a,[true,true,true,0,false]);
    if(kind==="trade")assert.deepEqual(a,[1,true,true,true,0,false]);
    if(kind==="positive")assert.deepEqual(a,[.125,"block",false]);
  }
  console.log(samples.length+" signed boundary samples passed across original 50%, 100%, 500% maximums");
}finally{await b.close();}
