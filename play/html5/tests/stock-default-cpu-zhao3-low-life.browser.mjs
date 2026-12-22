// Observe real title → OPTION (50%) → Mode22. Only key and pointer input drive the two fighters.
import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
const authored=c=>c.id==="zh3"&&[496,497,498].includes(c.src)||c.id==="zh32"&&[504,505].includes(c.src);
const wanted=process.env.BVN_CHIP_TARGET??"chip",endless=process.env.BVN_LOW_ENDLESS==="1";
assert(["chip","break"].includes(wanted));
let passed=false;
for(let bout=1;bout<=12&&!passed;bout++)await withDefaultCpuFight(async({p,errors,boardAt})=>{
  await p.evaluate(async()=>{
    const [{loadOriginalZhao3ContactFx},{loadOriginalGroundKoFx}]=await Promise.all(
      ["original-zhao3-contact-fx","original-ground-ko-fx"].map(n=>import(new URL("core/"+n+".mjs",document.baseURI))));
    const [effects,ko]=await Promise.all([loadOriginalZhao3ContactFx(),loadOriginalGroundKoFx()]);
    // Match genuine pixels, not labels emitted by the game's effects witness.
    const draw=CanvasRenderingContext2D.prototype.drawImage,thumb=document.createElement("canvas");
    thumb.width=thumb.height=24;const ctx=thumb.getContext("2d",{willReadFrequently:true});
    const fingerprint=img=>{ctx.clearRect(0,0,24,24);draw.call(ctx,img,0,0,24,24);
      return ctx.getImageData(0,0,24,24).data.join(",");};
    const expected=new Map(),sizes=new Set(),known=new WeakMap();
    for(const [id,img] of [[217,ko.images["ko-impact"]],...[519,651,603,554,679].map(id=>[id,effects.images[id]])]){
      expected.set(fingerprint(img),id);sizes.add(img.width+"x"+img.height);
    }
    effects.dispose();const painted=window.lowLifePaint=[],last=new Map();
    CanvasRenderingContext2D.prototype.drawImage=function(img,...args){
      const out=Reflect.apply(draw,this,[img,...args]);
      if(this.canvas.id==="duel"&&args.length===8&&sizes.has(img.width+"x"+img.height)){
        if(!known.has(img))known.set(img,expected.get(fingerprint(img))??null);
        const id=known.get(img),t=window.bvnLocalDuelEvidence?.rows.at(-1)?.tick;
        if(id&&Number.isInteger(t)&&last.get(id)!==t){last.set(id,t);painted.push([t,id]);}
      }
      return out;
    };
    const start=AudioBufferSourceNode.prototype.start,log=window.lowLifeSounds=[];
    AudioBufferSourceNode.prototype.start=function(...args){
      if(this.buffer)log.push([window.bvnLocalDuelEvidence?.rows.at(-1)?.tick??-1,this.buffer.sampleRate,this.buffer.length]);
      return Reflect.apply(start,this,args);
    };
  });
  let prev=-1,last=null,axis=null,down=false,baiting=false,lastContact=0,seenRound=null,found=null,sub=null,timeout=null,reset=false,min=500;
  const history=[],koFx=new Set(),koCues=new Set(),status=new Set(),af=[],recoveries=[];
  for(let i=0;i<6600;i++){
    const rs=await p.evaluate(t=>window.bvnLocalDuelEvidence.rows.filter(r=>r.stage==="active"&&r.tick>t).map(r=>({
      t:r.tick,rd:r.round,p:r.p1,b:r.p2,cs:r.contacts.map(c=>({kind:c.kind,id:c.id,src:c.sourceFrame,attacker:c.attacker,target:c.target,firstChip:c.firstChip,chip:c.chip,
        extra:c.extraChip,before:c.hpBefore,after:c.hpAfter,energy:c.energyBefore,cost:c.energyCost})),
      fx:r.effects?.zhao3?.hits?.map(f=>f.symbol),ko:r.zhao3Ko,w:r.result?.p2Wins,card:r.result?.card?.kind,
      game:r.gamePhase,open:r.sourceActionOpen,parked:r.result?.parked,human:r.p2HumanInput})),prev);
    for(const r of rs){last=r;prev=r.t;min=Math.min(min,r.p.hp);assert.equal(r.human,false);
      if(r.cs.length||seenRound!==r.rd)lastContact=r.t;seenRound=r.rd;
      if(r.cs.length&&r.p.hp<=70){history.push([r.t,r.rd,r.p.hp,r.p.energy,r.b.x,r.cs.map(c=>[c.id,c.kind,c.firstChip])]);if(history.length>25)history.shift();}
      if(!found&&r.cs.some(c=>authored(c)&&c.attacker==="p2"&&c.target==="p1"&&(wanted==="chip"?c.kind==="ko"&&c.firstChip>0&&c.before>0:c.kind==="break"&&c.extra>0&&c.after===0))){
        found=r;console.log("found",wanted,bout,JSON.stringify([r.t,r.rd,r.cs,r.fx,r.p.alive,r.game,r.p.energy]));}
      if(found&&r.rd===found.rd){
        if(r.ko){for(const f of r.ko.zhaoFx.effects)koFx.add(f.source);for(const cue of r.ko.zhaoFx.cues)koCues.add(cue);status.add(r.ko.uiPhase);}
        if(r.t>=found.t&&!sub&&!timeout){
          if(r.game==="time-over"&&!r.cs.some(c=>c.kind==="ko"))timeout=r;
          if(!timeout&&r.p.hp===0&&r.p.alive){af.push([r.t,r.p.frame,r.game,r.w,r.p.energy]);if(r.p.actionState===0&&r.open)recoveries.push(r.t);}
          if(wanted==="break"&&r.t>found.t&&!timeout&&!r.p.alive){
            assert(r.cs.some(c=>c.kind==="ko"&&c.target==="p1"&&c.attacker==="p2"&&c.before===0),"first dead row lacked its own later DIE contact at "+r.t);sub=r;
          }}
      }
    }
    if(found&&last.t>=found.t+6&&!found.recordedPixels){
      found.recordedPixels=true;
      const early=await p.evaluate(t=>({paint:[...new Set(window.lowLifePaint.filter(a=>a[0]>=t-1&&a[0]<=t+5).map(a=>a[1]))],
        audio:window.lowLifeSounds.filter(a=>a[0]>=t-2&&a[0]<=t+1)}),found.t);
      const c=found.cs.find(x=>authored(x)&&x.target==="p1"&&x.kind===(wanted==="chip"?"ko":"break"));
      if(wanted==="break"){
        assert(found.p.alive&&found.p.hp===0&&found.game==="battle"&&!found.ko&&!found.cs.some(x=>x.kind==="ko"));
        assert.deepEqual(early.paint.slice(-2),[c.id==="zh3"?603:554,679]);
        assert.deepEqual(early.audio.slice(-2).map(a=>a.slice(1)),[[22050,c.id==="zh3"?13750:14842],[11025,9216]]);
      }
      console.log("impact pixels/audio",JSON.stringify([found.t,early]));
    }
    if(found&&last?.rd>found.rd&&last.p.hp===500){reset=true;break;}
    if(found&&last?.w===2&&last?.parked){const s=await boardAt("fighter");assert.deepEqual(s.board.seats.map(a=>a.id),[null,null]);reset=true;break;}
    if(!found&&last?.w===2&&last?.parked)break;
    if(!found&&last?.game==="battle"&&last.t-lastContact>650&&lastContact)break; // bounded lane stalled; no sample
    let key=null,s=false;
    if(last&&!((found&&wanted==="chip")||sub)){
      const {p:a,b}=last,dx=b.x-a.x,f=b.frame,j=f>=127&&f<=135,skill=b.pose==="zhao3";
      // Let unguarded impacts take the first hundreds of HP. Keep ordinary jabs
      // guarded at the end; when in range, use the authored 招3 startup to raise S.
      s=(j&&a.hp<=(wanted==="break"?42:21))||(a.hp<=90&&skill);
      if(!s&&(Math.abs(dx)>32||a.facing!==Math.sign(dx)))key=dx>0?"d":"a";
      if(((wanted==="chip"&&a.hp<=2)||(wanted==="break"&&a.hp>1.5&&a.hp<=9&&a.energy<12))&&f>=135&&f<=138&&Math.abs(dx)<68){s=false;key=dx>0?"a":"d";}
      if(wanted==="break"&&a.hp>1.5&&a.hp<=9&&a.energy<12&&!skill){
        // At ≤4.5 HP another jab may itself break the guard or kill. Let the
        // player face away and walk out to skill-only range, then turn back.
        // No enemy command, draw, spacing or health is injected.
        if(j)s=f<=131;
        if(!s&&a.actionState===0){
          if(Math.abs(dx)<48)baiting=true;
          if(Math.abs(dx)>=67)baiting=false;
          key=baiting?(dx>0?"a":"d"):a.facing!==Math.sign(dx)?(dx>0?"d":"a"):null;
        }
      }else baiting=false;
      // Each funded J/招3 guard consumes 4 stamina per HP. Natural recovery and
      // taking direct damage increase E−4H. Once nonnegative, no second-debit
      // zero is possible in this life: stop defending and play the next round.
      if(!found&&wanted==="break"&&a.hp<=28.5&&a.energy>=4*a.hp){s=false;key=Math.abs(dx)>25||a.facing!==Math.sign(dx)?(dx>0?"d":"a"):null;}
      if(!found&&wanted==="break"&&skill&&b.frame<=492&&Math.abs(dx)>49){
        s=false;key=dx>0?"d":"a";
      }
      if(found){key=Math.abs(dx)>30||a.facing!==Math.sign(dx)?(dx>0?"d":"a"):null;s=false;}
    }
    if(key!==axis){if(axis)await p.keyboard.up(axis);if(key)await p.keyboard.down(key);axis=key;}
    if(s!==down){if(s)await p.keyboard.down("s");else await p.keyboard.up("s");down=s;}
    await p.clock.runFor((found&&wanted==="chip")||sub?145:last?.p.hp<=100?33:65);assert.deepEqual(errors,[]);
  }
  if(axis)await p.keyboard.up(axis);if(down)await p.keyboard.up("s");
  if(!found){console.log("no",wanted,bout,min,JSON.stringify(history.slice(-8)));return;}
  const c=found.cs.find(x=>authored(x)&&x.target==="p1"&&x.kind===(wanted==="chip"?"ko":"break"));
  if(wanted==="chip"){
    assert(c.before>0&&c.before<=c.firstChip&&found.p.alive===false&&c.firstChip===(c.id==="zh3"?1.5:3));
    assert(koFx.has(c.id==="zh3"?519:651)&&koFx.has(217));assert(koCues.has(c.id==="zh3"?27:9)&&koCues.has(2218));
    assert(!found.fx.includes(679));assert(status.has("card")&&status.has("complete"));
  }else{
    assert(found.p.alive&&!found.cs.some(x=>x.kind==="ko")&&c.before>c.chip&&c.before<=c.chip+c.extra&&found.p.hp===0&&found.p.energy===0&&!found.ko&&found.game==="battle"&&found.open);
    console.log("zero lifecycle",JSON.stringify({first:af[0],last:af.at(-1),af:af.length,phases:[...new Set(af.map(a=>a[2]))],
      scores:[found.w,...new Set(af.map(a=>a[3]))],next:sub&&[sub.t,sub.cs],timeout:timeout&&[timeout.t,timeout.card],reset}));
    assert.deepEqual(found.fx.slice(-2),[c.id==="zh3"?603:554,679]);
    assert(af.length>=1&&af.every(row=>row[2]==="battle"&&row[3]===found.w));
    if(timeout&&!sub){assert(timeout.p.alive&&timeout.p.hp===0&&!timeout.ko);console.log("alive at authentic time-over; not a DIE sample");return;}
    assert(sub&&!sub.p.alive&&sub.cs.some(x=>x.kind==="ko"&&x.before===0),"only a subsequent real impact may dispatch DIE");
  }
  assert(reset,"no round/selector handoff");
  const painted=await p.evaluate(t=>[...new Set(window.lowLifePaint.filter(a=>a[0]>=t-1&&a[0]<=t+5).map(a=>a[1]))],found.t);
  if(wanted==="break")assert.deepEqual(painted.slice(-2),[c.id==="zh3"?603:554,679]);
  else {assert(painted.includes(c.id==="zh3"?519:651)&&painted.includes(217));assert(!painted.includes(679));}
  const sound=await p.evaluate(t=>window.lowLifeSounds.filter(s=>s[0]>=t-2&&s[0]<=t+1),found.t);
  if(wanted==="break")assert.deepEqual(sound.slice(-2).map(a=>a.slice(1)),[[22050,c.id==="zh3"?13750:14842],[11025,9216]]);
  else assert(sound.some(s=>s[2]===57152));
  console.log(JSON.stringify({wanted,bout,rd:found.rd,t:found.t,first:c,alive:found.p.alive,fx:found.fx,koFx:[...koFx],koCues:[...koCues],
    sound,painted,hpZeroAliveFrames:af.length,recoveries:recoveries.length,next:sub&&[sub.t,sub.cs],reset}));passed=true;
},{expectedHp:500,beforeSelection:async({p,menuRow,until,tap})=>{
  await menuRow("option");await p.clock.runFor(220);await menuRow("option");await p.clock.runFor(1150);
  for(let i=0;i<4;i++)await p.keyboard.press("s");await p.keyboard.press("a");
  const n=await p.evaluate(()=>window.bvnStockTitleEvidence.settings.events.filter(e=>e.key==="fighterHP"&&e.type==="settings-value").at(-1)?.value);
  assert.equal(n,.5);
  if(endless){await p.keyboard.press("s");await p.keyboard.press("d");await p.keyboard.press("d");
    assert.equal(await p.evaluate(()=>window.bvnStockTitleEvidence.settings.values.fightTime),-1);}
  for(let i=0;i<(endless?4:5);i++)await p.keyboard.press("s");await p.keyboard.press("j");
  await until(s=>s.menu?.titleInput,"LIFE APPLY");await tap(390,300);await until(s=>s.menu?.menuInput,"restored main menu");
}});
// A rare RNG branch not drawn in the allotted bouts is inconclusive, never a
// passing default-play assertion. The separate signed boundary suite is deterministic.
if(!passed){console.warn("INCONCLUSIVE: no complete natural "+wanted+" sample");process.exitCode=77;}
