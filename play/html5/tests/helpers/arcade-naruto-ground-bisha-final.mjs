import assert from "node:assert/strict";
// Real menu, stock life 100%, score and Qi earned via ground ↓U. Total life
// between 241 and 340 at release forces the actual final bs (not bs1/bs3) KO.
export async function trialNarutoGroundBishaFinal(p,read,rival,early=false,upper=false,down=false){
 const deathSource=down?(early?"naruto-down-bisha-early-fatal":"naruto-down-bisha-final-fatal"):upper?(early?"naruto-upper-bisha-early-fatal":"naruto-upper-bisha-final-fatal"):early?"naruto-ground-bisha-early-fatal":"naruto-ground-bisha-fatal",retained=new Map();
 const keys=new Set(),koPhases=new Set(),floors=new Set(),voices=new Map(),hits=new Map(),input=new Map();
 const press=async want=>{for(const k of [...keys])if(!want.includes(k)){await p.keyboard.up(k);keys.delete(k);}
  for(const k of want)if(!keys.has(k)){await p.keyboard.down(k);keys.add(k);}};
 let r,prevRound=0,confirm=false,started=false,slow=false,log;
 for(let i=0;i<3800;i++){
  r=await read();const g=r.g.ground,a=g.p1,d=g.p2,k=g.settle?.ko;
  if(g.reason)throw Error(JSON.stringify({step:i,reason:g.reason,round:g.round,a:[a.qi,a.frame,a.x],d:[d.hp,d.frame,d.x],last:g.contacts.at(-1)}));
  if(["winner-loading","winner"].includes(r.a.phase))break;
  const can=g.phase==="battle"&&g.settle?.nextRound?.actionEnabled!==false;
  if(can&&prevRound!==g.round){prevRound=g.round;confirm=started=false;}
  if(k?.source===deathSource){
   koPhases.add(k.phase);slow||=k.slowMotion;for(const cue of k.floorFx.cues)floors.add(cue);voices.set(g.round,k.deathVoiceCues);
  }
  for(const hit of g.contacts)if(hit.kind==="ko")hits.set(hit.round,hit);else if(hit.kind==="locked-hit")retained.set(hit.round+":"+hit.frame,hit);
  let action=[],delay=can?50:33;
  if(can&&!started){
   if(!confirm&&(down?a.qi<300:(d.hp>(early?200:upper?420:320)||a.qi<100))){
    const gap=Math.abs(d.x-a.x);
    if(!down&&gap>265){if(["idle","walk"].includes(a.pose))action=[d.x>a.x?"d":"a"];delay=28;}
    else{action=["s","u"];delay=70;}
   }
   else if(a.active===(down?"naruto-down-bisha":upper?"naruto-upper-bisha":"naruto-ground-bisha")){started=true;assert(input.has(g.round));}
   else if(["idle","walk"].includes(a.pose)&&d.pose==="idle"&&!g.shots.length){
    if(down){
     const gap=d.x-a.x;if(d.hp>(early?350:540)){if(Math.abs(gap)>32)action=[gap>0?"d":"a"];else action=["j"];delay=16;}
     else{assert((early?d.hp>60&&d.hp<=460:d.hp>460)&&a.qi===300,JSON.stringify({hp:d.hp,qi:a.qi}));confirm=true;action=["s","i"];input.set(g.round,[d.hp,a.qi]);delay=16;}
    }else if(upper){
     const gap=d.x-a.x;
     if(!early&&d.hp>330){if(gap>32){action=["d"];delay=15;}else {action=["j"];delay=16;}}
     else{assert(early?d.hp>0&&d.hp<=200:d.hp>300,JSON.stringify({round:g.round,hp:d.hp,gap}));assert(a.qi>=100);confirm=true;action=["w","i"];input.set(g.round,[d.hp,a.qi]);delay=16;}
    }else{
    assert(early?d.hp>0&&d.hp<=200:d.hp>240&&d.hp<=340,JSON.stringify({round:g.round,life:d.hp}));assert(a.qi>=100);
    confirm=true;const gap=(d.x-a.x)*a.facing;
    if(gap>32){action=[d.x>a.x?"d":"a"];delay=15;}
    else{assert(gap>0);action=["i"];input.set(g.round,[d.hp,a.qi]);delay=16;}
    }
   }
  }
  await press(action);await p.clock.runFor(delay);
  if(process.env.BVN_DEBUG_PROGRESS&&i%120===0){log=[i,r.a.phase,g.round,a.pose,a.qi,d.hp,d.x-a.x,confirm,started,k?.phase];console.log(JSON.stringify(log));}
 }
 await press([]);const g=r.g.ground,pcm=await p.evaluate(()=>window.bleachSound);
 console.log(JSON.stringify({rival,phase:r.a.phase,series:r.a.series,score:g.score,inputs:[...input],hits:[...hits],residual:[...retained],koPhases:[...koPhases],floors:[...floors],voices:[...voices],slow,log}));
 assert(["winner-loading","winner"].includes(r.a.phase));assert.deepEqual([r.a.series.winner,r.a.series.p1Wins,r.a.series.p2Wins],[1,2,0]);
 assert.deepEqual([...koPhases],["beaten","fly","land","bounce","down","dead"]);assert(floors.has(16)&&floors.has(22)&&slow);
 assert.equal(hits.size,2);assert.equal(input.size,2);assert([...hits.values()].every(h=>(down?h.cloneSymbol===581&&(early?h.frame>=2&&h.frame<=31&&h.hitType===4:h.frame>=32&&h.frame<=35&&h.hitType===5):upper?h.cloneSymbol===518&&(early?h.frame>=8&&h.frame<=45&&h.hitType===2:h.frame>=46&&h.frame<=49&&h.hitType===1):early?h.frame>=638&&h.frame<=679&&h.hitType===4:h.frame>=680&&h.frame<=683&&h.hitType===5)&&h.hpAfter===0));
 if(early){for(const n of [1,2]){const rows=[...retained.values()].filter(h=>h.round===n);assert((down?rows.length>=1:rows.length>1)&&rows.at(-1).hitType===(upper?1:5)&&rows.at(-1).freeze===(upper?3:24)&&rows.every(h=>h.qiAfter===(upper?Math.min(300,h.qiBefore+30*.13):down?Math.min(300,h.qiBefore+(h.hitType===5?100:50)*.13):h.qiBefore)&&h.hpAfter===0));}}
 assert.deepEqual([...voices.values()],[1,1]);assert(pcm.some(x=>!x[1]&&x[0]===({uryuu:30694,chad:13824,ichigo_zero:70905})[rival]));
}
