import assert from "node:assert/strict";

// The CPU, HP, owner identities and signed KO receipt all come from Mode12.
// Only decide which real buttons to press; never inject a hit or round result.
export async function verifyTeamKonKoRetirement({p,readFight,fightWait,pulse}){
  const early=process.env.BVN_KON_KO_WINDOW==="early";
  await p.evaluate(()=>window.resetTeamReplaySeed());
  let b=await readFight(),summoned=false,pre;
  const audioDraw=()=>p.evaluate(()=>({draws:teamSelectionMedia.konDraws,pcm:teamSelectionMedia.samples.slice(),voiceContext:window.teamKonVoiceContext?.state}));
  for(let i=0;i<440&&b.phase==="active";i++){
    const dx=b.p2.x-b.p1.x;
    if(b.p2.hp<=40&&!summoned){
      if(b.kon.visible){summoned=true;pre={frame:b.kon.frame,hp:b.p2.hp,tick:b.worldTick,fzqi:b.p1.fzqi};}
      else {
        if(Math.abs(dx)>36||b.p1.facing!==Math.sign(dx))await pulse(dx>0?"KeyD":"KeyA",Math.max(34,Math.min(110,(Math.abs(dx)-30)*2)));
        else if(b.p1.active!=="move"||b.p2.active!=="move")await p.clock.runFor(33);
        else await pulse("KeyO",20);
        b=await readFight();continue;
      }
      if(!early){
        while(b.kon.frame<33&&b.phase==="active"){
          const gap=b.p2.x-b.p1.x;
          if(Math.abs(gap)>36||b.p1.facing!==Math.sign(gap))await pulse(gap>0?"KeyD":"KeyA",35);
          else await p.clock.runFor(33);
          b=await readFight();
        }
        continue;
      }
    }
    if(summoned){
      // Keep the finishing first J genuinely in range rather than swinging
      // repeatedly at a moving CPU at the edge of the old 63 px approach.
      if(b.p1.active==="move"&&(Math.abs(dx)>34||b.p1.facing!==Math.sign(dx)))
        await pulse(dx>0?"KeyD":"KeyA",45);
      else await pulse("KeyJ",50);
    }else if(Math.abs(dx)>63)await pulse(dx>0?"KeyD":"KeyA",Math.max(55,Math.min(230,(Math.abs(dx)-46)*3)));
    else if(b.p1.active==="move")await pulse("KeyJ",55);else await p.clock.runFor(130);
    b=await readFight();
  }
  const ko=b.events.find(e=>e.type==="team-round-outcome");
  assert(ko?.sourceOwned&&ko.cause==="ko"&&ko.winner===1,JSON.stringify({phase:b.phase,hps:[b.p1.hp,b.p2.hp],ko,pre}));
  const atKo=await audioDraw();assert(summoned&&pre.hp>0&&b.konPainted>0&&atKo.draws>0);
  // The CPU can escape the first J. Assert the interrupted source timeline,
  // not that the CPU allowed a specific hit before F15 on every machine.
  assert(b.kon.frame<101&&(early||b.kon.frame>=33),JSON.stringify({pre,at:b.kon.frame,hero:b.p1,foe:b.p2}));
  const markers=b.events.filter(e=>e.type==="team-kon-source");
  assert(markers.some(e=>e.sourceType==="kon-summon"));
  assert(!markers.some(e=>e.sourceType==="kon-remove"),"must interrupt an active summon, not one already retired");
  console.log(JSON.stringify({ko:ko.cause,pre,atKo:b.kon,shapes:b.konPainted}));
  if(b.kon.frame<75){
    const clock=b.clock.displayTime,fz=b.kon.fzqi;
    const tail=await fightWait(x=>x?.kon?.frame>=75,"true settlement owner gauge");
    assert.equal(tail.clock.displayTime,clock);
    assert(tail.hud.assist.fzqi>fz&&Math.abs(tail.hud.assist.fzqi-tail.kon.fzqi)<.41);
  }
  b=await fightWait(b=>b?.swap||b?.round===2,"genuine Naruto KO and substitute",1200);
  assert.equal(b.swap?.actualSwap,true,JSON.stringify({phase:b.phase,swap:b.swap,assist:b.kon,markers:b.events.filter(e=>e.type==="team-kon-source")}));
  assert.deepEqual([b.round,b.p1.id,b.p2.id],[2,"ichigo","chad"]);
  assert.equal(b.kon,null);
  const endMarkers=b.events.filter(e=>e.type==="team-kon-source"&&e.round===1);
  assert.equal(endMarkers.filter(e=>e.sourceType==="kon-remove"&&e.frame===101).length,1);
  assert.equal(endMarkers.filter(e=>e.sourceType==="kon-owner-power"&&e.frame===69).length,1);
  const carry=b.retainedKonBuff?.remaining??0;
  assert(carry>=0&&carry<300);
  assert(b.p1.fzqi>pre.fzqi&&b.p1.fzqi<=100);

  const atSwap=await audioDraw(),paint=b.konPainted,stamp=b.outerTick;
  assert(atSwap.draws>atKo.draws&&atSwap.pcm.includes(35210)&&atSwap.voiceContext==="closed","old voice must be real and its context retired");
  const trace=endMarkers.map(e=>e.sourceType);
  assert(trace.indexOf("kon-cinematic-start")>=0&&trace.indexOf("kon-scene-restore")>trace.indexOf("kon-cinematic-start"));
  b=await fightWait(b=>b?.round===2&&b?.phase==="active","Chad opens the next fight");
  assert(!b.retainedKonBuff||b.retainedKonBuff.finished);
  const next=b.worldTick; await pulse("KeyO",100); // cannot accidentally dispatch to the retired pair
  b=await fightWait(b=>b.worldTick>=next+110,"next pair outlives old summon");
  assert(!b.kon&&b.konPainted===paint);
  assert(b.rows.filter(r=>r.round===2).every(r=>r.contact?.attacker!=="kon"));
  assert(!b.events.some(e=>e.type==="team-kon-source"&&e.round===2));
  const idle=await audioDraw();assert.equal(idle.draws,atSwap.draws);
  assert(!idle.pcm.slice(atSwap.pcm.length).some(n=>n===4130||n===35210),"stale original Kon voice in new fight");
  console.log(JSON.stringify({cause:"ko",swaps:b.swap?.swaps,retired:"p2_naruto",fresh:b.p2.teamActorKey,cleanWorlds:b.worldTick-next,activeBuffAtSwap:carry,stamp,paint,actualCanvas:idle.draws,kon62Pcm:35210,oldVoiceContext:atSwap.voiceContext}));
}
