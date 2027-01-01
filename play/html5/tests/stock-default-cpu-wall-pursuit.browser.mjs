// Real default Mode22, signed Xianshi stage, original CPU RNG, physical keys.
// Observe the public witness only; no actor/map/clock state injection.
// The right wall is reached by actual crossing jump, not mirrored spawn data.
import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
const direction=process.env.BVN_CPU_WALL_MIRROR==="1"?1:-1,key=direction===1?"d":"a",command=direction===1?"right":"left";
let preheld=false;
await withDefaultCpuFight(async({p,errors})=>{
  let after=-1,all=[],held=new Set(preheld?["a"]:[]);
  async function press(k){if(!held.has(k)){await p.keyboard.down(k);held.add(k);}}
  async function release(k){if(held.delete(k))await p.keyboard.up(k);}
  async function advance(ms=16){
    await p.clock.runFor(ms);
    const rows=await p.evaluate(t=>window.bvnLocalDuelEvidence.rows.filter(r=>r.stage==="active"&&r.tick>t),after);
    if(rows.length){all.push(...rows);after=rows.at(-1).tick;}
    assert.deepEqual(errors,[]);
    return all.at(-1);
  }
  const neutral=a=>a.actionState===0&&!a.inAir&&a.y===570&&["idle","walk"].includes(a.pose);
  const atEdge=r=>(direction===1?r.p1.x>=990:r.p1.x<=10)&&r.p1.y===570;
  function sameWall(r){return r.sourceActionOpen&&atEdge(r)&&neutral(r.p1)&&neutral(r.p2)&&
    r.p1.pose==="walk"&&r.p1.facing===direction&&r.p2.facing===direction&&Math.sign(r.p1.x-r.p2.x)===direction&&r.p1[command]&&!r.p2HumanInput;}
  function qualified(r){
    const d=r.cpu?.lastDecision;
    return r.animation&&sameWall(r)&&d?.tick===r.tick&&d.commands[command]&&!d.commands.dash&&d.dash?.threshold===0&&d.dash.passed===false;
  }
  const frames=()=>all.filter(qualified);
  const observedWallHit=()=>{const hits=frames();if(!hits.length)return null;
    const start=hits[0],nearest=hits.filter(r=>r.cpu.lastDecision.commands.attack);
    return all.find(r=>r.tick>start.tick&&nearest.some(a=>a.tick<r.tick&&r.tick-a.tick<=30)&&
      r.contacts?.some(c=>c.id==="k1"&&c.attacker==="p2"&&c.target==="p1"&&c.hitType===2&&c.hpBefore-c.hpAfter===20));};
  const fullRun=()=>{const hits=frames();return hits.length>=3&&
    hits.some((r,i)=>i>0&&direction*(r.p2.x-hits[i-1].p2.x)>0&&r.p2.pose==="walk")&&
    hits.some(r=>Math.abs(r.p1.x-r.p2.x)<=50)&&observedWallHit();};
  await advance(1);
  if(direction<0){
    await press(key);
    for(let i=0;i<420&&!fullRun();i++)await advance();
  }else{
    for(let attempt=0;attempt<4&&!fullRun();attempt++){
      let r=all.at(-1);
      if(r.p1.x<r.p2.x){
        await press("d");
        for(let i=0;i<220;i++){
          r=await advance();
          if(r.p1.x>=r.p2.x||r.p2.x-r.p1.x<=85&&neutral(r.p1))break;
        }
        if(r.p1.x<r.p2.x){await press("k");await advance(68);await release("k");}
      }else await press("d");
      for(let i=0;i<450&&!fullRun();i++)await advance();
      if(fullRun())break;
      await release("d");for(let i=0;i<22;i++)await advance();
    }
  }
  const hits=frames(),wall=all.filter(sameWall),contact=observedWallHit();
  const row=r=>({tick:r.tick,x:r.p1.x,cpuX:r.p2.x,gap:Math.abs(r.p1.x-r.p2.x),p1:r.p1.pose,p2:r.p2.pose,frame:r.p2.frame,
    direction:r.p2.facing,input:r.cpu?.commandsUsed,decision:r.cpu?.lastDecision?.tick===r.tick?{commands:r.cpu.lastDecision.commands,dash:r.cpu.lastDecision.dash}:null});
  console.log(JSON.stringify({mode:22,direction,total:all.length,wallRows:wall.length,firstWall:wall[0]&&row(wall[0]),qualified:hits.map(row),
    expectedContact:contact?.contacts,contactTick:contact?.tick,p1Hp:contact?.p1.hp}));
  assert(fullRun(),"same-facing source CPU must walk at actual side clamp, approach original 40 keep and make an ordinary signed J contact");
  assert(hits.every(r=>r.p1.energy>=0&&r.p2.energy>=0));
  assert(wall.some((r,i)=>i>0&&r.p1.x===wall[i-1].p1.x),"held outward input has genuine map-side position plateau");
  assert(all.every(r=>!r.p2HumanInput));
  const proof=await p.evaluate(()=>window.__wallPursuitMedia);
  const first=hits[0].tick,last=contact.tick;
  const painted=proof.walk.filter(a=>a.tick>=first&&a.tick<=last&&a.cell[4]===direction);
  assert(painted.length,"actual signed Naruto walk atlas drawn near the wall");
  assert(proof.audio.some(a=>a.loop&&a.running&&a.frames===770688&&a.rate===16000&&a.channels===2),"actual original fight music started");
  assert(proof.audio.some(a=>a.tick>=first&&a.tick<=last+2&&!a.loop&&a.running&&a.frames===8064&&a.rate===44100),"actual original CPU J swing at wall");
  assert(proof.audio.some(a=>a.tick>=first&&a.tick<=last+2&&!a.loop&&a.running&&a.frames===16128&&a.rate===22050),"actual original CPU J hit at wall");
  if(process.env.BVN_CPU_WALL_SHOT)await p.screenshot({path:process.env.BVN_CPU_WALL_SHOT});
  await release("k");await release(key);await advance(240);
  const latest=all.at(-1);assert(!latest.p1.left&&!latest.p1.right&&!latest.p1.k,"physical release clears P1 input");
  console.log(JSON.stringify({firstWallTick:first,contactTick:last,walkCells:painted.length,
    cellExamples:painted.slice(0,4),audio:proof.audio.filter(a=>a.loop||a.tick>=first&&a.tick<=last+2),
    postReleaseTick:latest.tick,humanP2:false}));
},{
  beforeLive:direction===1?null:async({p,until})=>{
    await until(s=>s.fight?.mode===22&&s.fight.active,"Mode22 source action open",{step:16,limit:3100});
    await p.keyboard.down("a");preheld=true;
  },
  configurePage:({p})=>p.addInitScript(()=>{
    const walk=new Map(),audio=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
    const tick=()=>window.bvnLocalDuelEvidence?.rows.at(-1)?.tick??null;
    CanvasRenderingContext2D.prototype.drawImage=function(image,...a){
      const result=Reflect.apply(draw,this,[image,...a]);
      if(this.canvas.id==="duel"&&image.width===44&&image.height===578&&a.length===8&&a[1]>=221){
        const cell=[...a.slice(0,4),Math.sign(this.getTransform().a)],t=tick();
        walk.set(t+"/"+cell.join("/"),{tick:t,cell});
      }
      return result;
    };
    AudioBufferSourceNode.prototype.start=function(...a){
      const b=this.buffer;if(b)audio.push({tick:tick(),frames:b.length,rate:b.sampleRate,channels:b.numberOfChannels,loop:this.loop,running:this.context.state==="running"});
      return Reflect.apply(start,this,a);
    };
    Object.defineProperty(window,"__wallPursuitMedia",{get:()=>({walk:[...walk.values()],audio:audio.slice()})});
  }),
});
